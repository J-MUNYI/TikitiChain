// Mirrors frontend/lib/mockData.ts for the fields the backend needs to
// price a checkout. In production this duplication goes away — both sides
// read from the same Postgres `events` table via the API.
const EVENTS = [
  { id: 1, name: "DevFest Nairobi 2026", priceApproxKes: 1500 },
  { id: 2, name: "Sol Fest: Live at the Waterfront", priceApproxKes: 1200 },
  { id: 3, name: "Founders & Funders Breakfast", priceApproxKes: 2500 },
  { id: 4, name: "Kilimani 5-a-side Cup", priceApproxKes: 400 },
  { id: 5, name: "Intro to Smart Contract Security", priceApproxKes: 1000 },
  { id: 6, name: "Karura Forest Community Cleanup", priceApproxKes: 0 },
];

function getEventById(id) {
  return EVENTS.find((e) => e.id === id);
}

module.exports = { getEventById };
