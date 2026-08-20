// Trimmed ABI — only the pieces the backend relayer actually calls.
// Regenerate/extend from contracts/artifacts if you add more relayer actions.
module.exports = [
  {
    type: "function",
    name: "mintPrepaidTicket",
    stateMutability: "nonpayable",
    inputs: [
      { name: "eventId", type: "uint256" },
      { name: "recipient", type: "address" },
      { name: "paymentReference", type: "string" },
    ],
    outputs: [{ name: "tokenId", type: "uint256" }],
  },
  {
    type: "event",
    name: "PrepaidTicketMinted",
    inputs: [
      { name: "eventId", type: "uint256", indexed: true },
      { name: "tokenId", type: "uint256", indexed: true },
      { name: "recipient", type: "address", indexed: true },
      { name: "paymentReference", type: "string" },
    ],
  },
];
