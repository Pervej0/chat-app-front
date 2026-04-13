const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  text: string;
  image?: string;
  attachments?: {
    type: string;
    url: string;
    name: string;
  }[];
  status: "sent" | "delivered" | "read";
  createdAt: string;
  updatedAt: string;
}

export interface SendMessageData {
  conversationId: string;
  text: string;
  image?: string;
  attachments?: File[];
}

export interface UpdateMessageData {
  text?: string;
}

async function getAuthHeaders(): Promise<HeadersInit> {
  const token = localStorage.getItem("accessToken");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export async function getMessages(conversationId: string): Promise<Message[]> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/messages/conversation/${conversationId}`,
    {
      method: "GET",
      headers: await getAuthHeaders(),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch messages");
  }

  const json = await response.json();
  return json.data || json;
}

export async function sendMessage(data: SendMessageData): Promise<Message> {
  const formData = new FormData();
  formData.append("conversationId", data.conversationId);
  formData.append("text", data.text);

  if (data.image) {
    formData.append("image", data.image);
  }

  if (data.attachments) {
    data.attachments.forEach((file) => {
      formData.append("attachments", file);
    });
  }

  const token = localStorage.getItem("accessToken");
  const response = await fetch(`${API_BASE_URL}/api/v1/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Failed to send message");
  }

  const json = await response.json();
  return json.data || json;
}

export async function getMessage(messageId: string): Promise<Message> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/messages/${messageId}`,
    {
      method: "GET",
      headers: await getAuthHeaders(),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch message");
  }

  const json = await response.json();
  return json.data || json;
}

export async function updateMessage(
  messageId: string,
  data: UpdateMessageData
): Promise<Message> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/messages/${messageId}`,
    {
      method: "PUT",
      headers: await getAuthHeaders(),
      body: JSON.stringify(data),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to update message");
  }

  const json = await response.json();
  return json.data || json;
}

export async function deleteMessage(messageId: string): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/messages/${messageId}`,
    {
      method: "DELETE",
      headers: await getAuthHeaders(),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to delete message");
  }
}

export async function markAsRead(conversationId: string): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/messages/conversation/${conversationId}/read`,
    {
      method: "PUT",
      headers: await getAuthHeaders(),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to mark messages as read");
  }
}

export async function getUnreadMessages(
  conversationId: string
): Promise<Message[]> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/messages/conversation/${conversationId}/unread`,
    {
      method: "GET",
      headers: await getAuthHeaders(),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch unread messages");
  }

  const json = await response.json();
  return json.data || json;
}