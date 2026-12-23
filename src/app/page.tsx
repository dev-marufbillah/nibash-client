import Link from "next/link";
import { Suspense } from "react";
import { Commitment } from "@/components/home/commitment";
import { DesignShowcase } from "@/components/home/design-showcase";
import { Hero } from "@/components/home/hero";
import { Launches } from "@/components/home/launches";
import { PresenceSection } from "@/components/home/presence-section";
import { ServicesPartners } from "@/components/home/services-partners";
import { HowItWorks } from "@/components/home/how-it-works";
import { CategoriesShowcase } from "@/components/home/categories-showcase";
import { WhyChooseUs } from "@/components/home/why-choose-us";
import { Testimonials } from "@/components/home/testimonials";
import {
  homeProperties,
  mapPoints,
  type HomeProperty,
  type MapPoint,
} from "@/config/home-content";
import { getFeaturedProperties, type Property } from "@/lib/properties";
import { getSiteContent, splitLines } from "@/lib/site-content";

const isProduction = process.env.NODE_ENV === "production";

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
  return points.length > 0 ? points : isProduction ? [] : mapPoints;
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

function LaunchesUnavailable() {
  return (
    <section className="bg-paper text-ink" aria-labelledby="launches-heading">
      <div className="mx-auto max-w-[1680px] px-5 py-24 text-center sm:px-8 lg:px-12 lg:py-32">
        <h2
          id="launches-heading"
          className="font-display text-4xl font-light tracking-[0.08em] uppercase md:text-6xl"
        >
          Latest Launches
        </h2>
        <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-ink/60" role="status">
          New projects are being prepared and will appear here soon. Meanwhile,
          explore the current collection.
        </p>
        <Link
          href="/properties"
          className="mt-9 inline-flex items-center border border-ink/30 px-7 py-3.5 text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors hover:border-bronze hover:text-bronze"
        >
          Browse Properties
        </Link>
      </div>
    </section>
  );
}

async function LaunchesFromApi() {
  const apiProperties = await getFeaturedProperties(6);
  if (apiProperties.length === 0) {
    // Live site: never substitute sample projects for real API data.
    return isProduction ? <LaunchesUnavailable /> : <Launches properties={homeProperties} />;
  }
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
      <Suspense fallback={isProduction ? <LaunchesUnavailable /> : <Launches properties={homeProperties} />}>
        <LaunchesFromApi />
      </Suspense>
      <HowItWorks />
      <CategoriesShowcase />
      <WhyChooseUs />
      <DesignShowcase />
      <Suspense fallback={<PresenceSection points={isProduction ? [] : mapPoints} />}>
        <PresenceFromApi />
      </Suspense>
      <Testimonials />
      <ServicesPartners />
    </div>
  );
}
