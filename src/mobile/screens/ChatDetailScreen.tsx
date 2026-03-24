import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Phone, Video, MoreVertical, Loader2 } from 'lucide-react';
import Header from '../components/Header';
import MessageBubble from '../components/MessageBubble';
import ChatInput from '../components/ChatInput';
import CallModal from '../components/CallModal';
import { motion } from 'framer-motion';
import { db, collection, query, where, onSnapshot, addDoc, updateDoc, doc, getDoc, orderBy, Timestamp } from '../../firebase';
import { useFirebase } from '../../context/FirebaseContext';

export default function ChatDetailScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useFirebase();
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [chatInfo, setChatInfo] = useState<any>(null);
  const [callType, setCallType] = useState<'voice' | 'video' | null>(null);
  const [isIncomingCall, setIsIncomingCall] = useState(false);
  const [incomingOffer, setIncomingOffer] = useState<any>(null);
  const [replyTo, setReplyTo] = useState<{ _id: string; text: string; senderName: string } | null>(null);
  const [editingMessage, setEditingMessage] = useState<{ _id: string; text: string } | null>(null);
  const [messageToDelete, setMessageToDelete] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatId = [currentUser?.uid, id].sort().join('_');

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (!currentUser || !id) return;

    // Listen for chat partner info
    const userRef = doc(db, 'users', id);
    const unsubscribeUser = onSnapshot(userRef, (snapshot) => {
      if (snapshot.exists()) {
        setChatInfo({ id: snapshot.id, ...snapshot.data() });
      }
    });

    // Listen for messages between currentUser and id
    // Using a chatId is much more efficient and reliable than complex queries
    // We sort client-side to avoid index requirements in Firestore
    const q1 = query(
      collection(db, 'messages'),
      where('chatId', '==', chatId)
    );
 
    const unsubscribe = onSnapshot(q1, (snapshot) => {
      const msgs = snapshot.docs
        .map(doc => ({ _id: doc.id, ...doc.data() }))
        .sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      
      setMessages(msgs);
      setLoading(false);
    }, (error) => {
      console.error('Error fetching messages:', error);
      // Fallback for legacy messages that don't have chatId yet
      const qLegacy = query(
        collection(db, 'messages'),
        where('senderId', 'in', [currentUser.uid, id])
      );
      
      onSnapshot(qLegacy, (snapshot) => {
        const msgs = snapshot.docs
          .map(doc => ({ _id: doc.id, ...doc.data() }))
          .filter((msg: any) => 
            (msg.senderId === currentUser.uid && msg.receiverId === id) ||
            (msg.senderId === id && msg.receiverId === currentUser.uid)
          )
          .sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
          
        setMessages(msgs);
        setLoading(false);
      });
    });

    return () => {
      unsubscribe();
      unsubscribeUser();
    };
  }, [id, currentUser]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (text: string, type: 'text' | 'image' | 'file' | 'voice' = 'text', url?: string, replyToId?: string) => {
    if (!currentUser || !id) return;

    try {
      await addDoc(collection(db, 'messages'), {
        chatId,
        senderId: currentUser.uid,
        receiverId: id,
        text,
        type,
        url: url || null,
        createdAt: new Date().toISOString(), // Keeping ISO for client-side sorting if needed, but Firestore uses server order
        isEdited: false,
        isDeleted: false,
        reactions: [],
        replyToMessage: replyToId ? messages.find(m => m._id === replyToId) : null
      });
      setReplyTo(null);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleSaveEdit = async (messageId: string, newText: string) => {
    if (!newText.trim()) return;
    try {
      const msgRef = doc(db, 'messages', messageId);
      await updateDoc(msgRef, {
        text: newText,
        isEdited: true
      });
    } catch (error) {
      console.error('Error editing message:', error);
    }
    setEditingMessage(null);
  };

  const handleReact = async (messageId: string, emoji: string) => {
    if (!currentUser) return;
    try {
      const msgRef = doc(db, 'messages', messageId);
      const msg = messages.find(m => m._id === messageId);
      const reactions = msg.reactions || [];
      
      const existingReactionIndex = reactions.findIndex((r: any) => r.userId === currentUser.uid);
      
      let newReactions;
      if (existingReactionIndex > -1) {
        if (reactions[existingReactionIndex].emoji === emoji) {
          // Remove reaction
          newReactions = reactions.filter((r: any) => r.userId !== currentUser.uid);
        } else {
          // Update reaction
          newReactions = [...reactions];
          newReactions[existingReactionIndex].emoji = emoji;
        }
      } else {
        // Add new reaction
        newReactions = [...reactions, { userId: currentUser.uid, emoji }];
      }

      await updateDoc(msgRef, { reactions: newReactions });
    } catch (error) {
      console.error('Error reacting to message:', error);
    }
  };

  const handleEdit = (messageId: string, text: string) => {
    setEditingMessage({ _id: messageId, text });
    setReplyTo(null);
  };

  const handleDelete = (messageId: string) => {
    setMessageToDelete(messageId);
  };

  const confirmDelete = async () => {
    if (!messageToDelete) return;
    try {
      const msgRef = doc(db, 'messages', messageToDelete);
      await updateDoc(msgRef, {
        text: 'This message was deleted',
        isDeleted: true
      });
    } catch (error) {
      console.error('Error deleting message:', error);
    }
    setMessageToDelete(null);
  };

  const handleTyping = () => {
    // Typing indicator logic could be added here using a separate collection or presence
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-white">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  const formatLastSeen = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const isOnline = chatInfo?.isOnline || false;
  const lastSeenText = chatInfo?.lastSeen ? `Last seen ${formatLastSeen(chatInfo.lastSeen)}` : 'Offline';

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="flex flex-col h-full bg-zinc-50"
    >
      <Header 
        title={chatInfo?.name || 'Chat'} 
        subtitle={isOnline ? 'Online' : lastSeenText}
        avatar={chatInfo?.profilePic || `https://picsum.photos/seed/${chatInfo?.name}/100/100`}
        showBack
        actions={
          <div className="flex items-center gap-2">
            <button 
              onClick={() => {
                setCallType('voice');
                setIsIncomingCall(false);
              }}
              className="p-2 hover:bg-primary/5 rounded-full transition-colors text-primary"
            >
              <Phone className="w-5 h-5" />
            </button>
            <button 
              onClick={() => {
                setCallType('video');
                setIsIncomingCall(false);
              }}
              className="p-2 hover:bg-primary/5 rounded-full transition-colors text-primary"
            >
              <Video className="w-5 h-5" />
            </button>
            <button className="p-2 hover:bg-zinc-50 rounded-full transition-colors text-zinc-500">
              <MoreVertical className="w-5 h-5" />
            </button>
          </div>
        }
      />

      <div className="flex-1 overflow-y-auto p-4 flex flex-col">
        <div className="flex-1" />
        {messages.map((msg) => (
          <MessageBubble
            key={msg._id}
            message={msg.text}
            time={new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            isSender={msg.senderId === currentUser?.uid}
            senderName={msg.senderId === currentUser?.uid ? 'You' : chatInfo?.name}
            type={msg.type || 'text'}
            url={msg.url}
            replyToMessage={msg.replyToMessage}
            reactions={msg.reactions}
            currentUserId={currentUser?.uid}
            isEdited={msg.isEdited}
            isDeleted={msg.isDeleted}
            isEditing={editingMessage?._id === msg._id}
            onReply={() => setReplyTo({
              _id: msg._id,
              text: msg.text,
              senderName: msg.senderId === currentUser?.uid ? 'You' : chatInfo?.name
            })}
            onReact={(emoji) => handleReact(msg._id, emoji)}
            onEdit={() => handleEdit(msg._id, msg.text)}
            onDelete={() => handleDelete(msg._id)}
            onSaveEdit={(newText) => handleSaveEdit(msg._id, newText)}
            onCancelEdit={() => setEditingMessage(null)}
          />
        ))}
        <div ref={messagesEndRef} />
      </div>

      <ChatInput 
        onSend={handleSend} 
        onTyping={handleTyping} 
        replyTo={replyTo}
        onCancelReply={() => setReplyTo(null)}
      />

      <CallModal 
        isOpen={!!callType} 
        onClose={() => {
          setCallType(null);
          setIsIncomingCall(false);
          setIncomingOffer(null);
        }} 
        type={callType || 'voice'} 
        remoteUser={{ id: id!, name: chatInfo?.name, profilePic: chatInfo?.profilePic }} 
        isIncoming={isIncomingCall}
        incomingOffer={incomingOffer}
      />

      {messageToDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl"
          >
            <h3 className="text-lg font-bold text-zinc-900 mb-2">Delete Message?</h3>
            <p className="text-sm text-zinc-500 mb-6">
              This will delete the message for everyone in this chat. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setMessageToDelete(null)}
                className="flex-1 py-3 bg-zinc-100 text-zinc-700 rounded-2xl font-bold hover:bg-zinc-200 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDelete}
                className="flex-1 py-3 bg-red-500 text-white rounded-2xl font-bold hover:bg-red-600 transition-colors shadow-lg shadow-red-200"
              >
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
