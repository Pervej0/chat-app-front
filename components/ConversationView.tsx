"use client";

import Image from "next/image";
import { useState, useMemo, useCallback, memo, useRef, useEffect } from "react";
import {
  Phone,
  Video,
  MoreVertical,
  Smile,
  Send,
  Paperclip,
} from "lucide-react";
import { type Conversation } from "@/lib/api/conversations";
import { useVirtualizer } from "@tanstack/react-virtual";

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

// Pure function - no component scope allocations
const getMessageClasses = (sender: "user" | "other") => {
  if (sender === "user") {
    return {
      container: "flex gap-4 max-w-[80%] ml-auto justify-end",
      bubble:
        "p-6 rounded-xl shadow-sm bg-primary text-on-primary rounded-br-sm",
      time: "text-[10px] mt-2 block text-on-primary/60 text-right",
    };
  }
  return {
    container: "flex gap-4 max-w-[80%]",
    bubble:
      "p-6 rounded-xl shadow-sm bg-surface-container-high text-zinc-800 rounded-bl-sm",
    time: "text-[10px] mt-2 block text-zinc-400",
  };
};

// Memoized sub-components for static buttons
const IconButton = memo(function IconButton({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-zinc-100 transition-colors"
    >
      {children}
    </button>
  );
});

function ConversationViewInner({
  conversation,
  messages,
  currentUserId,
  onSend,
  isLoadingMessages,
}: ConversationViewProps) {
  const [messageInput, setMessageInput] = useState("");
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  // Memoize participant name derivation
  const participantName = useMemo(() => {
    if (!conversation) return "";
    const otherParticipants = conversation.participants.filter(
      (p) => p.id !== currentUserId,
    );
    if (otherParticipants.length > 0) {
      return otherParticipants.map((p) => p.name).join(", ");
    }
    return conversation.name;
  }, [conversation, currentUserId]);

  const handleSend = useCallback(async () => {
    if (!messageInput.trim()) return;
    await onSend(messageInput.trim());
    setMessageInput("");
  }, [messageInput, onSend]);

  // Memoize message list with stable class references
  const messageList = useMemo(() => {
    return messages.map((msg) => ({
      ...msg,
      classes: getMessageClasses(msg.sender),
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length]); // Only re-compute when count changes

  // Virtualizer for performance with large lists
  const virtualizer = useVirtualizer({
    count: messageList.length,
    getScrollElement: () => messagesContainerRef.current,
    estimateSize: () => 120,
    overscan: 5,
  });

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (messageList.length > 0 && messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop =
        messagesContainerRef.current.scrollHeight;
    }
  }, [messageList.length]);

  // Deep comparison for memo - compare message IDs instead of reference
  const areMessagesEqual = (prev: DisplayMessage[], next: DisplayMessage[]) => {
    if (prev.length !== next.length) return false;
    for (let i = 0; i < prev.length; i++) {
      if (prev[i].id !== next[i].id) return false;
    }
    return true;
  };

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
                {conversation.isGroup ? conversation.name : participantName}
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
          <IconButton>
            <Phone className="w-5 h-5 text-zinc-600" />
          </IconButton>
          <IconButton>
            <Video className="w-5 h-5 text-zinc-600" />
          </IconButton>
          <IconButton>
            <MoreVertical className="w-5 h-5 text-zinc-600" />
          </IconButton>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto custom-scrollbar p-10"
      >
        {isLoadingMessages ? (
          <div className="flex items-center justify-center h-full">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-zinc-400">
            No messages yet
          </div>
        ) : messageList.length > 50 ? (
          // Use virtualization for large lists
          <div
            style={{
              height: `${virtualizer.getTotalSize()}px`,
              width: "100%",
              position: "relative",
            }}
          >
            {virtualizer.getVirtualItems().map((virtualRow) => {
              const msg = messageList[virtualRow.index];
              return (
                <div
                  key={msg.id}
                  className={msg.classes.container}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    transform: `translateY(${virtualRow.start}px)`,
                    padding: "4px 0",
                  }}
                >
                  {msg.sender === "other" && (
                    <Image
                      alt="User"
                      className="w-8 h-8 rounded-full object-cover self-end"
                      src="https://i.ibb.co.com/SJQMSqC/profile.png"
                      width={32}
                      height={32}
                    />
                  )}
                  <div className={msg.classes.bubble}>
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
                    <span className={msg.classes.time}>
                      {msg.time}
                      {msg.status === "read" &&
                        msg.sender === "user" &&
                        " · Read"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          // Regular rendering for small lists
          <div className="space-y-8">
            {messageList.map((msg) => (
              <div key={msg.id} className={msg.classes.container}>
                {msg.sender === "other" && (
                  <Image
                    alt="User"
                    className="w-8 h-8 rounded-full object-cover self-end"
                    src="https://i.ibb.co.com/SJQMSqC/profile.png"
                    width={32}
                    height={32}
                  />
                )}
                <div className={msg.classes.bubble}>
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
                  <span className={msg.classes.time}>
                    {msg.time}
                    {msg.status === "read" &&
                      msg.sender === "user" &&
                      " · Read"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Input */}
      {conversation && (
        <div className="p-8">
          <div className="bg-surface-container-lowest p-2 rounded-full shadow-sm flex items-center gap-2 group focus-within:ring-2 focus-within:ring-primary/20 transition-all">
            <IconButton>
              <Paperclip className="w-5 h-5" />
            </IconButton>
            <input
              className="flex-1 text-black bg-transparent border-none focus:ring-0 text-sm py-2 px-4"
              placeholder="Type a message..."
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
            />
            <div className="flex gap-2">
              <IconButton>
                <Smile className="w-5 h-5" />
              </IconButton>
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

// Deep comparison for memo
function areMessagesEqual(prev: DisplayMessage[], next: DisplayMessage[]) {
  if (prev.length !== next.length) return false;
  for (let i = 0; i < prev.length; i++) {
    if (prev[i].id !== next[i].id) return false;
  }
  return true;
}

// Memo with proper deep comparison
export default memo(ConversationViewInner, (prev, next) => {
  return (
    prev.conversation === next.conversation &&
    prev.messages.length === next.messages.length &&
    areMessagesEqual(prev.messages, next.messages) &&
    prev.isLoadingMessages === next.isLoadingMessages &&
    prev.currentUserId === next.currentUserId
  );
});
