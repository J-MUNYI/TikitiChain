export type EventCategory =
  | "Technology"
  | "Music"
  | "Entertainment"
  | "Business"
  | "Sports"
  | "Education"
  | "Community"
  | "Other";

export interface TikitiEvent {
  id: number; // on-chain eventId
  name: string;
  description: string;
  category: EventCategory;
  date: string;
  venue: string;
  organizer: string;
  priceMatic: number; // ticket price in POL/MATIC (matches contract's ticketPrice)
  priceApproxKes: number;
  ticketsTotal: number;
  ticketsSold: number;
  image: string;
}

// Off-chain event metadata cache — in production this is served by the
// backend API (see /README.md) and indexed from EventCreated logs.
export const MOCK_EVENTS: TikitiEvent[] = [
  {
    id: 1,
    name: "DevFest Nairobi 2026",
    description:
      "A full day of talks on AI, Web3, and cloud infrastructure from engineers building across East Africa.",
    category: "Technology",
    date: "2026-09-12T09:00:00+03:00",
    venue: "Sarit Expo Centre, Nairobi",
    organizer: "Nairobi Devs Collective",
    priceMatic: 0.02,
    priceApproxKes: 1500,
    ticketsTotal: 400,
    ticketsSold: 261,
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80",
  },
  {
    id: 2,
    name: "Sol Fest: Live at the Waterfront",
    description: "An open-air concert featuring Afrobeat and amapiano acts from across the continent.",
    category: "Music",
    date: "2026-08-22T17:00:00+03:00",
    venue: "Two Rivers Waterfront, Nairobi",
    organizer: "Waterfront Live",
    priceMatic: 0.015,
    priceApproxKes: 1200,
    ticketsTotal: 2000,
    ticketsSold: 1740,
    image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&q=80",
  },
  {
    id: 3,
    name: "Founders & Funders Breakfast",
    description: "A curated morning session connecting early-stage founders with regional investors.",
    category: "Business",
    date: "2026-08-05T07:30:00+03:00",
    venue: "Villa Rosa Kempinski, Nairobi",
    organizer: "EA Angels Network",
    priceMatic: 0.03,
    priceApproxKes: 2500,
    ticketsTotal: 120,
    ticketsSold: 98,
    image: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=800&q=80",
  },
  {
    id: 4,
    name: "Kilimani 5-a-side Cup",
    description: "A weekend five-a-side football tournament open to community and corporate teams.",
    category: "Sports",
    date: "2026-08-30T08:00:00+03:00",
    venue: "Kilimani Sports Ground",
    organizer: "Kilimani Sports Club",
    priceMatic: 0.005,
    priceApproxKes: 400,
    ticketsTotal: 300,
    ticketsSold: 112,
    image: "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800&q=80",
  },
  {
    id: 5,
    name: "Intro to Smart Contract Security",
    description: "A hands-on workshop covering common Solidity vulnerabilities and how to audit for them.",
    category: "Education",
    date: "2026-09-03T10:00:00+03:00",
    venue: "iHub, Nairobi",
    organizer: "BuildChain Academy",
    priceMatic: 0.012,
    priceApproxKes: 1000,
    ticketsTotal: 60,
    ticketsSold: 47,
    image: "https://images.unsplash.com/photo-1526378722484-bd91ca387e72?w=800&q=80",
  },
  {
    id: 6,
    name: "Karura Forest Community Cleanup",
    description: "A free community meetup for a morning cleanup and tree-planting session, ticketed for headcount.",
    category: "Community",
    date: "2026-08-15T07:00:00+03:00",
    venue: "Karura Forest, Nairobi",
    organizer: "Green Nairobi Initiative",
    priceMatic: 0,
    priceApproxKes: 0,
    ticketsTotal: 200,
    ticketsSold: 88,
    image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80",
  },
];

export const CATEGORIES: EventCategory[] = [
  "Technology",
  "Music",
  "Entertainment",
  "Business",
  "Sports",
  "Education",
  "Community",
  "Other",
];

export function getEventById(id: number): TikitiEvent | undefined {
  return MOCK_EVENTS.find((e) => e.id === id);
}
