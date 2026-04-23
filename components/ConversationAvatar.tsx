"use client";

import { memo } from "react";
import Image from "next/image";
import { type Conversation as ConversationType } from "@/lib/api/conversations";

interface AvatarDisplayProps {
  conv: ConversationType;
  currentUserId?: string;
  size?: "sm" | "md" | "lg";
}

const sizeClasses = {
  sm: { container: "w-10 h-10", image: 40, badge: "w-2.5 h-2.5" },
  md: { container: "w-14 h-14", image: 56, badge: "w-4 h-4" },
  lg: { container: "w-16 h-16", image: 64, badge: "w-5 h-5" },
};

const avatarSizes = {
  sm: 24,
  md: 32,
  lg: 40,
};

const AvatarImage = memo(function AvatarImage({
  src,
  alt,
  size,
}: {
  src: string;
  alt: string;
  size: "sm" | "md" | "lg";
}) {
  return (
    <Image
      alt={alt}
      className="rounded-full object-cover"
      src={src}
      width={avatarSizes[size]}
      height={avatarSizes[size]}
    />
  );
});

// Shows group member avatars in a stacked layout
function GroupAvatars({
  participants,
  size,
}: {
  participants: ConversationType["participants"];
  size: "sm" | "md" | "lg";
}) {
  const visibleCount = 3;
  const displayCount = Math.min(participants.length, visibleCount);
  const overflowCount = participants.length - displayCount;
  const sizeKey = sizeClasses[size];

  return (
    <div
      className={`${sizeKey.container} rounded-full relative`}
      style={{ width: sizeKey.image, height: sizeKey.image }}
    >
      {participants.slice(0, displayCount).map((p, i) => (
        <div
          key={p.id}
          className="absolute rounded-full bg-surface-container-high overflow-hidden border-2 border-surface-container-low"
          style={{
            width: avatarSizes[size],
            height: avatarSizes[size],
            left: i * (avatarSizes[size] / 2.5),
            zIndex: displayCount - i,
          }}
        >
          <AvatarImage
            src={p.avatar || "https://i.ibb.co.com/SJQMSqC/profile.png"}
            alt={p.name}
            size={size}
          />
        </div>
      ))}
      {overflowCount > 0 && (
        <div
          className="absolute rounded-full bg-surface-container-high flex items-center justify-center text-[10px] font-bold text-zinc-500 border-2 border-surface-container-low"
          style={{
            width: avatarSizes[size],
            height: avatarSizes[size],
            left: displayCount * (avatarSizes[size] / 2.5),
            zIndex: 0,
          }}
        >
          +{overflowCount}
        </div>
      )}
    </div>
  );
}

// Extracts participant names for display
function getParticipantNames(
  conv: ConversationType,
  currentUserId?: string,
): { names: string[]; isGroup: boolean } {
  if (!conv.isGroup) {
    const otherParticipants = conv.participants?.filter(
      (p) => p.id !== currentUserId,
    );
    const name = otherParticipants?.[0]?.name || conv.name || "Unknown";
    return { names: [name], isGroup: false };
  }

  const names = conv.participants?.map((p) => {
    const firstName = p.name?.split(" ")[0] || p.name || "Unknown";
    return firstName;
  }) || [];

  return { names, isGroup: true };
}

const ConversationAvatar = memo(function ConversationAvatar({
  conv,
  currentUserId,
  size = "md",
}: AvatarDisplayProps) {
  const { names, isGroup } = getParticipantNames(conv, currentUserId);
  const sizeKey = sizeClasses[size];

  return (
    <div className="relative">
      {isGroup ? (
        <GroupAvatars participants={conv.participants || []} size={size} />
      ) : conv.avatar ? (
        <div className={`${sizeKey.container} rounded-full overflow-hidden`}>
          <AvatarImage src={conv.avatar} alt={conv.name} size={size} />
        </div>
      ) : (
        <div
          className={`${sizeKey.container} rounded-full bg-secondary-container flex items-center justify-center overflow-hidden`}
        >
          <span className="text-sm font-black text-secondary">
            {names[0]?.charAt(0)?.toUpperCase() || "U"}
          </span>
        </div>
      )}
      {!isGroup && conv.isOnline && (
        <div
          className={`absolute bottom-0 right-0 ${sizeKey.badge} bg-green-500 border-4 border-surface-container-low rounded-full`}
        />
      )}
      {isGroup && (
        <div
          className={`absolute -bottom-1 -right-1 ${sizeKey.badge} bg-primary text-on-primary text-[8px] font-bold rounded-full flex items-center justify-center`}
        >
          {conv.participants?.length || 0}
        </div>
      )}
    </div>
  );
});

export default ConversationAvatar;
