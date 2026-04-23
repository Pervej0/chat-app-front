import { MessageCircle, Users, Star } from "lucide-react";

export const TABS = [
  {
    key: "all" as const,
    label: "All Chats",
    icon: MessageCircle,
    filter: () => true,
  },
  {
    key: "groups" as const,
    label: "Groups",
    icon: Users,
    filter: (c: { isGroup?: boolean }) => !!c.isGroup,
  },
  {
    key: "starred" as const,
    label: "Starred",
    icon: Star,
    filter: (c: { isStarred?: boolean }) => !!c.isStarred,
  },
] as const;
