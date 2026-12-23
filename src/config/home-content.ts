/**
 * Fallback sample content for the home page. Phase 5 wired the home sections
 * to the property API (the database is the source of truth); these samples
 * are used only if the API is unreachable. Photography: Unsplash (free license),
 * credited in the client README.
 */
export interface HomeProperty {
  id: string;
  name: string;
  categoryLabel: string;
  categorySlug: string;
  area: string;
  city: string;
  image: string;
  status: string;
}

export interface DesignSlide {
  title: string;
  body: string;
  image: string;
  alt: string;
}

function u(id: string, width = 1400) {
  return `https://images.unsplash.com/${id}?q=80&w=${width}&auto=format&fit=crop`;
}

/** Empty until a hero video is uploaded in Admin Site Content (Phase 5). */
export const heroVideoUrl = "";
export const heroPoster = u("photo-1545324418-cc1a3fa10c00", 2400);
export const heroLines = ["Homes shaped by", "light, land and", "lasting craft."];

export const commitment = {
  label: "Our Commitment",
  headlineLines: ["Well-considered homes,", "built to be lived in for decades."],
  body: "Every Nibash Estates address begins with daylight, honest materials and rooms that work hard for the people inside them. This is sample copy — it can be rewritten anytime from Admin Site Content.",
  linkLabel: "Learn More",
  linkHref: "/about",
};

export const homeProperties: HomeProperty[] = [
  {
    id: "aurum-residence",
    name: "Aurum Residence",
    categoryLabel: "Residential",
    categorySlug: "residential",
    area: "Gulshan",
    city: "Dhaka",
    image: u("photo-1600596542815-ffad4c1539a9", 1200),
    status: "Handover-ready",
  },
  {
    id: "vertex-trade-tower",
    name: "Vertex Trade Tower",
    categoryLabel: "Commercial",
    categorySlug: "commercial",
    area: "Banani",
    city: "Dhaka",
    image: u("photo-1486406146926-c627a92ad1ab", 1200),
    status: "Ongoing",
  },
  {
    id: "lakeview-condominium",
    name: "Lakeview Condominium",
    categoryLabel: "Condominium",
    categorySlug: "condominium",
    area: "Dhanmondi",
    city: "Dhaka",
    image: u("photo-1512917774080-9991f1c4c750", 1200),
    status: "Ongoing",
  },
  {
    id: "greenfield-plots",
    name: "Greenfield Plots",
    categoryLabel: "Land",
    categorySlug: "land",
    area: "Uttara",
    city: "Dhaka",
    image: u("photo-1500382017468-9049fed747ef", 1200),
    status: "Upcoming",
  },
  {
    id: "palm-court-residence",
    name: "Palm Court Residence",
    categoryLabel: "Residential",
    categorySlug: "residential",
    area: "Bashundhara",
    city: "Dhaka",
    image: u("photo-1564013799919-ab600027ffc6", 1200),
    status: "Upcoming",
  },
  {
    id: "harbor-point-commercial",
    name: "Harbor Point Commercial",
    categoryLabel: "Commercial",
    categorySlug: "commercial",
    area: "Agrabad",
    city: "Chattogram",
    image: u("photo-1460317442991-0ec209397118", 1200),
    status: "Ongoing",
  },
];

export const designSlides: DesignSlide[] = [
  {
    title: "Superior Quality",
    body: "Thoughtful detailing and careful site supervision at every stage, so the finished rooms feel calm, solid and finished — down to the last handle.",
    image: u("photo-1600607687939-ce8a6c25118c", 2000),
    alt: "Bright, carefully finished living room interior",
  },
  {
    title: "Innovative Design",
    body: "Plans shaped around daylight and airflow first. Flexible rooms, deep balconies and quiet corners make everyday city living feel lighter.",
    image: u("photo-1487958449943-2429e8be8625", 2000),
    alt: "Minimal white architectural facade",
  },
  {
    title: "Premium Materials",
    body: "Stone, timber and glass selected to age gracefully. Materials are chosen for how they feel and perform years after handover, not just on day one.",
    image: u("photo-1600585154340-be6161a56a0c", 2000),
    alt: "Modern home exterior with warm material palette",
  },
  {
    title: "Exceptional Service",
    body: "A dedicated team from first visit to handover and beyond — clear updates, honest timelines and support that continues after you move in.",
    image: u("photo-1564501049412-61c2a3083791", 2000),
    alt: "Welcoming building lobby interior",
  },
];

export interface HeroJourneySlide {
  label: string;
  image: string;
}

/**
 * Interior scenes for the hero "step inside" scroll journey (exterior
 * poster -> gate -> these rooms -> pull back). Free Unsplash photography,
 * credited in the client README like the other samples.
 */
export const heroJourneySlides: HeroJourneySlide[] = [
  { label: "Living spaces", image: u("photo-1600607687939-ce8a6c25118c", 2000) },
  { label: "Arrival lobby", image: u("photo-1564501049412-61c2a3083791", 2000) },
  { label: "Terrace & light", image: u("photo-1600585154340-be6161a56a0c", 2000) },
];

export interface MapPoint {
  name: string;
  area: string;
  city: string;
  lat: number;
  lng: number;
}

/** Placeholder pins until published projects load from the database (Phase 5). */
export const mapPoints: MapPoint[] = [
  { name: "Aurum Residence", area: "Gulshan", city: "Dhaka", lat: 23.7925, lng: 90.4167 },
  { name: "Vertex Trade Tower", area: "Banani", city: "Dhaka", lat: 23.7938, lng: 90.4066 },
  { name: "Lakeview Condominium", area: "Dhanmondi", city: "Dhaka", lat: 23.7461, lng: 90.3742 },
  { name: "Greenfield Plots", area: "Uttara", city: "Dhaka", lat: 23.8759, lng: 90.3795 },
  { name: "Palm Court Residence", area: "Bashundhara", city: "Dhaka", lat: 23.8103, lng: 90.4454 },
  { name: "Harbor Point Commercial", area: "Agrabad", city: "Chattogram", lat: 22.2637, lng: 91.8389 },
];
