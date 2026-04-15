"use client";

import Image from "next/image";
import { type Conversation as ConversationType } from "@/lib/api/conversations";

interface ConversationListProps {
  conversations: ConversationType[];
  selectedId?: string;
  currentUserId?: string;
  onSelect: (conv: ConversationType) => void;
}

export default function ConversationList({
  conversations,
  selectedId,
  currentUserId,
  onSelect,
}: ConversationListProps) {
  const getOtherParticipantName = (conv: ConversationType) => {
    const otherParticipants = conv.participants?.filter(
      (p) => p.id !== currentUserId,
    );
    if (otherParticipants && otherParticipants.length > 0 && typeof otherParticipants[0].name === "string") {
      return otherParticipants[0].name;
    }
    return conv.name || "Unknown";
  };

  return (
    <div className="space-y-4">
      {conversations?.map((conv, id) => (
        <div
          key={id}
          onClick={() => onSelect(conv)}
          className={`p-5 rounded-xl transition-all duration-200 cursor-pointer group ${
            selectedId === conv.id
              ? "bg-surface-container-lowest editorial-shadow relative overflow-hidden ring-2 ring-primary"
              : conv.unreadCount > 0
                ? "bg-surface-container-lowest editorial-shadow relative overflow-hidden"
                : "hover:bg-surface-container"
          }`}
        >
          {conv.unreadCount > 0 && (
            <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
          )}
          <div className="flex gap-4">
            <div className="relative">
              {conv.avatar ? (
                <Image
                  alt={conv.name}
                  className="w-14 h-14 rounded-full object-cover grayscale group-hover:grayscale-0 transition-all"
                  src={conv.avatar}
                  width={56}
                  height={56}
                />
              ) : (
                <div className="w-14 h-14 rounded-full bg-secondary-container flex items-center justify-center text-secondary font-black text-xl">
                  {typeof conv.initials === "string" && conv.initials
                    ? conv.initials
                    : typeof conv.name === "string" && conv.name
                      ? conv.name.charAt(0).toUpperCase()
                      : "?"}
                </div>
              )}
              {conv.isOnline && (
                <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-4 border-surface-container-low rounded-full" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start mb-1">
                <h4 className="font-bold text-zinc-900">
                  {conv.isGroup ? conv.name : getOtherParticipantName(conv)}
                </h4>
                <span className="text-xs text-zinc-400">
                  {conv.lastMessageTime}
                </span>
              </div>
              <p className="text-sm line-clamp-1 text-zinc-500">
                {typeof conv.lastMessage === "string" ? conv.lastMessage : "No messages yet"}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
