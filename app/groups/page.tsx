"use client";

import { useEffect, useState } from "react";
import { getConversations, type Conversation } from "@/lib/api/conversations";
import ConversationList from "@/components/dashboard/ConversationList";
import DashboardLayout from "./layout";
import { useTab } from "@/contexts/TabContext";

export default function GroupsPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const { setTab } = useTab();

  useEffect(() => {
    setTab("groups");
    const fetch = async () => {
      const data = await getConversations();
      setConversations(data.filter((c: any) => c.isGroup));
    };
    fetch();
  }, [setTab]);

  return (
    <DashboardLayout>
      <section className="w-[400px] bg-surface-container-low flex flex-col border-r border-transparent h-full">
        <div className="p-8">
          <h1 className="text-4xl font-extrabold tracking-tighter text-on-surface mb-2">
            Groups
          </h1>
          <div className="flex gap-2 mb-6">
            <span className="bg-primary px-3 py-1 rounded-full text-[10px] font-black uppercase text-on-primary tracking-widest">
              {conversations.length} Active
            </span>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar px-4 pb-8">
          <ConversationList
            conversations={conversations}
            selectedId={undefined}
            currentUserId={undefined}
            onSelect={() => {}}
          />
        </div>
      </section>
    </DashboardLayout>
  );
}
