import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { polygonAmoy, baseSepolia } from "wagmi/chains";

// MVP targets low-fee, EVM-compatible testnets. Swap in polygon / base
// mainnet chains from `wagmi/chains` when you're ready for production.
export const wagmiConfig = getDefaultConfig({
  appName: "Tikiti Chain",
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "REPLACE_WITH_WALLETCONNECT_PROJECT_ID",
  chains: [polygonAmoy, baseSepolia],
  ssr: true,
});
