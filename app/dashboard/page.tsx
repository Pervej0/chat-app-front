"use client";

import Image from "next/image";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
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
  Phone,
  Video,
  MoreVertical,
  Smile,
  Send,
  Paperclip,
  User,
  BellOff,
  Ban,
  Link2,
  FileText,
  Circle,
} from "lucide-react";

interface Conversation {
  id: string;
  name: string;
  avatar?: string;
  initials?: string;
  lastMessage: string;
  time: string;
  unread?: boolean;
  isOnline?: boolean;
  isGroup?: boolean;
  attachment?: string;
}

interface Message {
  id: string;
  sender: "user" | "other";
  text: string;
  time: string;
  image?: string;
  status?: "sent" | "read";
}

const mockConversations: Conversation[] = [
  {
    id: "1",
    name: "Sarah Jenkins",
    avatar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCBtnHy8GQdIT6zVQdJsS5WqQuPJ89FhEeUzbiEveJno23DLRKvv50Pafp4wAGA9Pyg8DV_jP-sjlhy_nQRG6xWOvDlquZ9oKn5WF4XzOIM7RLxhgjlbrgOVtBUrs6eF4eh6cNhM7XY8kmlFXhBt_8V8iSJCTaqiJQ0IyRIHaerlCrflg3No214zaedV433lh31h1fpgeOCAaNleFljomHoE_1Q-JDnORX_A7Rc13xJPDQFX8sI1yqHFXXgHbwezt_Ca3temWvZB14u",
    lastMessage:
      "The final editorial layout is ready for review. Let me know what you think!",
    time: "12:45 PM",
    isOnline: true,
    unread: true,
  },
  {
    id: "2",
    name: "David Chen",
    avatar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCNfbYGBR21PtC45LMJ7E3_hiBA_bUn3ach-sq-0N98cMaG50ApNSDNfe7r6YHLcJf1MSMdslUIVlNiqMnS3bCMW3eH0PmrqCd_Bod3DNMiXXxzN6unZMzFUKl3WNfGAJ0nGITdkv0yvi5uXOJcnPV-ccmRKi_hW7dadx33q4lepLmF8xf_r1kdCeJy78lhVOejAtakwerHF-lsMk-3Rwnatx52wJak1AjMH2h6y81BcT98juEiff2nyftgm7DS_n8b49ljMj0LeDQs",
    lastMessage:
      "Did you see the new streetwear campaign from last night?",
    time: "9:30 AM",
  },
  {
    id: "3",
    name: "Marketing Lab",
    initials: "MK",
    lastMessage: "4 new assets uploaded",
    time: "Yesterday",
    isGroup: true,
    attachment: "4 new assets uploaded",
  },
  {
    id: "4",
    name: "Elena Rossi",
    avatar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuB2EwKMpi-2pulh-pM_biys1CCiawZGp49pe-H3FIWsZaUWn1RYMVYGLUJIaVEIEXK-REzECqMKrQsJfx0Dc812ZSEV8JIyLbFjr3aFot-TstwcDrHDQEwNEAtzz5WuCulC1VvlV6pGYH8jP7Kg40FNkDosQx09S37TF_eebmZaznEy69FXw7WSwO4RGhqygwOUzsCrTVOrEpFinW4TsB_1T_euHGA8vJKKJQJWzWmw-XcpFIa3mz_2MYq8BhZcIVY7x7P1hEkrFRjD",
    lastMessage: "The texture of the interface feels perfect now.",
    time: "Oct 24",
  },
];

