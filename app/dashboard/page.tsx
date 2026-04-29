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
import UserProfilePanel from "@/components/dashboard/UserProfilePanel";
import MobileNav from "@/components/dashboard/MobileNav";
import { ArrowLeft, Menu } from "lucide-react";

interface DisplayMessage {
  id: string;
  sender: "user" | "other";
  text: string;
  time: string;
  image?: string;
  status?: "sent" | "delivered" | "read";
  senderName?: string;
}

type MobileView = "list" | "chat";

export default function DashboardPage() {
  const { user, isLoading } = useAuth();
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

  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [mobileView, setMobileView] = useState<MobileView>("list");

  // 🔐 Auth redirect
  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  // 📥 Fetch conversations
  const fetchConversations = useCallback(async () => {
    try {
      setIsLoadingConversations(true);
      const data = await getConversations();
      setConversations(data);
    } catch {
      toast.error("Failed to load conversations");
    } finally {
      setIsLoadingConversations(false);
    }
  }, []);

  useEffect(() => {
    if (user) fetchConversations();
  }, [user, fetchConversations]);

  // 🔍 Filter conversations
  const filteredConversations = useMemo(() => {
    return conversations.filter((c) => {
      const matchesTab = TABS.find((t) => t.key === tab)?.filter(c) ?? true;
      const matchesSearch =
        c?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c?.participants?.some((p) =>
          p?.name?.toLowerCase().includes(searchQuery.toLowerCase()),
        );

      return matchesTab && matchesSearch;
    });
  }, [conversations, searchQuery, tab]);

  // 📩 Fetch messages
  const fetchMessages = useCallback(
    async (conversationId: string) => {
      try {
        setIsLoadingMessages(true);

        const res = await fetch(
          `${
            process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"
          }/api/v1/messages/conversation/${conversationId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
            },
          },
        );

        if (!res.ok) throw new Error();

        const json = await res.json();
        const data = json.data || json;

        setMessages(
          data.map((msg: any) => ({
            id: msg.id,
            sender: msg.sender?._id === user?.id ? "user" : "other",
            senderName:
              msg.sender?.name ||
              (msg.sender?._id === user?.id ? user?.name : "Unknown"),
            text: msg.text || msg.content,
            time: new Date(msg.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            image: msg.image,
            status: msg.status,
          })),
        );
      } catch {
        toast.error("Failed to load messages");
      } finally {
        setIsLoadingMessages(false);
      }
    },
    [user?.id, user?.name],
  );

  // ⚡ Real-time message handler
  const handleNewMessage = useCallback(
    (message: any) => {
      if (message.conversationId !== selectedConversation?.id) return;

      const isOwn = message.senderId === user?.id;

      setMessages((prev) => [
        ...prev,
        {
          id: message.id,
          sender: isOwn ? "user" : "other",
          senderName: isOwn ? user?.name : message.senderName,
          text: message.text || message.content,
          time: new Date(message.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          image: message.image,
          status: message.status,
        },
      ]);
    },
    [selectedConversation?.id, user?.id, user?.name],
  );

  // 🔌 Socket connection
  useEffect(() => {
    if (!socket || !user?.id) return;

    socket.emit("authenticate", user.id);
    socket.on("newMessage", handleNewMessage);

    return () => socket.off("newMessage", handleNewMessage);
  }, [socket, user, handleNewMessage]);

  // 🟢 Select conversation
  const handleSelectConversation = useCallback(
    async (conv: Conversation) => {
      if (socket && selectedConversation) {
        socket.emit("leaveConversation", selectedConversation.id);
      }

      setSelectedConversation(conv);
      setMobileView("chat"); // Switch view immediately
      socket?.emit("joinConversation", conv.id);

      await fetchMessages(conv.id);
    },
    [socket, selectedConversation, fetchMessages],
  );

  // 📤 Send message
  const handleSendMessage = useCallback(
    (text: string) => {
      if (!text.trim() || !selectedConversation || !socket) return;

      socket.emit("sendMessage", {
        conversationId: selectedConversation.id,
        text: text.trim(),
      });
    },
    [selectedConversation, socket],
  );

  // 🔙 Mobile back to list
  const handleBackToList = useCallback(() => {
    setMobileView("list");
    socket?.emit("leaveConversation", selectedConversation?.id);
    setSelectedConversation(null);
  }, [socket, selectedConversation]);

  // ⏳ Loading state
  if (isLoading || isLoadingConversations) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <DashboardLayout>
      {/* Mobile Navigation Drawer */}
      <MobileNav
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
      />

      {/* 📱 Mobile Header */}
      <header className="lg:hidden fixed top-0 z-40 h-16 w-full px-4 flex items-center justify-between bg-white/60 backdrop-blur-xl shadow-sm border-b border-b-zinc-200">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsMobileNavOpen(true)}
            className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-zinc-100 transition-colors"
            aria-label="Open navigation menu"
          >
            <Menu className="w-6 h-6 text-zinc-700" />
          </button>
          <span className="text-xl font-black tracking-tighter text-primary">
            Kinetic
          </span>
        </div>
        <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-zinc-100 transition-colors">
          <span className="sr-only">Notifications</span>
        </button>
      </header>

      {/* 🖥️ Desktop/Sidebar Header */}
      <header className="hidden lg:flex fixed top-0 z-30 h-16 w-full px-8 items-center justify-between bg-white/60 backdrop-blur-xl shadow-sm border-b border-b-zinc-200">
        <div className="flex items-center gap-12">
          <span className="text-2xl font-black tracking-tighter text-primary">
            Kinetic
          </span>
          <nav className="flex gap-8 items-center">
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
          {/* <div className="relative">
            <input
              className="bg-zinc-100/50 border-none rounded-full py-2 pl-10 pr-4 w-64 text-sm focus:ring-2 focus:ring-primary/20 transition-all"
              placeholder="Search interactions..."
              type="text"
            />
          </div> */}
          <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-zinc-100 transition-colors duration-200">
            <span className="sr-only">Notifications</span>
          </button>
          <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-zinc-100 transition-colors duration-200">
            <span className="sr-only">Settings</span>
          </button>
        </div>
      </header>

      {/* Content Area */}
      <div className="flex h-screen">
        {/* 🖥️ Desktop Sidebar */}
        <aside className="hidden lg:flex fixed left-0 top-16 h-[calc(100vh-4rem)] w-72 bg-zinc-50 flex flex-col gap-2 p-4 border-r border-zinc-200 z-20">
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
                className={`flex items-center gap-3 p-3 ${
                  t.key === tab
                    ? "bg-primary text-white"
                    : "text-zinc-600 hover:bg-zinc-100"
                } rounded-xl transition-all duration-200 hover:translate-x-1`}
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setTab(t.key);
                }}
              >
                <t.icon className="w-5 h-5" />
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
        <main className="flex-1 flex bg-surface overflow-hidden pt-16 lg:ml-72">
          {/* 📱 Mobile View: List or Chat */}
          <div className="lg:hidden flex-1 flex flex-col">
            {/* Mobile: Conversation List */}
            {mobileView === "list" && (
              <section className="flex-1 flex flex-col h-full bg-surface-container-low">
                <div className="p-6">
                  <h1 className="text-3xl font-extrabold tracking-tighter text-on-surface mb-2">
                    {TABS.find((t) => t.key === tab)?.label}
                  </h1>
                  <div className="flex gap-2 mb-4">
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
            )}

            {/* Mobile: Chat View */}
            {mobileView === "chat" && (
              <div className="flex-1 flex flex-col h-full">
                {/* Mobile chat header with back button */}
                <div className="h-16 flex items-center px-4 bg-white/40 backdrop-blur-md border-b border-zinc-200">
                  <button
                    onClick={handleBackToList}
                    className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-zinc-100 transition-colors mr-2"
                    aria-label="Back to conversations"
                  >
                    <ArrowLeft className="w-5 h-5 text-zinc-700" />
                  </button>
                  {selectedConversation && (
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-secondary font-black">
                        {selectedConversation.name?.charAt(0).toUpperCase() ||
                          "?"}
                      </div>
                      <div>
                        <h2 className="font-bold text-zinc-900">
                          {selectedConversation.name || "Conversation"}
                        </h2>
                      </div>
                    </div>
                  )}
                </div>
                {/* Chat content */}
                <div className="flex-1 min-h-0 flex">
                  <ConversationView
                    conversation={selectedConversation}
                    messages={messages}
                    currentUserId={user?.id}
                    onSend={handleSendMessage}
                    isLoadingMessages={isLoadingMessages}
                  />
                </div>
              </div>
            )}
          </div>

          {/* 🖥️ Desktop: Split view */}
          <div className="hidden lg:flex flex-1">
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

            <ConversationView
              conversation={selectedConversation}
              messages={messages}
              currentUserId={user?.id}
              onSend={handleSendMessage}
              isLoadingMessages={isLoadingMessages}
            />
          </div>
        </main>

        <UserProfilePanel />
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
