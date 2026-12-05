import { ArtDefs } from "@/components/motion/ArtDefs";
import { FxCanvas } from "@/components/motion/FxCanvas";
import { OffscreenPause } from "@/components/motion/OffscreenPause";
import { HeroSection } from "@/components/sections/HeroSection";
import { BlessingsSection } from "@/components/sections/BlessingsSection";
import { FamilySection } from "@/components/sections/FamilySection";
import { MehndiSection } from "@/components/sections/MehndiSection";
import { HaldiSection } from "@/components/sections/HaldiSection";
import { InvitationSection } from "@/components/sections/InvitationSection";
import { BrideSection } from "@/components/sections/BrideSection";
import { EventsSection } from "@/components/sections/EventsSection";
import { TravelSection } from "@/components/sections/TravelSection";
import { FinaleSection } from "@/components/sections/FinaleSection";
import { MusicPlayer } from "@/components/ui/MusicPlayer";
import { AutoScrollButton } from "@/components/ui/AutoScrollButton";
import { NavBar } from "@/components/ui/NavBar";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { InviteProvider } from "@/lib/invite";
import type { EventId } from "@/data/invites";

/**
 * The whole invitation, for one guest group. `events` = the events this link
 * shows; the others are left out of the page entirely.
 *
 * Section ids (must match `navSections` in data/wedding.ts):
 * top · blessings · family · mehndi · haldi · wedding · bride · schedule · reach · thanks
 */
export function Invitation({ events }: { events: readonly EventId[] }) {
  return (
    <InviteProvider events={events}>
      <main>
        <ArtDefs />
        <ScrollProgress />
        <FxCanvas />
        <HeroSection />
        <BlessingsSection />
        <FamilySection />
        {events.includes("mehndi") && <MehndiSection />}
        {events.includes("haldi") && <HaldiSection />}
        <InvitationSection />
        <BrideSection />
        <EventsSection />
        <TravelSection />
        <FinaleSection />
        <NavBar />
        <MusicPlayer />
        <AutoScrollButton />
        <OffscreenPause />
      </main>
    </InviteProvider>
  );
}
