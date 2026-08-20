const { ethers } = require("ethers");

/// MVP-only. Generates a fresh EOA for a buyer who paid by M-Pesa/card and
/// has no wallet of their own — this is what lets someone with zero Web3
/// experience still end up owning a real, on-chain ticket.
///
/// This is a custodial shortcut: the backend briefly holds the private key
/// in memory to return it to the buyer once. Before production, replace
/// this with a proper embedded-wallet provider (Privy, Dynamic, thirdweb
/// in-app wallets) so keys are never generated or seen server-side.
function generateWalletForBuyer() {
  const wallet = ethers.Wallet.createRandom();
  return { address: wallet.address, privateKey: wallet.privateKey };
}

module.exports = { generateWalletForBuyer };
