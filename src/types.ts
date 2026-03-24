export interface Chat {
  id: string;
  name: string;
  avatar?: string;
  isGroup: boolean;
  members?: string[];
  lastMessage?: string;
  time?: string;
  online?: boolean;
  publicKey?: string;
}

export interface Message {
  _id?: string;
  id?: number;
  text?: string;
  fileUrl?: string;
  fileType?: 'image' | 'file' | 'audio';
  time: string;
  isSender: boolean;
  senderId?: string;
  senderName?: string;
  groupId?: string;
}

export interface Notification {
  _id: string;
  userId: string;
  type: 'message' | 'group' | 'call';
  content: string;
  isRead: boolean;
  senderId?: string;
  groupId?: string;
  createdAt: string;
}
