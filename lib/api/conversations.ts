const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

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
  participants: {
    id: string;
    name: string;
    avatar?: string;
  }[];
  createdAt: string;
  updatedAt: string;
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
}

export interface CreateConversationData {
  participantIds: string[];
  name?: string;
  isGroup?: boolean;
}

async function getAuthHeaders(): Promise<HeadersInit> {
  const token = localStorage.getItem("accessToken");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export async function getConversations(): Promise<Conversation[]> {
  const response = await fetch(`${API_BASE_URL}/api/v1/conversations`, {
    method: "GET",
    headers: await getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch conversations");
  }

  const json = await response.json();
  const data = json.data || json;

  return data.map((conv: ConversationResponse) => {
    // Transform participants from populated User objects to expected format
    const participants = (conv.participants || [])?.map(
      (p: { _id?: string; id?: string; name?: string; avatar?: string }) => ({
        id: p._id || p.id,
        name: p.name,
        avatar: p.avatar,
      }),
    );

    return {
      ...conv,
      id: conv.id || conv._id,
      participants,
    };
  });
}

export async function getConversation(
  conversationId: string,
): Promise<Conversation> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/messages/conversation/${conversationId}`,
    {
      method: "GET",
      headers: await getAuthHeaders(),
    },
  );

  if (!response.ok) {
    throw new Error("Failed to fetch conversation");
  }

  const json = await response.json();
  return json.data || json;
}

export async function createConversation(
  data: CreateConversationData,
): Promise<Conversation> {
  const response = await fetch(`${API_BASE_URL}/api/v1/conversations`, {
    method: "POST",
    headers: await getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error("Failed to create conversation");
  }

  const json = await response.json();
  return json.data || json;
}
