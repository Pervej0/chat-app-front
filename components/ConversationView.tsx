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
import ConversationAvatar from "./ConversationAvatar";

interface DisplayMessage {
  id: string;
  sender: "user" | "other";
  text: string;
  time: string;
  image?: string;
  status?: "sent" | "delivered" | "read";
  senderName?: string;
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
        "px-4 py-2 rounded-xl shadow-sm bg-primary text-on-primary rounded-br-sm",
      time: "text-[10px] mt-2 block text-on-primary/60 text-right",
    };
  }
  return {
    container: "flex gap-4 max-w-[80%]",
    bubble:
      "px-4 py-2 rounded-xl shadow-sm bg-surface-container-high text-zinc-800 rounded-bl-sm",
    time: "text-[10px] mt-2 block text-zinc-400",
  };
};

// Get participant name for non-group chats
const getOtherParticipantName = (
  conversation: Conversation,
  currentUserId?: string,
): string => {
  const otherParticipants = conversation.participants.filter(
    (p) => p.id !== currentUserId,
  );
  if (otherParticipants.length > 0) {
    return otherParticipants.map((p) => p.name).join(", ");
  }
  return conversation.name || "Unknown";
};

// Get first names of participants for group display
const getGroupDisplayNames = (
  conversation: Conversation,
  currentUserId?: string,
): string => {
  const others = conversation.participants?.filter((p) => p.id !== currentUserId) || [];
  const names = others.map((p) => p.name?.split(" ")[0] || p.name || "Unknown");

  if (names.length === 0) return conversation.name || "Group";
  if (names.length <= 2) return names.join(", ");

  const display = names.slice(0, 2).join(", ");
  const remaining = names.length - 2;
  return `${display} +${remaining}`;
};

// Get conversation display name based on group or individual
const getConversationDisplayName = (
  conversation: Conversation,
  currentUserId?: string,
): string => {
  if (conversation.isGroup) {
    return getGroupDisplayNames(conversation, currentUserId);
  }
  return getOtherParticipantName(conversation, currentUserId);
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

  // Reverse messages for display - newest at bottom, oldest at top
  const reversedMessageList = useMemo(() => {
    return [...messageList].reverse();
  }, [messageList]);

  // Virtualizer for performance with large lists (use reversed list for correct scroll position)
  const virtualizer = useVirtualizer({
    count: reversedMessageList.length,
    getScrollElement: () => messagesContainerRef.current,
    estimateSize: () => 120,
    overscan: 5,
  });

  // Scroll to bottom when new messages arrive (for reversed layout)
  useEffect(() => {
    if (reversedMessageList.length > 0 && messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop =
        messagesContainerRef.current.scrollHeight;
    }
  }, [reversedMessageList.length]);

  return (
    <section className="flex-1 flex flex-col relative">
      {/* Chat Header */}
      <div className="h-20 flex items-center justify-between px-10 bg-white/40 backdrop-blur-md">
        {conversation ? (
          <div className="flex items-center gap-4">
            <ConversationAvatar
              conv={conversation}
              currentUserId={currentUserId}
              size="md"
            />
            <div>
              <h2 className="font-bold text-zinc-900">
                {getConversationDisplayName(conversation, currentUserId)}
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
        ) : reversedMessageList.length > 50 ? (
          // Use virtualization for large lists
          <div
            style={{
              height: `${virtualizer.getTotalSize()}px`,
              width: "100%",
              position: "relative",
            }}
          >
            {virtualizer.getVirtualItems().map((virtualRow) => {
              const msg = reversedMessageList[virtualRow.index];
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
                    <div className="relative group">
                      <span className={`absolute -top-5 left-4 text-[10px] text-zinc-500 transition-opacity bg-zinc-100 px-2 py-0.5 rounded whitespace-nowrap ${conversation?.isGroup && msg.sender === "other" ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}>
                        {msg.senderName}
                      </span>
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
                </div>
              );
            })}
          </div>
        ) : (
          // Regular rendering for small lists
          <div className="space-y-8 gap-4 flex flex-col-reverse">
            {reversedMessageList.map((msg) => (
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
                <div className="relative group">
                  <span className={`absolute -top-5 left-4 text-[10px] text-zinc-500 transition-opacity bg-zinc-100 px-2 py-0.5 rounded whitespace-nowrap ${conversation?.isGroup && msg.sender === "other" ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}>
                    {msg.senderName}
                  </span>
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
