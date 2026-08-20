// Address of the deployed TikitiTicket contract.
// Set this after running `npm run deploy:amoy` (or baseSepolia) in /contracts.
export const TIKITI_CONTRACT_ADDRESS = (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS ||
  "0x0000000000000000000000000000000000000000") as `0x${string}`;

// Minimal ABI covering the functions/events the frontend calls.
// Regenerate from contracts/artifacts after any contract change.
export const TIKITI_ABI = [
  {
    type: "function",
    name: "createEvent",
    stateMutability: "nonpayable",
    inputs: [
      { name: "ticketPrice", type: "uint256" },
      { name: "maxTickets", type: "uint256" },
      { name: "metadataURI", type: "string" },
    ],
    outputs: [{ name: "eventId", type: "uint256" }],
  },
  {
    type: "function",
    name: "purchaseTicket",
    stateMutability: "payable",
    inputs: [{ name: "eventId", type: "uint256" }],
    outputs: [{ name: "tokenId", type: "uint256" }],
  },
  {
    type: "function",
    name: "checkIn",
    stateMutability: "nonpayable",
    inputs: [
      { name: "tokenId", type: "uint256" },
      { name: "eventId", type: "uint256" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "isValidTicket",
    stateMutability: "view",
    inputs: [
      { name: "tokenId", type: "uint256" },
      { name: "eventId", type: "uint256" },
      { name: "holder", type: "address" },
    ],
    outputs: [{ name: "", type: "bool" }],
  },
  {
    type: "function",
    name: "remainingTickets",
    stateMutability: "view",
    inputs: [{ name: "eventId", type: "uint256" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "events",
    stateMutability: "view",
    inputs: [{ name: "", type: "uint256" }],
    outputs: [
      { name: "organizer", type: "address" },
      { name: "ticketPrice", type: "uint256" },
      { name: "maxTickets", type: "uint256" },
      { name: "ticketsSold", type: "uint256" },
      { name: "exists", type: "bool" },
      { name: "active", type: "bool" },
    ],
  },
  {
    type: "function",
    name: "tickets",
    stateMutability: "view",
    inputs: [{ name: "", type: "uint256" }],
    outputs: [
      { name: "eventId", type: "uint256" },
      { name: "originalBuyer", type: "address" },
      { name: "checkedIn", type: "bool" },
    ],
  },
  {
    type: "function",
    name: "ownerOf",
    stateMutability: "view",
    inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [{ name: "", type: "address" }],
  },
  {
    type: "event",
    name: "TicketPurchased",
    inputs: [
      { name: "eventId", type: "uint256", indexed: true },
      { name: "tokenId", type: "uint256", indexed: true },
      { name: "buyer", type: "address", indexed: true },
    ],
  },
  {
    type: "event",
    name: "TicketCheckedIn",
    inputs: [
      { name: "tokenId", type: "uint256", indexed: true },
      { name: "eventId", type: "uint256", indexed: true },
      { name: "verifiedBy", type: "address" },
    ],
  },
] as const;
