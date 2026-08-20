const { ethers } = require("ethers");
const abi = require("../lib/abi");

let contract;

function getContract() {
  if (contract) return contract;
  const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
  const wallet = new ethers.Wallet(process.env.RELAYER_PRIVATE_KEY, provider);
  contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, abi, wallet);
  return contract;
}

/// Mint a ticket to `recipient` for `eventId`, recording `paymentReference`
/// (M-Pesa receipt number or Stripe payment intent id) on-chain for audit.
/// Reverts if the relayer wallet isn't set as backendOperator on the
/// contract, or if the event is sold out / inactive.
async function mintPrepaidTicket({ eventId, recipient, paymentReference }) {
  const c = getContract();
  const tx = await c.mintPrepaidTicket(eventId, recipient, paymentReference);
  const receipt = await tx.wait();

  const parsed = receipt.logs
    .map((log) => {
      try {
        return c.interface.parseLog(log);
      } catch {
        return null;
      }
    })
    .find((log) => log && log.name === "PrepaidTicketMinted");

  return {
    txHash: receipt.hash,
    tokenId: parsed ? parsed.args.tokenId.toString() : null,
  };
}

module.exports = { mintPrepaidTicket };
