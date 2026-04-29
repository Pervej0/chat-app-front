import { type Conversation as ConversationType } from "@/lib/types";
import { memo, useCallback } from "react";

import ConversationAvatar from "@/components/dashboard/ConversationAvatar";
import { getConversationDisplayName } from "@/lib/dashboard/utils";

interface ConversationListProps {
  conversations: ConversationType[];
  selectedId?: string;
  currentUserId?: string;
  onSelect: (conv: ConversationType) => void;
}

// Stable click handler factory - avoids recreation on each render
const useSelectHandler = (onSelect: (conv: ConversationType) => void) => {
  return useCallback(
    (conv: ConversationType) => () => onSelect(conv),
    [onSelect],
  );
};

function ConversationListInner({
  conversations,
  selectedId,
  currentUserId,
  onSelect,
}: ConversationListProps) {
  const handleSelect = useSelectHandler(onSelect);
  console.log("Group", conversations);
  return (
    <div className="space-y-4">
      {conversations?.map((conv) => (
        <div
          key={conv.id}
          onClick={handleSelect(conv)}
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
            <ConversationAvatar
              conv={conv}
              currentUserId={currentUserId}
              size="md"
            />
            <div className="flex-1">
              <div className="flex justify-between items-start mb-1">
                <h4 className="font-bold text-zinc-900">
                  {getConversationDisplayName(conv, currentUserId)}
                </h4>
                <span className="text-xs text-zinc-400">
                  {conv.lastMessageTime}
                </span>
              </div>
              <p className="text-sm line-clamp-1 text-zinc-500">
                {typeof conv.lastMessage === "string"
                  ? conv.lastMessage
                  : "No messages yet"}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// Custom comparison for memo - only re-render when data actually changes
export default memo(ConversationListInner, (prev, next) => {
  return (
    prev.conversations === next.conversations &&
    prev.selectedId === next.selectedId &&
    prev.currentUserId === next.currentUserId
  );
});
