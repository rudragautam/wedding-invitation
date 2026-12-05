"use client";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { events as allEvents, navSections } from "@/data/wedding";
import type { EventId } from "@/data/invites";

const InviteContext = createContext<readonly EventId[]>(["mehndi", "haldi", "wedding"]);

/** Which events this page's guest link shows (set once per page, see components/Invitation). */
export function InviteProvider({ events, children }: { events: readonly EventId[]; children: ReactNode }) {
  return <InviteContext.Provider value={events}>{children}</InviteContext.Provider>;
}

/** Hidden events vanish everywhere: their section, nav button, schedule card and directions. */
export function useInvite() {
  const invited = useContext(InviteContext);
  return useMemo(() => {
    const shown = (id: string) => !(allEvents.some((e) => e.id === id) && !invited.includes(id as EventId));
    return {
      /** False only for an event this guest group is not invited to (every other id is true). */
      shown,
      events: allEvents.filter((e) => invited.includes(e.id)),
      nav: navSections.filter((s) => shown(s.id)),
    };
  }, [invited]);
}
