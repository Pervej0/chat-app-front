"use client";

import Image from "next/image";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import {
  Search,
  Bell,
  Settings,
  PlusCircle,
  MessageCircle,
  MessageSquare,
  Users,
  Radio,
  Star,
  HelpCircle,
  LogOut,
  User,
  BellOff,
  Ban,
  FileText,
} from "lucide-react";
import { getConversations, type Conversation } from "@/lib/api/conversations";
import { getMessages, markAsRead } from "@/lib/api/messages";
import { useSocket } from "@/contexts/SocketContext";
import ConversationList from "@/components/ConversationList";
import ConversationView from "@/components/ConversationView";
import NewConversationModal from "@/components/NewConversationModal";

interface DisplayMessage {
  id: string;
  sender: "user" | "other";
  senderName?: string;
  text: string;
  time: string;
  image?: string;
  status?: "sent" | "delivered" | "read";
}

export interface ApiMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  text: string;
  content: string;
  image?: string;
  createdAt: Date | string;
  status: "sent" | "delivered" | "read";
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

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  const fetchConversations = useCallback(async () => {
    try {
      setIsLoadingConversations(true);
      const data = await getConversations();
      console.log("Conversations data:", data);
      if (data.length > 0) {
        console.log("First conversation:", data[0]);
      }
      setConversations(data);
    } catch (error) {
      console.error("Failed to fetch conversations:", error);
      toast.error("Failed to load conversations");
    } finally {
      setIsLoadingConversations(false);
    }
  }, []);

  const fetchMessages = useCallback(
    async (conversationId: string) => {
      try {
        setIsLoadingMessages(true);
        const data = await getMessages(conversationId);
        setMessages(
          data.map((msg) => {
            // Backend returns sender as populated object { _id, name, email } not senderId
            const senderId =
              (msg as unknown as { sender?: { _id: string } }).sender?._id ||
              msg.senderId;
            return {
              id: msg.id,
              sender: senderId === user?.id ? "user" : "other",
              senderName:
                (msg as unknown as { sender?: { name?: string } }).sender?.name ||
                "",
              text:
                msg.text ||
                (msg as unknown as { content?: string }).content ||
                "",
              time: new Date(msg.createdAt).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
              image: msg.image,
              status: msg.status,
            };
          }),
        );
        await markAsRead(conversationId);
      } catch (error) {
        console.error("Failed to fetch messages:", error);
        toast.error("Failed to load messages");
      } finally {
        setIsLoadingMessages(false);
      }
    },
    [user?.id],
  );

  useEffect(() => {
    if (user) {
      fetchConversations();
    }
  }, [user, fetchConversations]);

  // Memoized new message handler - prevents recreation on each render
  const handleNewMessage = useCallback(
    (message: ApiMessage) => {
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

  // Authenticate socket when connected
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
      // Leave previous conversation room
      if (socket && selectedConversation) {
        socket.emit("leaveConversation", selectedConversation.id);
      }

      console.log("Selected conversation:", conversation);
      console.log("Conversation ID:", conversation.id);
      setSelectedConversation(conversation);

      // Join new conversation room
      if (socket) {
        socket.emit("joinConversation", conversation.id);
      }

      await fetchMessages(conversation.id);
    },
    [socket, selectedConversation, fetchMessages],
  );

  const handleConversationCreated = useCallback(
    async (conversationId: string) => {
      // Refresh conversations list
      await fetchConversations();
      // Find and select the new conversation
      const newConv = conversations.find((c) => c.id === conversationId);
      if (newConv) {
        await handleSelectConversation(newConv);
      }
    },
    [fetchConversations, handleSelectConversation, conversations],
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
    <div className="min-h-screen bg-background text-on-background overflow-hidden">
      {/* Top Navigation Bar */}
      <header className="fixed top-0 w-full z-50 h-16 px-8 flex justify-between items-center bg-white/60 backdrop-blur-xl shadow-sm">
        <div className="flex items-center gap-12">
          <span className="text-2xl font-black tracking-tighter text-primary">
            Kinetic
          </span>
          <nav className="hidden md:flex gap-8 items-center">
            <a
              className="text-zinc-500 font-medium hover:text-primary transition-colors duration-200"
              href="#"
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
              href="#"
            >
              Contacts
            </a>
            <a
              className="text-zinc-500 font-medium hover:text-primary transition-colors duration-200"
              href="#"
            >
              Archive
            </a>
          </nav>
        </div>
        <div className="flex items-center gap-6">
          <div className="relative hidden lg:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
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
              <Bell className="w-5 h-5 text-zinc-600" />
            </button>
            <button className="w-10 h-10 flex items-center justify-center hover:bg-zinc-100 transition-colors duration-200 rounded-full">
              <Settings className="w-5 h-5 text-zinc-600" />
            </button>
          </div>
          {user?.avatar ? (
            <Image
              alt={user.name}
              className="w-10 h-10 rounded-full object-cover ring-2 ring-primary/10"
              src={user.avatar}
              width={40}
              height={40}
            />
          ) : (
            <Image
              alt={user.name}
              className="w-10 h-10 rounded-full object-cover ring-2 ring-primary/10"
              src="https://i.ibb.co.com/SJQMSqC/profile.png"
              width={30}
              height={30}
            />
          )}
        </div>
      </header>

      <div className="flex h-screen pt-16">
        {/* Side Navigation Bar */}
        <aside className="fixed left-0 top-0 pt-16 h-screen w-72 bg-zinc-50 flex flex-col gap-2 p-4 border-r border-transparent">
          <div className="px-2 py-6 flex flex-col gap-4">
            <div className="flex items-center gap-3 px-2">
              <Image
                alt="Kinetic Workspace"
                className="w-10 h-10 rounded-lg object-cover"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuABpqlrlp38Z5FPQclBD36g_YkSLrfPMGJFhHnqw-w4doQgoq5tcWY1OSvYp1waIRs3HJ4nbdtMm3KK_7id-2GjCAyfRvV9cZoThsDJoZRAxFnRhMeIjTWCMyMAFp4ThGhWamsj-gwOJJKwlc0RE5ACCmc1Vo_SJDC99QO9D-h2AR0tfIzmPGtsGnKMk5I-WmzNidVH3ZerMTNLPAcSnRCIkWDvvjBPNKhCvV4SenISs_yOCuzSrdO9OTfD4rMOSvuS63AX7ArIzGWw"
                width={40}
                height={40}
              />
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
              <PlusCircle className="w-5 h-5" />
              New Message
            </button>
          </div>
          <nav className="flex-1 space-y-1">
            <a
              className="flex items-center gap-3 p-3 bg-zinc-200 text-primary rounded-xl transition-all duration-200 hover:translate-x-1"
              href="#"
            >
              <MessageCircle className="w-5 h-5" />
              <span>All Chats</span>
            </a>
            <a
              className="flex items-center gap-3 p-3 text-zinc-600 hover:bg-zinc-100 rounded-xl transition-all duration-200 hover:translate-x-1"
              href="#"
            >
              <MessageSquare className="w-5 h-5" />
              <span>Unread</span>
            </a>
            <a
              className="flex items-center gap-3 p-3 text-zinc-600 hover:bg-zinc-100 rounded-xl transition-all duration-200 hover:translate-x-1"
              href="#"
            >
              <Users className="w-5 h-5" />
              <span>Groups</span>
            </a>
            <a
              className="flex items-center gap-3 p-3 text-zinc-600 hover:bg-zinc-100 rounded-xl transition-all duration-200 hover:translate-x-1"
              href="#"
            >
              <Radio className="w-5 h-5" />
              <span>Channels</span>
            </a>
            <a
              className="flex items-center gap-3 p-3 text-zinc-600 hover:bg-zinc-100 rounded-xl transition-all duration-200 hover:translate-x-1"
              href="#"
            >
              <Star className="w-5 h-5" />
              <span>Starred</span>
            </a>
          </nav>
          <div className="mt-auto space-y-1 border-t border-zinc-200 pt-4 pb-6">
            <a
              className="flex items-center gap-3 p-3 text-zinc-600 hover:bg-zinc-100 rounded-xl transition-all duration-200 hover:translate-x-1"
              href="#"
            >
              <HelpCircle className="w-5 h-5" />
              <span>Help</span>
            </a>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 p-3 text-zinc-600 hover:bg-zinc-100 rounded-xl transition-all duration-200 hover:translate-x-1 w-full"
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="ml-72 flex-1 flex bg-surface overflow-hidden">
          {/* Chat List Sidebar */}
          <section className="w-[400px] bg-surface-container-low flex flex-col border-r border-transparent h-full">
            <div className="p-8">
              <h1 className="text-4xl font-extrabold tracking-tighter text-on-surface mb-2">
                Conversations
              </h1>
              <div className="flex gap-2 mb-6">
                <span className="bg-primary px-3 py-1 rounded-full text-[10px] font-black uppercase text-on-primary tracking-widest">
                  Active
                </span>
                <span className="bg-secondary-container px-3 py-1 rounded-full text-[10px] font-black uppercase text-on-secondary-container tracking-widest">
                  3 New
                </span>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar px-4 pb-8">
              <ConversationList
                conversations={conversations}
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

          {/* Profile Panel */}
          <section className="w-[320px] bg-white hidden xl:flex flex-col border-l border-zinc-100">
            <div className="p-8 flex flex-col items-center text-center">
              <div className="relative mb-6">
                {user?.avatar ? (
                  <Image
                    alt={user.name}
                    className="w-32 h-32 rounded-full object-cover ring-8 ring-zinc-50"
                    src={user.avatar}
                    width={128}
                    height={128}
                  />
                ) : (
                  <div className="w-32 h-32 rounded-full bg-secondary-container ring-8 ring-zinc-50 flex items-center justify-center text-secondary font-black text-4xl">
                    {user?.name?.charAt(0).toUpperCase() || "U"}
                  </div>
                )}
                <div className="absolute bottom-1 right-3 w-6 h-6 bg-green-500 border-4 border-white rounded-full" />
              </div>
              <h3 className="text-xl font-bold text-zinc-900">{user?.name}</h3>
              <p className="text-zinc-500 text-sm mb-6">{user?.email}</p>
              {user?.bio && (
                <p className="text-zinc-500 text-sm mb-6">{user.bio}</p>
              )}
              <div className="flex gap-4 mb-10">
                <button className="bg-zinc-100 p-3 rounded-xl hover:bg-primary/10 hover:text-primary transition-all">
                  <User className="w-5 h-5" />
                </button>
                <button className="bg-zinc-100 p-3 rounded-xl hover:bg-primary/10 hover:text-primary transition-all">
                  <BellOff className="w-5 h-5" />
                </button>
                <button className="bg-zinc-100 p-3 rounded-xl hover:bg-primary/10 hover:text-primary transition-all">
                  <Ban className="w-5 h-5" />
                </button>
              </div>
              <div className="w-full space-y-6 text-left">
                <div>
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-3">
                    Account Info
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-zinc-50 rounded-xl">
                      <User className="w-4 h-4 text-primary" />
                      <span className="text-xs font-semibold truncate">
                        {user?.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-zinc-50 rounded-xl">
                      <FileText className="w-4 h-4 text-primary" />
                      <span className="text-xs font-semibold truncate">
                        {user?.email}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>

      {/* New Conversation Modal */}
      <NewConversationModal
        isOpen={isNewConversationModalOpen}
        onClose={() => setIsNewConversationModalOpen(false)}
        onConversationCreated={handleConversationCreated}
      />
    </div>
  );
}
