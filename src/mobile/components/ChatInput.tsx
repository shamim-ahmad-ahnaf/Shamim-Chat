import React, { useState, useRef } from 'react';
import { Send, Mic, Paperclip, Smile, X, Image as ImageIcon, FileText, Loader2 } from 'lucide-react';
import { useFirebase } from '../../context/FirebaseContext';

interface ChatInputProps {
  onSend: (message: string, type?: 'text' | 'image' | 'file' | 'voice', url?: string, replyTo?: string) => void;
  onTyping?: () => void;
  replyTo?: {
    _id: string;
    text: string;
    senderName: string;
  } | null;
  onCancelReply?: () => void;
}

export default function ChatInput({ onSend, onTyping, replyTo, onCancelReply }: ChatInputProps) {
  const { user } = useFirebase();
  const [message, setMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const handleMessageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessage(e.target.value);
    if (onTyping) onTyping();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      onSend(message, 'text', undefined, replyTo?._id);
      setMessage('');
      if (onCancelReply) onCancelReply();
    }
  };

  const readFileAsDataURL = (file: File | Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const dataUrl = await readFileAsDataURL(file);
      const type = file.type.startsWith('image/') ? 'image' : 'file';
      onSend(file.name, type, dataUrl);
    } catch (err) {
      console.error('Local file processing failed', err);
      alert('Failed to process file');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        
        setUploading(true);
        try {
          const dataUrl = await readFileAsDataURL(audioBlob);
          onSend('Voice Message', 'voice', dataUrl);
        } catch (err) {
          console.error('Voice processing failed', err);
        } finally {
          setUploading(false);
        }
        
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Microphone access denied', err);
      alert('Microphone access denied');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="bg-white border-t border-zinc-100 sticky bottom-0 z-50">
      {replyTo && (
        <div className="px-4 py-2.5 bg-zinc-50/80 backdrop-blur-md border-b border-zinc-100 flex items-center justify-between animate-in slide-in-from-bottom-4 duration-300 ease-out">
          <div className="flex items-center gap-3 border-l-[3px] border-primary pl-3 py-0.5 overflow-hidden">
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-bold text-primary uppercase tracking-widest mb-0.5">
                Replying to {replyTo.senderName}
              </p>
              <p className="text-[13px] text-zinc-500 truncate italic line-clamp-1">
                {replyTo.text}
              </p>
            </div>
          </div>
          <button 
            onClick={onCancelReply}
            className="p-2 hover:bg-zinc-200/50 rounded-full text-zinc-400 transition-all active:scale-90"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      
      <div className="px-4 py-3 flex items-center gap-3">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          className="hidden"
        />
        
        <button 
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="p-2 text-zinc-400 hover:text-primary transition-colors disabled:opacity-50"
        >
          {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Paperclip className="w-5 h-5" />}
        </button>
        
        <form onSubmit={handleSubmit} className="flex-1 relative">
          <input
            type="text"
            value={message}
            onChange={handleMessageChange}
            placeholder={isRecording ? "Recording..." : "Type a message..."}
            disabled={isRecording || uploading}
            className="w-full pl-4 pr-12 py-3 bg-zinc-100 border-none rounded-2xl text-sm focus:ring-2 focus:ring-primary outline-none transition-all disabled:opacity-50"
          />
          <button 
            type="button" 
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-primary transition-colors"
          >
            <Smile className="w-5 h-5" />
          </button>
        </form>

        {message.trim() ? (
          <button
            onClick={handleSubmit}
            className="p-3 bg-primary text-white rounded-2xl hover:bg-primary-dark transition-all shadow-md active:scale-95"
          >
            <Send className="w-5 h-5" />
          </button>
        ) : (
          <button
            onMouseDown={startRecording}
            onMouseUp={stopRecording}
            onTouchStart={startRecording}
            onTouchEnd={stopRecording}
            className={`p-3 rounded-2xl transition-all shadow-md active:scale-95 ${
              isRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-primary text-white hover:bg-primary-dark'
            }`}
          >
            <Mic className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
}
