import { Commitment } from "@/components/home/commitment";
import { DesignShowcase } from "@/components/home/design-showcase";
import { Hero } from "@/components/home/hero";
import { Launches } from "@/components/home/launches";
import { PresenceSection } from "@/components/home/presence-section";
import { ServicesPartners } from "@/components/home/services-partners";

export default function HomePage() {
  return (
    <div id="top">
      <Hero />
      <Commitment />
      <Launches />
      <DesignShowcase />
      <PresenceSection />
      <ServicesPartners />
    </div>
  );
}
