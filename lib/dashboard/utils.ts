import { type Conversation as ConversationType } from "@/lib/api/conversations";

export function getConversationDisplayName(
  conv: ConversationType,
  currentUserId?: string,
): string {
  if (conv.isGroup) {
    return getGroupDisplayNames(conv, currentUserId);
  }
  return getOtherParticipantName(conv, currentUserId);
}

function getOtherParticipantName(
  conv: ConversationType,
  currentUserId?: string,
): string {
  const otherParticipants = conv.participants?.filter(
    (p) => p.id !== currentUserId,
  );
  if (
    otherParticipants &&
    otherParticipants.length > 0 &&
    typeof otherParticipants[0].name === "string"
  ) {
    return otherParticipants[0].name;
  }
  return conv.name || "Unknown";
}

function getGroupDisplayNames(
  conv: ConversationType,
  currentUserId?: string,
): string {
  const others = conv.participants?.filter((p) => p.id !== currentUserId) || [];
  const names = others.map((p) => p.name?.split(" ")[0] || p.name || "Unknown");

  if (names.length === 0) return conv.name || "Group";
  if (names.length <= 2) return names.join(", ");

  const display = names.slice(0, 2).join(", ");
  const remaining = names.length - 2;
  return `${display} +${remaining}`;
}
