import React from 'react';
import { Container, GitBranch, Github, Globe, ShieldAlert, Terminal } from 'lucide-react';
import type { TrackIconName } from '@/types/content';

interface TrackIconProps {
  name: TrackIconName;
  className?: string;
}

export const TrackIcon: React.FC<TrackIconProps> = ({ name, className = 'w-6 h-6' }) => {
  switch (name) {
    case 'git':
      return (
        <div className="w-9 h-9 rounded-xl bg-orange-50 flex items-center justify-center text-[#F05032]">
          <GitBranch className={className} />
        </div>
      );
    case 'docker':
      return (
        <div className="w-9 h-9 rounded-xl bg-sky-50 flex items-center justify-center text-[#2496ED]">
          <Container className={className} />
        </div>
      );
    case 'github':
      return (
        <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-800">
          <Github className={className} />
        </div>
      );
    case 'linux':
      return (
        <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
          <Terminal className={className} />
        </div>
      );
    case 'network':
      return (
        <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
          <Globe className={className} />
        </div>
      );
    case 'shield':
      return (
        <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center text-[#0F764A]">
          <ShieldAlert className={className} />
        </div>
      );
    default:
      return (
        <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-700">
          <Terminal className={className} />
        </div>
      );
  }
};
