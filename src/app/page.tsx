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
import { NavBar } from "@/components/ui/NavBar";
import { ScrollProgress } from "@/components/ui/ScrollProgress";

/**
 * Section ids (must match `navSections` in data/wedding.ts):
 * top · blessings · family · mehndi · haldi · wedding · bride · schedule · reach · thanks
 */
export default function Home() {
  return (
    <main>
      <ArtDefs />
      <ScrollProgress />
      <FxCanvas />
      <HeroSection />
      <BlessingsSection />
      <FamilySection />
      <MehndiSection />
      <HaldiSection />
      <InvitationSection />
      <BrideSection />
      <EventsSection />
      <TravelSection />
      <FinaleSection />
      <NavBar />
      <MusicPlayer />
      <OffscreenPause />
    </main>
  );
}
