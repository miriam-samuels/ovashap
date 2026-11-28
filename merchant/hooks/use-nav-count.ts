"use client";

import { useUnreadChatCount } from "@/api/chats/chats";
import { usePendingCustomerCount } from "@/api/customers/customers";
import { ROUTES } from "@/constants/routes";
import type { NavLink } from "@/content/navigation";

export function useNavCount(item: NavLink) {
  const pending = usePendingCustomerCount();
  const unread = useUnreadChatCount();
  const live: Record<string, number> = { [ROUTES.customers]: pending, [ROUTES.chats]: unread };
  return live[item.href] ?? item.count;
}