const mockMessages: Message[] = [
  {
    id: "1",
    sender: "other",
    text: "I've sent over the initial concepts for the Kinetic rebranding. We're leaning heavily into that Electric editorial vibe we discussed.",
    time: "12:40 PM",
  },
  {
    id: "2",
    sender: "user",
    text: "Perfect. Just saw them. The tonal layering between the surfaces is exactly what the brand needed.",
    time: "12:42 PM",
    status: "read",
  },
  {
    id: "3",
    sender: "other",
    text: "Check out this color palette expansion for the secondary interactions.",
    time: "12:45 PM",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBcItNbtmWK4EEgv4MAg94iXtgS4eUUjxD-fUdGRxQAKz-48GjMO06GOoucv4uDUHRDBlMZ03k5A14diT1eWoldfyEAwj8Dn7WZDK53PS7ctI-ttz7HnJjVjpi8KAV1FoThU5W5u4p91SzU0R83y41_DZ0Ivu-iOWO7XNpwjCa2MZ1xPTM-Ez3xggyqA1xBteWcXk1fwUyxroqNiptyBrIhUJoUO60ywF9VlUTtKs-1e05S5e1x4GsFeE9qNzwZ8dUlFh85gJV1C_cn",
  },
];

export default function DashboardPage() {
  const { user, logout, isLoading } = useAuth();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [messageInput, setMessageInput] = useState("");

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  const handleSendMessage = () => {
    if (messageInput.trim()) {
      toast.success("Message sent successfully");
      setMessageInput("");
    }
  };

  const handleLogout = () => {
    toast.success("Logged out successfully");
    logout();
  };

  const handleNotification = () => {
    toast.success("Notifications opened");
  };

  if (isLoading) {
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
              href="#"
            >
              Messages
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
          <Image
            alt="User profile"
            className="w-10 h-10 rounded-full object-cover ring-2 ring-primary/10"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAjvp0o0DXKVIx8JTHoxwnCmtKViHCh5X9HldqQ99-qtCVWwIHVLUhzE0tH6Zg_tQjF0Mz8Loy7sHFpGmkq51-7A7u2sg2BWqWSZJgBzwYSSmRZ3Ipdr0p2ghrgkm4SjmWboMovQdI95w29eJ2qtf1VBL92mqYafn59M5b6NTQTRUQpgT2V252DOPNFM4c_ItNhq9ebFhK3KzpgxvqhyjWIQ-TyY9ZPKHAHQ-eTHLK7ux_TXqlp1-cVqVj8D1l2E2ugrnZMxIDGc_JN"
            width={40}
            height={40}
          />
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
            <button className="w-full bg-primary text-on-primary py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-bold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]">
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
              <div className="space-y-4">
                {mockConversations.map((conv) => (
                  <div
                    key={conv.id}
                    className={`p-5 rounded-xl transition-all duration-200 cursor-pointer group ${
                      conv.unread
                        ? "bg-surface-container-lowest editorial-shadow relative overflow-hidden"
                        : "hover:bg-surface-container"
                    }`}
                  >
                    {conv.unread && (
                      <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
                    )}
                    <div className="flex gap-4">
                      <div className="relative">
                        {conv.avatar ? (
                          <Image
                            alt={conv.name}
                            className={`w-14 h-14 rounded-full object-cover grayscale group-hover:grayscale-0 transition-all ${
                              conv.unread ? "grayscale-0" : ""
                            }`}
                            src={conv.avatar}
                            width={56}
                            height={56}
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-full bg-secondary-container flex items-center justify-center text-secondary font-black text-xl">
                            {conv.initials}
                          </div>
                        )}
                        {conv.isOnline && (
                          <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-4 border-surface-container-low rounded-full" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-1">
                          <h4 className="font-bold text-zinc-900">{conv.name}</h4>
                          <span className="text-xs text-zinc-400">{conv.time}</span>
                        </div>
                        <p
                          className={`text-sm line-clamp-1 ${
                            conv.attachment
                              ? "text-primary font-bold"
                              : "text-zinc-500"
                          }`}
                        >
                          {conv.attachment && (
                            <Paperclip className="w-3 h-3 inline align-middle mr-1" />
                          )}{" "}
                          {conv.lastMessage}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Chat Detail */}
          <section className="flex-1 flex flex-col relative">
            {/* Chat Header */}
            <div className="h-20 flex items-center justify-between px-10 bg-white/40 backdrop-blur-md">
              <div className="flex items-center gap-4">
                <Image
                  alt="Sarah"
                  className="w-10 h-10 rounded-full object-cover"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCBtnHy8GQdIT6zVQdJsS5WqQuPJ89FhEeUzbiEveJno23DLRKvv50Pafp4wAGA9Pyg8DV_jP-sjlhy_nQRG6xWOvDlquZ9oKn5WF4XzOIM7RLxhgjlbrgOVtBUrs6eF4eh6cNhM7XY8kmlFXhBt_8V8iSJCTaqiJQ0IyRIHaerlCrflg3No214zaedV433lh31h1fpgeOCAaNleFljomHoE_1Q-JDnORX_A7Rc13xJPDQFX8sI1yqHFXXgHbwezt_Ca3temWvZB14u"
                  width={40}
                  height={40}
                />
                <div>
                  <h2 className="font-bold text-zinc-900">Sarah Jenkins</h2>
                  <p className="text-xs text-zinc-500 flex items-center gap-1">
                    <Circle className="w-1.5 h-1.5 fill-green-500 text-green-500" />
                    Online now
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-zinc-100 transition-colors">
                  <Phone className="w-5 h-5 text-zinc-600" />
                </button>
                <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-zinc-100 transition-colors">
                  <Video className="w-5 h-5 text-zinc-600" />
                </button>
                <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-zinc-100 transition-colors">
                  <MoreVertical className="w-5 h-5 text-zinc-600" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-10 space-y-8">
              {mockMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-4 max-w-[80%] ${
                    msg.sender === "user" ? "ml-auto justify-end" : ""
                  }`}
                >
                  {msg.sender === "other" && (
                    <Image
                      alt="Sarah"
                      className="w-8 h-8 rounded-full object-cover self-end"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuCBtnHy8GQdIT6zVQdJsS5WqQuPJ89FhEeUzbiEveJno23DLRKvv50Pafp4wAGA9Pyg8DV_jP-sjlhy_nQRG6xWOvDlquZ9oKn5WF4XzOIM7RLxhgjlbrgOVtBUrs6eF4eh6cNhM7XY8kmlFXhBt_8V8iSJCTaqiJQ0IyRIHaerlCrflg3No214zaedV433lh31h1fpgeOCAaNleFljomHoE_1Q-JDnORX_A7Rc13xJPDQFX8sI1yqHFXXgHbwezt_Ca3temWvZB14u"
                      width={32}
                      height={32}
                    />
                  )}
                  <div
                    className={`p-6 rounded-xl editorial-shadow ${
                      msg.sender === "user"
                        ? "bg-primary rounded-br-sm"
                        : "bg-surface-container-high rounded-bl-sm"
                    }`}
                  >
                    <p
                      className={`leading-relaxed ${
                        msg.sender === "user" ? "text-on-primary" : "text-zinc-800"
                      }`}
                    >
                      {msg.text}
                    </p>
                    {msg.image && (
                      <Image
                        alt="Palette"
                        className="w-full rounded-lg mt-4"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuBcItNbtmWK4EEgv4MAg94iXtgS4eUUjxD-fUdGRxQAKz-48GjMO06GOoucv4uDUHRDBlMZ03k5A14diT1eWoldfyEAwj8Dn7WZDK53PS7ctI-ttz7HnJjVjpi8KAV1FoThU5W5u4p91SzU0R83y41_DZ0Ivu-iOWO7XNpwjCa2MZ1xPTM-Ez3xggyqA1xBteWcXk1fwUyxroqNiptyBrIhUJoUO60ywF9VlUTtKs-1e05S5e1x4GsFeE9qNzwZ8dUlFh85gJV1C_cn"
                        width={400}
                        height={200}
                      />
                    )}
                    <span
                      className={`text-[10px] mt-2 block ${
                        msg.sender === "user"
                          ? "text-on-primary/60 text-right"
                          : "text-zinc-400"
                      }`}
                    >
                      {msg.time}
                      {msg.status && msg.sender === "user" && ` · Read`}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Input */}
            <div className="p-8">
              <div className="bg-surface-container-lowest p-2 rounded-full editorial-shadow flex items-center gap-2 group focus-within:ring-2 focus-within:ring-primary/20 transition-all">
                <button className="w-12 h-12 flex items-center justify-center rounded-full hover:bg-zinc-50 text-zinc-400 transition-colors">
                  <Paperclip className="w-5 h-5" />
                </button>
                <input
                  className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-2 px-4"
                  placeholder="Type a message..."
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                />
                <div className="flex gap-2">
                  <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-zinc-50 text-zinc-400 transition-colors">
                    <Smile className="w-5 h-5" />
                  </button>
                  <button
                    onClick={handleSendMessage}
                    className="w-12 h-12 bg-primary text-on-primary rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Profile Panel */}
          <section className="w-[320px] bg-white hidden xl:flex flex-col border-l border-zinc-100">
            <div className="p-8 flex flex-col items-center text-center">
              <div className="relative mb-6">
                <Image
                  alt="Sarah Large"
                  className="w-32 h-32 rounded-full object-cover ring-8 ring-zinc-50"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDOq1VIFLQPGW5a4sjfcTsl6GEg6MYNac_gXBMDgo31LXJ1tlejgpsbJIYQxAfvChLmAS0sHNh9bAtPzkf1PWEXdLxLdlWbhtEbO5l8cKXRIvSNMqd7Aqpm_t5AdGnTNziyOeJ9xL4ZpDPo11pf0Ed25DRDQ5yKE0_M4jAKvJ3ml8Y7ruIvGEHCVgHtpvxoj4GwPLpZOUG_FU5xjwmyRcob__fOEYWYAqEkmSwWbaZ9wiutV2PLAtMJ5H8v-ALYx5os1WOc_3dYINH0"
                  width={128}
                  height={128}
                />
                <div className="absolute bottom-1 right-3 w-6 h-6 bg-green-500 border-4 border-white rounded-full" />
              </div>
              <h3 className="text-xl font-bold text-zinc-900">Sarah Jenkins</h3>
              <p className="text-zinc-500 text-sm mb-6">Senior Brand Designer</p>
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
                    Recent Shared Media
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    <Image
                      className="aspect-square rounded-lg object-cover"
                      alt="Vibrant abstract"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuB6eEQVf2DvVO_yDn1XOo5H5iiLBpGkZlxb7GE7gOoMEcUe118fHwsyKLw-N6JHciZK-o5cz5nbK5poCsH2p0zfZVlzq8yLXgU9uBqq3RB70h7ZCd9J6uy71Bkix26b2CEJwvndYooN3Q3IflZHPCxMSUQ0hg-jdzxfvWIzzJHPz4zRA7KfMqptD0fQQD22kp9mWpOFhjd_LzBLhC-BwCkBn5FPEgo5UDN9mnwrmgm4rUcK25l6aXfTQl0ccWdh-rBFQ2kKoBtCUshN"
                      width={100}
                      height={100}
                    />
                    <Image
                      className="aspect-square rounded-lg object-cover"
                      alt="Abstract architectural"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuAMzBzjpcmc3_2ywX7h7m0J72QHVQU4NUlyddL6AiZU6JHIuzbx6-A-x_lD169V3ClrfOrGB8IJvGZZR2Ae9RMb6bZuoQbK8QvObkRxlXidhsrUo-CIJpTdB2xkaMOPugfq3UiFRIEJssas2KAbP6uCofZLfhp_NM4oA_Xo92byf9Si8Dkc1ter2moLQxY8GHSl9dGL5b4jfiKOTphfgD5wvB6SNGc5FaR0SXg91JvEXMrCSDe1QNRh3j0dgLorrLcKk4VVTJMRGN7O"
                      width={100}
                      height={100}
                    />
                  </div>
                </div>
                <div>
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-3">
                    Links
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-zinc-50 rounded-xl">
                      <Link2 className="w-4 h-4 text-primary" />
                      <span className="text-xs font-semibold truncate">
                        kinetic-brand-v2.figma
                      </span>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-zinc-50 rounded-xl">
                      <FileText className="w-4 h-4 text-primary" />
                      <span className="text-xs font-semibold truncate">
                        marketing-brief-q4.pdf
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
