export interface Conversation {
  id: string;
  name: string;
  avatar?: string;
  initials?: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isOnline?: boolean;
  isGroup?: boolean;
  isStarred?: boolean;
  participants: {
    id: string;
    name: string;
    avatar?: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  text?: string;
  content?: string;
  image?: string;
  attachments?: {
    type: string;
    url: string;
    name: string;
  }[];
  status: "sent" | "delivered" | "read";
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  bio?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ConversationResponse {
  _id?: string;
  id?: string;
  participants?: {
    _id?: string;
    id?: string;
    name?: string;
    avatar?: string;
  }[];
  name?: string;
  isGroup?: boolean;
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount?: number;
}

export interface MessageResponse {
  id: string;
  conversationId: string;
  senderId: string;
  sender?: {
    _id: string;
    name?: string;
    avatar?: string;
  };
  text?: string;
  content?: string;
  image?: string;
  attachments?: {
    type: string;
    url: string;
    name: string;
  }[];
  status: "sent" | "delivered" | "read";
  createdAt: Date | string;
  updatedAt: Date | string;
}
