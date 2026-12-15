import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { parseCookies, signPayload, verifyToken } from './session.mjs';

const PORT = Number(process.env.PORT || 3001);
const DATA_DIR = process.env.DATA_DIR || '/data';
const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID || '';
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET || '';
const APP_URL = (process.env.APP_URL || 'http://localhost:8085').replace(/\/+$/, '');
const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const SESSION_COOKIE = 'notaproxy_session';
const STATE_COOKIE = 'notaproxy_oauth_state';
const IS_HTTPS = APP_URL.startsWith('https://');
const OAUTH_ENABLED = Boolean(GITHUB_CLIENT_ID && GITHUB_CLIENT_SECRET);

fs.mkdirSync(path.join(DATA_DIR, 'progress'), { recursive: true });

function sendJson(res, status, data, extraHeaders = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    ...extraHeaders,
  });
  res.end(JSON.stringify(data));
}

function cookieFlags(maxAgeSec) {
  const parts = [
    `Path=/`,
    `HttpOnly`,
    `SameSite=Lax`,
    `Max-Age=${maxAgeSec}`,
  ];
  if (IS_HTTPS) parts.push('Secure');
  return parts.join('; ');
}

function getSessionUser(req) {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[SESSION_COOKIE];
  const payload = verifyToken(token, SESSION_SECRET);
  if (!payload || !payload.id || !payload.login) return null;
  return {
    id: String(payload.id),
    login: String(payload.login),
    avatarUrl: payload.avatarUrl ? String(payload.avatarUrl) : '',
  };
}

function readBody(req, maxBytes = 256_000) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')));
    req.on('error', reject);
  });
}

function userProgressPath(userId) {
  const safeId = String(userId).replace(/[^a-zA-Z0-9_-]/g, '');
  return path.join(DATA_DIR, 'progress', `${safeId}.json`);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', APP_URL);
  const pathname = url.pathname;

  if (req.method === 'GET' && pathname === '/api/health') {
    return sendJson(res, 200, { ok: true, oauthEnabled: OAUTH_ENABLED });
  }

  if (req.method === 'GET' && pathname === '/api/auth/status') {
    const user = getSessionUser(req);
    return sendJson(res, 200, { enabled: OAUTH_ENABLED, user });
  }

  if (req.method === 'GET' && pathname === '/api/auth/github') {
    if (!OAUTH_ENABLED) {
      return sendJson(res, 503, { error: 'GitHub OAuth is not configured' });
    }
    const state = crypto.randomBytes(16).toString('hex');
    const redirectUri = `${APP_URL}/api/auth/github/callback`;
    const authUrl = new URL('https://github.com/login/oauth/authorize');
    authUrl.searchParams.set('client_id', GITHUB_CLIENT_ID);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('scope', 'read:user');
    authUrl.searchParams.set('state', state);

    res.writeHead(302, {
      Location: authUrl.toString(),
      'Set-Cookie': `${STATE_COOKIE}=${state}; ${cookieFlags(600)}`,
    });
    return res.end();
  }

  if (req.method === 'GET' && pathname === '/api/auth/github/callback') {
    if (!OAUTH_ENABLED) {
      res.writeHead(302, { Location: `${APP_URL}/?auth_error=not_configured` });
      return res.end();
    }

    const code = url.searchParams.get('code');
    const state = url.searchParams.get('state');
    const cookies = parseCookies(req.headers.cookie);

    if (!code || !state || state !== cookies[STATE_COOKIE]) {
      res.writeHead(302, { Location: `${APP_URL}/?auth_error=invalid_state` });
      return res.end();
    }

    try {
      const tokenResp = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          client_id: GITHUB_CLIENT_ID,
          client_secret: GITHUB_CLIENT_SECRET,
          code,
        }),
      });
      const tokenData = await tokenResp.json();
      if (!tokenData.access_token) {
        res.writeHead(302, { Location: `${APP_URL}/?auth_error=token_failed` });
        return res.end();
      }

      const userResp = await fetch('https://api.github.com/user', {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
          'User-Agent': 'NotAProxy-App',
        },
      });
      const ghUser = await userResp.json();
      if (!ghUser.id || !ghUser.login) {
        res.writeHead(302, { Location: `${APP_URL}/?auth_error=user_failed` });
        return res.end();
      }

      const sessionToken = signPayload(
        {
          id: String(ghUser.id),
          login: String(ghUser.login),
          avatarUrl: ghUser.avatar_url || '',
          exp: Date.now() + 30 * 24 * 60 * 60 * 1000,
        },
        SESSION_SECRET
      );

      res.writeHead(302, {
        Location: `${APP_URL}/`,
        'Set-Cookie': [
          `${SESSION_COOKIE}=${encodeURIComponent(sessionToken)}; ${cookieFlags(30 * 24 * 60 * 60)}`,
          `${STATE_COOKIE}=; ${cookieFlags(0)}`,
        ],
      });
      return res.end();
    } catch {
      res.writeHead(302, { Location: `${APP_URL}/?auth_error=oauth_exception` });
      return res.end();
    }
  }

  if (req.method === 'POST' && pathname === '/api/auth/logout') {
    return sendJson(
      res,
      200,
      { ok: true },
      { 'Set-Cookie': `${SESSION_COOKIE}=; ${cookieFlags(0)}` }
    );
  }

  if (pathname === '/api/progress') {
    const user = getSessionUser(req);
    if (!user) {
      return sendJson(res, 401, { error: 'Unauthorized' });
    }

    const filePath = userProgressPath(user.id);

    if (req.method === 'GET') {
      if (!fs.existsSync(filePath)) {
        return sendJson(res, 200, { progress: null });
      }
      const raw = fs.readFileSync(filePath, 'utf-8');
      return sendJson(res, 200, { progress: JSON.parse(raw) });
    }

    if (req.method === 'PUT') {
      try {
        const raw = await readBody(req);
        const parsed = JSON.parse(raw);
        if (!parsed || parsed.version !== 1 || typeof parsed.modules !== 'object') {
          return sendJson(res, 400, { error: 'Invalid progress payload' });
        }
        const tmpPath = `${filePath}.tmp`;
        fs.writeFileSync(tmpPath, JSON.stringify(parsed, null, 2), 'utf-8');
        fs.renameSync(tmpPath, filePath);
        return sendJson(res, 200, { ok: true });
      } catch {
        return sendJson(res, 400, { error: 'Bad request' });
      }
    }
  }

  return sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`NotAProxy API listening on :${PORT} (OAuth enabled: ${OAUTH_ENABLED})`);
});
