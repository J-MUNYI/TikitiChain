const hre = require("hardhat");

async function main() {
  const TikitiTicket = await hre.ethers.getContractFactory("TikitiTicket");
  const contract = await TikitiTicket.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log(`TikitiTicket deployed to: ${address}`);
  console.log(`Set NEXT_PUBLIC_CONTRACT_ADDRESS=${address} in frontend/.env.local`);

  // Wire up the backend relayer wallet that mints tickets paid for via
  // M-Pesa/card. Set BACKEND_OPERATOR_ADDRESS in contracts/.env to the
  // public address of the wallet your backend service holds the key for.
  if (process.env.BACKEND_OPERATOR_ADDRESS) {
    const tx = await contract.setBackendOperator(process.env.BACKEND_OPERATOR_ADDRESS);
    await tx.wait();
    console.log(`Backend operator set to: ${process.env.BACKEND_OPERATOR_ADDRESS}`);
  } else {
    console.log("No BACKEND_OPERATOR_ADDRESS set — fiat checkout mint will fail until you call setBackendOperator().");
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
