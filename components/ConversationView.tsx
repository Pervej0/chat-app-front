"use client";

import Image from "next/image";
import { useState, useMemo, useCallback, memo } from "react";
import {
  Phone,
  Video,
  MoreVertical,
  Smile,
  Send,
  Paperclip,
} from "lucide-react";
import { type Conversation } from "@/lib/api/conversations";

interface DisplayMessage {
  id: string;
  sender: "user" | "other";
  text: string;
  time: string;
  image?: string;
  status?: "sent" | "delivered" | "read";
}

interface ConversationViewProps {
  conversation: Conversation | null;
  messages: DisplayMessage[];
  currentUserId?: string;
  onSend: (text: string) => Promise<void>;
  isLoadingMessages?: boolean;
}

// Extracted message style helper - avoids string concatenation on each render
const getMessageStyles = (sender: "user" | "other") => {
  const isUser = sender === "user";
  return {
    containerClass: `flex gap-4 max-w-[80%] ${isUser ? "ml-auto justify-end" : ""}`,
    bubbleClass: `p-6 rounded-xl shadow-sm ${
      isUser
        ? "bg-primary text-on-primary rounded-br-sm"
        : "bg-surface-container-high text-zinc-800 rounded-bl-sm"
    }`,
    timeClass: `text-[10px] mt-2 block ${
      isUser ? "text-on-primary/60 text-right" : "text-zinc-400"
    }`,
  };
};

function ConversationViewInner({
  conversation,
  messages,
  currentUserId,
  onSend,
  isLoadingMessages,
}: ConversationViewProps) {
  const [messageInput, setMessageInput] = useState("");

  const handleSend = useCallback(async () => {
    if (!messageInput.trim()) return;
    await onSend(messageInput.trim());
    setMessageInput("");
  }, [messageInput, onSend]);

  const getParticipantName = useCallback(
    (conv: Conversation, userId?: string) => {
      const otherParticipants = conv.participants.filter(
        (p) => p.id !== userId,
      );
      if (otherParticipants.length > 0) {
        return otherParticipants.map((p) => p.name).join(", ");
      }
      return conv.name;
    },
    [],
  );

  // Memoize message list to prevent unnecessary re-renders
  const messageList = useMemo(() => {
    return messages.map((msg) => {
      const styles = getMessageStyles(msg.sender);
      return { ...msg, styles };
    });
  }, [messages]);

  return (
    <section className="flex-1 flex flex-col relative">
      {/* Chat Header */}
      <div className="h-20 flex items-center justify-between px-10 bg-white/40 backdrop-blur-md">
        {conversation ? (
          <div className="flex items-center gap-4">
            {conversation.avatar ? (
              <Image
                alt={conversation.name}
                className="w-10 h-10 rounded-full object-cover"
                src={conversation.avatar}
                width={40}
                height={40}
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-secondary font-black">
                {conversation.initials || conversation.name?.charAt(0)}
              </div>
            )}
            <div>
              <h2 className="font-bold text-zinc-900">
                {conversation.isGroup
                  ? conversation.name
                  : getParticipantName(conversation, currentUserId)}
              </h2>
              <p className="text-xs text-zinc-500 flex items-center gap-1">
                {conversation.isOnline && (
                  <>
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                    Online now
                  </>
                )}
              </p>
            </div>
          </div>
        ) : (
          <div>
            <h2 className="font-bold text-zinc-900">Select a conversation</h2>
          </div>
        )}
        <div className="flex items-center gap-4">
          <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-zinc-100 transition-colors">
            <Phone className="w-5 h-5 text-zinc-600" />
          </button>
          <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-zinc-100 transition-colors">
            <Video className="w-5 h-5 text-zinc-600" />
          </button>
          <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-zinc-100 transition-colors">
            <MoreVertical className="w-5 h-5 text-zinc-600" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-10 space-y-8">
        {isLoadingMessages ? (
          <div className="flex items-center justify-center h-full">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-zinc-400">
            No messages yet
          </div>
        ) : (
          messageList.map((msg) => (
            <div key={msg.id} className={msg.styles.containerClass}>
              {msg.sender === "other" && (
                <Image
                  alt="User"
                  className="w-8 h-8 rounded-full object-cover self-end"
                  src="/placeholder-avatar.jpg"
                  width={32}
                  height={32}
                />
              )}
              <div className={msg.styles.bubbleClass}>
                <p className="leading-relaxed">{msg.text}</p>
                {msg.image && (
                  <Image
                    alt="Attachment"
                    className="w-full rounded-lg mt-4"
                    src={msg.image}
                    width={400}
                    height={200}
                  />
                )}
                <span className={msg.styles.timeClass}>
                  {msg.time}
                  {msg.status === "read" && msg.sender === "user" && " · Read"}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Input */}
      {conversation && (
        <div className="p-8">
          <div className="bg-surface-container-lowest p-2 rounded-full shadow-sm flex items-center gap-2 group focus-within:ring-2 focus-within:ring-primary/20 transition-all">
            <button className="w-12 h-12 flex items-center justify-center rounded-full hover:bg-zinc-50 text-zinc-400 transition-colors">
              <Paperclip className="w-5 h-5" />
            </button>
            <input
              className="flex-1 text-black bg-transparent border-none focus:ring-0 text-sm py-2 px-4"
              placeholder="Type a message..."
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
            />
            <div className="flex gap-2">
              <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-zinc-50 text-zinc-400 transition-colors">
                <Smile className="w-5 h-5" />
              </button>
              <button
                onClick={handleSend}
                disabled={!messageInput.trim()}
                className="w-12 h-12 bg-primary text-on-primary rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

// Memoize to prevent re-renders when parent state changes but data hasn't
export default memo(ConversationViewInner, (prev, next) => {
  return (
    prev.conversation === next.conversation &&
    prev.messages === next.messages &&
    prev.isLoadingMessages === next.isLoadingMessages &&
    prev.currentUserId === next.currentUserId
  );
});
