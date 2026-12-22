import { Suspense } from "react";
import { Commitment } from "@/components/home/commitment";
import { DesignShowcase } from "@/components/home/design-showcase";
import { Hero } from "@/components/home/hero";
import { Launches } from "@/components/home/launches";
import { PresenceSection } from "@/components/home/presence-section";
import { ServicesPartners } from "@/components/home/services-partners";
import {
  homeProperties,
  mapPoints,
  type HomeProperty,
  type MapPoint,
} from "@/config/home-content";
import { getFeaturedProperties, type Property } from "@/lib/properties";
import { getSiteContent, splitLines } from "@/lib/site-content";

/**
 * Phase 5: the database (via the property API) is the source of truth.
 * These async sections sit behind Suspense boundaries; the Phase 4
 * samples render instantly as fallbacks and are replaced by API data
 * when it arrives, so the page never blocks or breaks if the API is down.
 */

function toLaunchProperties(apiProperties: Property[]): HomeProperty[] {
  if (apiProperties.length === 0) return homeProperties;
  return apiProperties.map((property) => ({
    id: property.id,
    name: property.name,
    categoryLabel: property.categoryLabel,
    categorySlug: property.categorySlug,
    area: property.area,
    city: property.city,
    image: property.image || homeProperties[0]?.image || "",
    status: property.status,
  }));
}

function toMapPoints(apiProperties: Property[]): MapPoint[] {
  const points = apiProperties.flatMap((property) => {
    if (property.lat === null || property.lng === null) return [];
    return [
      {
        name: property.name,
        area: property.area,
        city: property.city,
        lat: property.lat,
        lng: property.lng,
      },
    ];
  });
  return points.length > 0 ? points : mapPoints;
}

async function HeroFromApi() {
  const values = await getSiteContent(60);
  return (
    <Hero
      eyebrow={values?.heroEyebrow || undefined}
      headlineLines={splitLines(values?.heroHeadline)}
      subline={values?.heroSubline || undefined}
    />
  );
}

async function CommitmentFromApi() {
  const values = await getSiteContent(60);
  return (
    <Commitment
      headlineLines={splitLines(values?.commitmentHeadline)}
      body={values?.commitmentBody || undefined}
    />
  );
}

async function LaunchesFromApi() {
  const apiProperties = await getFeaturedProperties(6);
  return <Launches properties={toLaunchProperties(apiProperties)} />;
}

async function PresenceFromApi() {
  const apiProperties = await getFeaturedProperties(6);
  return <PresenceSection points={toMapPoints(apiProperties)} />;
}

export default function HomePage() {
  return (
    <div id="top">
      <Suspense fallback={<Hero />}>
        <HeroFromApi />
      </Suspense>
      <Suspense fallback={<Commitment />}>
        <CommitmentFromApi />
      </Suspense>
      <Suspense fallback={<Launches properties={homeProperties} />}>
        <LaunchesFromApi />
      </Suspense>
      <DesignShowcase />
      <Suspense fallback={<PresenceSection points={mapPoints} />}>
        <PresenceFromApi />
      </Suspense>
      <ServicesPartners />
    </div>
  );
}
