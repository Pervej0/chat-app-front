import { useState, useMemo, memo } from "react";
import Image from "next/image";
import { Search, X, MessageSquare } from "lucide-react";
import { useFilteredUsers } from "@/contexts/UsersContext";
import { useAuth } from "@/contexts/AuthContext";
import { createConversation } from "@/lib/api/conversations";
import { toast } from "sonner";

interface NewConversationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConversationCreated: (conversationId: string) => void;
}

function UserRow({
  user,
  isSelected,
  onToggle,
}: {
  user: {
    id?: string;
    _id?: string;
    name: string;
    email: string;
    avatar?: string;
  };
  isSelected: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      onClick={onToggle}
      className={`flex items-center gap-3 p-4 rounded-xl cursor-pointer transition-all ${
        isSelected
          ? "bg-primary/10 ring-2 ring-primary"
          : "hover:bg-surface-container"
      }`}
    >
      <div className="relative">
        {user.avatar ? (
          <Image
            alt={user.name}
            className="w-12 h-12 rounded-full object-cover"
            src={user.avatar}
            width={48}
            height={48}
          />
        ) : (
          <Image
            alt={user.name}
            className="w-12 h-12 rounded-full object-cover"
            src="https://i.ibb.co.com/SJQMSqC/profile.png"
            width={48}
            height={48}
          />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-zinc-900 truncate">{user.name}</p>
        <p className="text-xs text-zinc-500 truncate">{user.email}</p>
      </div>
      <div
        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
          isSelected ? "bg-primary border-primary" : "border-zinc-300"
        }`}
      >
        {isSelected && (
          <svg
            className="w-3 h-3 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={3}
              d="M5 13l4 4L19 7"
            />
          </svg>
        )}
      </div>
    </div>
  );
}

const MemoizedUserRow = memo(UserRow);

export default function NewConversationModal({
  isOpen,
  onClose,
  onConversationCreated,
}: NewConversationModalProps) {
  const { users, isLoading, error } = useFilteredUsers();
  const { accessToken } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUserIds, setSelectedUserIds] = useState<Set<string>>(
    new Set(),
  );
  const [isCreating, setIsCreating] = useState(false);

  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return users;
    const query = searchQuery.toLowerCase();
    return users.filter(
      (user) =>
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query),
    );
  }, [users, searchQuery]);

  const toggleUser = (userId: string) => {
    setSelectedUserIds((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) {
        next.delete(userId);
      } else {
        next.add(userId);
      }
      return next;
    });
  };

  const handleCreate = async () => {
    if (selectedUserIds.size === 0 || !accessToken) return;

    setIsCreating(true);
    try {
      const participants = Array.from(selectedUserIds);
      const conversation = await createConversation({ participants });
      setSelectedUserIds(new Set());
      setSearchQuery("");
      onConversationCreated(conversation.id);
      onClose();
    } catch (err) {
      console.error("Failed to create conversation:", err);
      toast.error("Failed to create conversation");
    } finally {
      setIsCreating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-surface-container-low rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-surface-container">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="font-bold text-zinc-900">New Conversation</h2>
              <p className="text-xs text-zinc-500">Select participants</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-container transition-colors"
          >
            <X className="w-5 h-5 text-zinc-500" />
          </button>
        </div>

        {/* Search */}
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-surface-container rounded-xl py-3 pl-10 pr-4 text-sm border-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        {/* User List */}
        <div className="max-h-80 overflow-y-auto custom-scrollbar px-4 pb-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : error ? (
            <div className="text-center py-8 text-zinc-500">{error}</div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-8 text-zinc-500">
              {searchQuery ? "No users found" : "No users available"}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredUsers.map((user) => {
                const userId = user.id || user._id || "";
                return (
                  <MemoizedUserRow
                    key={userId}
                    user={user}
                    isSelected={selectedUserIds.has(userId)}
                    onToggle={() => toggleUser(userId)}
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-surface-container">
          <button
            onClick={handleCreate}
            disabled={selectedUserIds.size === 0 || isCreating}
            className="w-full bg-primary text-on-primary py-3 rounded-xl font-bold transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {isCreating
              ? "Creating..."
              : selectedUserIds.size === 0
              ? "Select a user"
              : selectedUserIds.size === 1
              ? "Start Chat"
              : `Start Group (${selectedUserIds.size})`}
          </button>
        </div>
      </div>
    </div>
  );
}
