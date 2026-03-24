import React from 'react';
import { ChevronLeft, MoreVertical } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Logo from './Logo';

interface HeaderProps {
  title: string;
  subtitle?: string;
  avatar?: string;
  showBack?: boolean;
  showLogo?: boolean;
  actions?: React.ReactNode;
}

export default function Header({ title, subtitle, avatar, showBack, showLogo, actions }: HeaderProps) {
  const navigate = useNavigate();
  return (
    <div className="h-16 bg-white border-b border-zinc-100 flex items-center px-4 sticky top-0 z-50 shadow-sm">
      {showBack && (
        <button 
          onClick={() => navigate(-1)}
          className="p-2 -ml-2 hover:bg-zinc-50 rounded-full transition-colors"
        >
          <ChevronLeft className="w-6 h-6 text-primary" />
        </button>
      )}
      
      <div className="flex-1 flex items-center gap-1 ml-1">
{showLogo && <Logo className="w-9 h-9 mb-4" style={{ transform: "rotate(-35deg)" }} />}
        {avatar && (
          <img 
            src={avatar} 
            alt={title} 
            className="w-10 h-10 rounded-full object-cover border border-zinc-100"
            referrerPolicy="no-referrer"
          />
        )}
        <div className="flex flex-col justify-center">
          <h1 
            className="text-base font-bold text-zinc-900 leading-tight"
            style={{ fontFamily: "'Audiowide', monospace", letterSpacing: "1px" }}
          >
            {title}
          </h1>
          {subtitle && (
            <span className="text-[10px] text-zinc-400 font-medium">
              {subtitle}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 text-zinc-400">
        {actions || (
          <button className="p-2 hover:bg-zinc-50 rounded-full transition-colors">
            <MoreVertical className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
}