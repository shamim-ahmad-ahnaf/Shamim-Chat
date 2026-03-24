import React, { useState, useRef, useEffect } from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Reply, MoreHorizontal } from 'lucide-react';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface MessageBubbleProps {
  key?: string | number;
  message: string;
  time: string;
  isSender: boolean;
  senderName?: string;
  type?: 'text' | 'image' | 'file' | 'voice';
  url?: string;
  replyToMessage?: {
    text: string;
    senderId: string;
  };
  reactions?: { userId: string; emoji: string }[];
  currentUserId?: string;
  isEdited?: boolean;
  isDeleted?: boolean;
  isEditing?: boolean;
  onReply?: () => void;
  onReact?: (emoji: string) => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onSaveEdit?: (newText: string) => void;
  onCancelEdit?: () => void;
}

export default function MessageBubble({ 
  message, 
  time, 
  isSender, 
  senderName, 
  type = 'text', 
  url,
  replyToMessage,
  reactions,
  currentUserId,
  isEdited,
  isDeleted,
  isEditing,
  onReply,
  onReact,
  onEdit,
  onDelete,
  onSaveEdit,
  onCancelEdit
}: MessageBubbleProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [tempEditText, setTempEditText] = useState(message);
  const [isLongPressing, setIsLongPressing] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const longPressTimer = useRef<any>(null);
  const lastPressTime = useRef<number>(0);
  const emojis = ['❤️', '👍', '🔥', '😂', '😮', '😢'];

  useEffect(() => {
    if (isEditing) {
      setTempEditText(message);
    }
  }, [isEditing, message]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleBubbleClick = (e: React.MouseEvent) => {
    // If a long press just happened, don't toggle menu via click
    if (Date.now() - lastPressTime.current < 300) return;
    
    if (!isEditing && !isDeleted) {
      setShowMenu(!showMenu);
    }
  };

  const handleTouchStart = () => {
    if (isEditing || isDeleted) return;
    longPressTimer.current = setTimeout(() => {
      setIsLongPressing(true);
      setShowMenu(true);
      lastPressTime.current = Date.now();
    }, 500);
  };

  const handleTouchEnd = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
    }
    setTimeout(() => setIsLongPressing(false), 100);
  };

  const handleReplyClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onReply) onReply();
    setShowMenu(false);
  };
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const renderContent = () => {
    if (isDeleted) {
      return <p className="text-sm italic opacity-60">This message was deleted</p>;
    }

    if (isEditing) {
      return (
        <div className="flex flex-col gap-2 min-w-[200px]">
          <input
            autoFocus
            type="text"
            value={tempEditText}
            onChange={(e) => setTempEditText(e.target.value)}
            className={cn(
              "w-full px-3 py-2 rounded-lg text-sm outline-none border",
              isSender 
                ? "bg-primary-dark border-primary text-white placeholder:text-primary/30" 
                : "bg-zinc-50 border-zinc-200 text-zinc-800"
            )}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onSaveEdit?.(tempEditText);
              if (e.key === 'Escape') onCancelEdit?.();
            }}
          />
          <div className="flex justify-end gap-2">
            <button 
              onClick={(e) => { e.stopPropagation(); onCancelEdit?.(); }}
              className={cn(
                "px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider",
                isSender ? "text-indigo-200 hover:bg-indigo-700" : "text-zinc-400 hover:bg-zinc-100"
              )}
            >
              Cancel
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); onSaveEdit?.(tempEditText); }}
              className={cn(
                "px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider",
                isSender ? "bg-white text-indigo-600" : "bg-indigo-600 text-white"
              )}
            >
              Save
            </button>
          </div>
        </div>
      );
    }

    switch (type) {
      case 'image':
        return (
          <div className="rounded-lg overflow-hidden mb-1">
            <img src={url} alt="Shared" className="max-w-full h-auto" referrerPolicy="no-referrer" />
          </div>
        );
      case 'file':
        return (
          <a 
            href={url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 p-2 bg-zinc-50 rounded-lg mb-1 hover:bg-zinc-100 transition-colors"
          >
            <div className="p-2 bg-primary/10 rounded-lg text-primary">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-zinc-900 truncate">{message}</p>
              <p className="text-[10px] text-zinc-400">Click to download</p>
            </div>
          </a>
        );
      case 'voice':
        return (
          <div className="flex items-center gap-3 mb-1 min-w-[200px]">
            <button 
              onClick={togglePlay}
              className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center transition-colors",
                isSender 
                  ? "bg-white/20 text-white hover:bg-white/30" 
                  : "bg-primary/10 text-primary hover:bg-primary/20"
              )}
            >
              {isPlaying ? (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>
            <div className={cn(
              "flex-1 h-1.5 rounded-full relative overflow-hidden",
              isSender ? "bg-black/20" : "bg-zinc-200"
            )}>
              <div 
                className={cn(
                  "absolute left-0 top-0 h-full rounded-full transition-all duration-300",
                  isSender ? "bg-white shadow-[0_0_10px_rgba(255,255,255,0.5)]" : "bg-primary",
                  isPlaying ? 'w-full' : 'w-0'
                )} 
              />
            </div>
            {url && (
              <audio 
                ref={audioRef}
                src={url} 
                onEnded={() => setIsPlaying(false)}
                className="hidden" 
              />
            )}
          </div>
        );
      default:
        return <p className="text-sm leading-relaxed">{message}</p>;
    }
  };

  return (
    <div className={cn('flex w-full mb-3 group', isSender ? 'justify-end' : 'justify-start')}>
      <div className={cn('flex items-end gap-2 max-w-[85%]', isSender ? 'flex-row-reverse' : 'flex-row')}>
        <div
          onClick={handleBubbleClick}
          onMouseDown={handleTouchStart}
          onMouseUp={handleTouchEnd}
          onMouseLeave={handleTouchEnd}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className={cn(
            'px-4 py-2.5 rounded-2xl shadow-sm relative cursor-pointer transition-all active:scale-[0.98]',
            isSender
              ? 'bg-primary text-white rounded-br-none'
              : 'bg-white text-zinc-800 rounded-bl-none border border-zinc-100',
            isLongPressing && 'scale-95 opacity-80'
          )}
        >
          {replyToMessage && (
            <div className={cn(
              'mb-2 p-2 rounded-lg text-[11px] border-l-2 bg-black/5 backdrop-blur-sm',
              isSender ? 'border-primary/50 text-white/80' : 'border-primary/50 text-zinc-500'
            )}>
              <p className="font-bold mb-0.5 opacity-60">
                {replyToMessage.senderId === 'me' ? 'You' : 'Original Message'}
              </p>
              <p className="truncate italic line-clamp-1">"{replyToMessage.text}"</p>
            </div>
          )}
          {!isSender && senderName && (
            <span className="text-[10px] font-bold text-primary block mb-1 uppercase tracking-wider">
              {senderName}
            </span>
          )}
          {renderContent()}
          <div className="flex items-center justify-end gap-1 mt-1">
            {isEdited && !isDeleted && (
              <span className={cn(
                "text-[8px] italic opacity-50",
                isSender ? "text-indigo-100" : "text-zinc-400"
              )}>
                (edited)
              </span>
            )}
            <span
              className={cn(
                'text-[9px] block opacity-70',
                isSender ? 'text-indigo-100' : 'text-zinc-400'
              )}
            >
              {time}
            </span>
          </div>

          {showMenu && (
            <div 
              ref={menuRef}
              className={cn(
                "absolute bottom-full mb-2 z-[60] bg-white rounded-2xl shadow-2xl border border-zinc-100 p-1.5 flex flex-col gap-1 animate-in fade-in zoom-in slide-in-from-bottom-2 duration-200 min-w-[180px]",
                isSender ? "right-0" : "left-0"
              )}
            >
              <div className="flex items-center gap-1 px-2 py-1 border-b border-zinc-50">
                {emojis.map(emoji => (
                  <button 
                    key={emoji}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onReact) onReact(emoji);
                      setShowMenu(false);
                    }}
                    className="text-lg hover:scale-125 transition-transform p-1 active:scale-90"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1">
                <button 
                  onClick={handleReplyClick}
                  className="flex-1 flex items-center gap-2 px-3 py-2 hover:bg-zinc-50 rounded-lg text-zinc-700 text-xs font-medium transition-colors"
                >
                  <Reply className="w-3.5 h-3.5 text-primary" />
                  Reply
                </button>
                <div className="w-px h-4 bg-zinc-100 mx-1" />
                <button className="p-2 hover:bg-zinc-50 rounded-lg text-zinc-400 transition-colors">
                  <MoreHorizontal className="w-3.5 h-3.5" />
                </button>
              </div>
              
              {isSender && !isDeleted && (
                <div className="flex flex-col border-t border-zinc-50 p-1">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onEdit) onEdit();
                      setShowMenu(false);
                    }}
                    className="flex items-center gap-2 px-3 py-2 hover:bg-zinc-50 rounded-lg text-zinc-700 text-xs font-medium transition-colors"
                  >
                    <svg className="w-3.5 h-3.5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                    Edit Message
                  </button>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onDelete) onDelete();
                      setShowMenu(false);
                    }}
                    className="flex items-center gap-2 px-3 py-2 hover:bg-red-50 rounded-lg text-red-600 text-xs font-medium transition-colors"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Delete for Everyone
                  </button>
                </div>
              )}
            </div>
          )}

          {reactions && reactions.length > 0 && (
            <div className={cn(
              "absolute -bottom-3 flex flex-wrap gap-1 z-10",
              isSender ? "right-0" : "left-0"
            )}>
              {Object.entries(
                reactions.reduce((acc, r) => {
                  acc[r.emoji] = (acc[r.emoji] || 0) + 1;
                  return acc;
                }, {} as Record<string, number>)
              ).map(([emoji, count]) => {
                const isMyReaction = reactions.some(r => r.userId === currentUserId && r.emoji === emoji);
                return (
                  <div 
                    key={emoji} 
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onReact) onReact(emoji);
                    }}
                    className={cn(
                      "border rounded-full px-1.5 py-0.5 shadow-sm flex items-center gap-1 transition-all active:scale-90",
                      isMyReaction 
                        ? "bg-primary/10 border-primary/20 ring-1 ring-primary/10" 
                        : "bg-white border-zinc-100 hover:bg-zinc-50"
                    )}
                  >
                    <span className="text-[11px]">{emoji}</span>
                    {count > 1 && (
                      <span className={cn(
                        "text-[9px] font-bold",
                        isMyReaction ? "text-primary" : "text-zinc-500"
                      )}>
                        {count}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
