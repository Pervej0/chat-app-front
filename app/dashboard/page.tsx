"use client";

import { useMemo, useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useSocket } from "@/contexts/SocketContext";
import { toast } from "sonner";
import { getConversations, type Conversation } from "@/lib/api/conversations";
import ConversationList from "@/components/dashboard/ConversationList";
import ConversationView from "@/components/dashboard/ConversationView";
import { TABS } from "@/lib/dashboard/constants";
import DashboardLayout from "./layout";
import NewConversationModal from "@/components/dashboard/NewConversationModal";

interface DisplayMessage {
  id: string;
  sender: "user" | "other";
  text: string;
  time: string;
  image?: string;
  status?: "sent" | "delivered" | "read";
  senderName?: string;
}

export default function DashboardPage() {
  const { user, logout, isLoading } = useAuth();
  const router = useRouter();
  const { socket } = useSocket();
  const [searchQuery, setSearchQuery] = useState("");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [selectedConversation, setSelectedConversation] =
    useState<Conversation | null>(null);
  const [isLoadingConversations, setIsLoadingConversations] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isNewConversationModalOpen, setIsNewConversationModalOpen] =
    useState(false);
  const [tab, setTab] = useState("all");

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  const fetchConversations = useCallback(async () => {
    try {
      setIsLoadingConversations(true);
      const data = await getConversations();
      setConversations(data);
    } catch (error) {
      console.error("Failed to fetch conversations:", error);
      toast.error("Failed to load conversations");
    } finally {
      setIsLoadingConversations(false);
    }
  }, []);

  const filteredConversations = useMemo(() => {
    return conversations.filter((c) => {
      const matchesTab = TABS.find((t) => t.key === tab)?.filter(c) ?? true;
      const matchesSearch =
        (c?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c?.participants?.some((p) =>
            p?.name?.toLowerCase().includes(searchQuery.toLowerCase()),
          )) ??
        false;
      return matchesTab && matchesSearch;
    });
  }, [conversations, searchQuery, tab]);

  useEffect(() => {
    if (user) {
      fetchConversations();
    }
  }, [user, fetchConversations]);

  const fetchMessages = useCallback(
    async (conversationId: string) => {
      try {
        setIsLoadingMessages(true);
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/v1/messages/conversation/${conversationId}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
            },
          },
        );

        if (!response.ok) throw new Error("Failed to fetch messages");

        const json = await response.json();
        const data = json.data || json;

        setMessages(
          data.map((msg: any) => ({
            id: msg.id,
            sender: msg.sender?._id === user?.id ? "user" : "other",
            senderName:
              msg.sender?.name ||
              (msg.sender?._id === user?.id ? user?.name : "Unknown"),
            text: msg.text || msg.content || "",
            time: new Date(msg.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            image: msg.image,
            status: msg.status,
          })),
        );
      } catch (error) {
        console.error("Failed to fetch messages:", error);
        toast.error("Failed to load messages");
      } finally {
        setIsLoadingMessages(false);
      }
    },
    [user?.id, user?.name],
  );

  const handleNewMessage = useCallback(
    (message: any) => {
      if (message.conversationId === selectedConversation?.id) {
        setMessages((prev) => [
          ...prev,
          {
            id: message.id,
            sender: message.senderId === user?.id ? "user" : "other",
            senderName:
              message.senderId === user?.id ? user?.name : message.senderName,
            text: message.text || message.content,
            time: new Date(message.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            image: message.image,
            status: message.status,
          },
        ]);
      }
    },
    [selectedConversation?.id, user?.id, user?.name],
  );

  useEffect(() => {
    if (socket && user?.id) {
      socket.emit("authenticate", user.id);
      socket.on("newMessage", handleNewMessage);
      return () => {
        socket.off("newMessage", handleNewMessage);
      };
    }
  }, [socket, user, handleNewMessage]);

  const handleSelectConversation = useCallback(
    async (conversation: Conversation) => {
      if (socket && selectedConversation) {
        socket.emit("leaveConversation", selectedConversation.id);
      }
      setSelectedConversation(conversation);
      if (socket) {
        socket.emit("joinConversation", conversation.id);
      }
      await fetchMessages(conversation.id);
    },
    [socket, selectedConversation, fetchMessages],
  );

  const handleSendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || !selectedConversation || !socket) return;
      try {
        socket.emit("sendMessage", {
          conversationId: selectedConversation.id,
          text: text.trim(),
        });
      } catch (error) {
        console.error("Failed to send message:", error);
        toast.error("Failed to send message");
      }
    },
    [selectedConversation, socket],
  );

  const handleLogout = useCallback(() => {
    logout();
    toast.success("Logged out successfully");
  }, [logout]);

  const handleNotification = useCallback(() => {
    toast.success("Notifications opened");
  }, []);

  if (isLoading || isLoadingConversations) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <DashboardLayout>
      {/* Top Navigation Bar */}
      {/* <header className="fixed top-0 w-full z-50 h-16 px-8 flex justify-between items-center bg-white/60 backdrop-blur-xl shadow-sm">
        <div className="flex items-center gap-12">
          <span className="text-2xl font-black tracking-tighter text-primary">
            Kinetic
          </span>
          <nav className="hidden md:flex gap-8 items-center">
            <a
              className="text-zinc-500 font-medium hover:text-primary transition-colors duration-200"
              href="/dashboard"
            >
              Dashboard
            </a>
            <a
              className="text-primary font-bold border-b-2 border-primary pb-1"
              href="/groups"
            >
              Groups
            </a>
            <a
              className="text-zinc-500 font-medium hover:text-primary transition-colors duration-200"
              href="/dashboard"
            >
              Contacts
            </a>
            <a
              className="text-zinc-500 font-medium hover:text-primary transition-colors duration-200"
              href="/dashboard"
            >
              Archive
            </a>
          </nav>
        </div>
        <div className="flex items-center gap-6">
          <div className="relative hidden lg:block">
            <input
              className="bg-zinc-100/50 border-none rounded-full py-2 pl-10 pr-4 w-64 text-sm focus:ring-2 focus:ring-primary/20 transition-all"
              placeholder="Search interactions..."
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-4">
            <button
              onClick={handleNotification}
              className="w-10 h-10 flex items-center justify-center hover:bg-zinc-100 transition-colors duration-200 rounded-full"
            >
              <span className="sr-only">Notifications</span>
            </button>
            <button className="w-10 h-10 flex items-center justify-center hover:bg-zinc-100 transition-colors duration-200 rounded-full">
              <span className="sr-only">Settings</span>
            </button>
          </div>
          {user?.avatar ? (
            <img
              alt={user.name}
              className="w-10 h-10 rounded-full object-cover ring-2 ring-primary/10"
              src={user.avatar}
              width={40}
              height={40}
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-secondary-container ring-2 ring-primary/10 flex items-center justify-center text-secondary font-black">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>
          )}
        </div>
      </header> */}

      <div className="flex h-screen pt-16">
        {/* Side Navigation Bar */}
        <aside className="fixed left-0 top-0 pt-16 h-screen w-72 bg-zinc-50 flex flex-col gap-2 p-4 border-r border-zinc-200">
          <div className="px-2 py-6 flex flex-col gap-4">
            <div className="flex items-center gap-3 px-2">
              <div className="w-10 h-10 rounded-lg bg-secondary-container flex items-center justify-center text-secondary font-black text-lg">
                WK
              </div>
              <div>
                <h3 className="text-zinc-900 font-bold text-lg leading-tight">
                  Workspace
                </h3>
                <p className="text-zinc-500 font-normal text-xs uppercase tracking-widest">
                  Direct Messages
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsNewConversationModalOpen(true)}
              className="w-full bg-primary text-on-primary py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-bold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
            >
              <span className="text-sm">+</span>
              New Message
            </button>
          </div>
          <nav className="flex-1 space-y-1">
            {TABS.map((t) => (
              <a
                key={t.key}
                className={`flex items-center gap-3 p-3 ${t.key === tab ? "bg-primary text-white" : "text-zinc-600 hover:bg-zinc-100"} rounded-xl transition-all duration-200 hover:translate-x-1`}
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setTab(t.key);
                }}
              >
                {<t.icon className="w-5 h-5" />}
                {/* {t.icon} */}
                <span>{t.label}</span>
              </a>
            ))}
          </nav>
          <div className="mt-auto space-y-1 border-t border-zinc-200 pt-4 pb-6">
            <a
              className="flex items-center gap-3 p-3 text-zinc-600 hover:bg-zinc-100 rounded-xl transition-all duration-200 hover:translate-x-1"
              href="/dashboard"
            >
              <span className="text-zinc-600">❓</span>
              <span>Help</span>
            </a>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="ml-72 flex-1 flex bg-surface overflow-hidden">
          {/* Chat List Sidebar */}
          <section className="w-[400px] bg-surface-container-low flex flex-col border-r border-transparent h-full">
            <div className="p-8">
              <h1 className="text-4xl font-extrabold tracking-tighter text-on-surface mb-2">
                {TABS.find((t) => t.key === tab)?.label}
              </h1>
              <div className="flex gap-2 mb-6">
                <span className="bg-primary px-3 py-1 rounded-full text-[10px] font-black uppercase text-on-primary tracking-widest">
                  {filteredConversations.length} Active
                </span>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar px-4 pb-8">
              <ConversationList
                conversations={filteredConversations}
                selectedId={selectedConversation?.id}
                currentUserId={user?.id}
                onSelect={handleSelectConversation}
              />
            </div>
          </section>

          {/* Chat Detail */}
          <ConversationView
            conversation={selectedConversation}
            messages={messages}
            currentUserId={user?.id}
            onSend={handleSendMessage}
            isLoadingMessages={isLoadingMessages}
          />
        </main>
      </div>

      {/* New Conversation Modal */}
      <NewConversationModal
        isOpen={isNewConversationModalOpen}
        onClose={() => setIsNewConversationModalOpen(false)}
        onConversationCreated={(conversationId) => {
          fetchConversations();
          const newConv = conversations.find((c) => c.id === conversationId);
          if (newConv) {
            handleSelectConversation(newConv);
          }
        }}
      />
    </DashboardLayout>
  );
}
