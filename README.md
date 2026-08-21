# Tikiti Chain

A Web3-powered event ticketing platform. Every ticket is minted as a unique
ERC-721 token, making it impossible to duplicate or forge and instant to
verify at the door — for any event type (tech, music, sports, business,
education, community, etc.), not just one vertical.

Buyers can pay either with a crypto wallet directly, or with **M-Pesa or
card** — the ticket still ends up as a real on-chain token either way.

## Repo layout

```
tikiti-chain/
├── contracts/     Hardhat project — the TikitiTicket smart contract
├── backend/       Express service — M-Pesa/Stripe checkout, relays fiat-paid mints on-chain
└── frontend/      Next.js app — discovery, checkout fork, my tickets, verification
```

## Status: MVP scaffold

This is a working scaffold, not a finished product. The smart contract is
complete with tests; the frontend has all five MVP screens wired up, plus a
crypto/fiat checkout fork; the backend handles M-Pesa (Daraja) and card
(Stripe) payments and relays successful ones on-chain. What's still needed
to go from scaffold to demo-able MVP is listed under "Next steps" below.

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | Next.js 14 (App Router) + TypeScript + Tailwind | SSR for event pages (SEO/shareability), file-based routing |
| Wallet | wagmi + viem + RainbowKit | Standard, well-maintained Web3 React stack |
| Fiat checkout | Stripe (card) + Safaricom Daraja (M-Pesa) | Card coverage globally, M-Pesa for the primary local payment method |
| Smart contract | Solidity (ERC-721) + OpenZeppelin + Hardhat | Audited base contracts, mature tooling |
| Chain | Polygon PoS / Base (testnets: Amoy / Sepolia) | Low gas fees, EVM-compatible, easy L2 migration path |
| Backend | Node.js + Express | Payment webhooks, relayer wallet, event metadata, search/filtering |
| Database | PostgreSQL + Prisma | Off-chain event cache + checkout session store (in-memory in this scaffold) |
| Media/metadata | IPFS / NFT.storage | Decentralized storage for ticket & event images |
| Hosting | Vercel (frontend) + Railway/Render (backend+DB) | Zero-config deploys, generous free tiers for MVP |

## How the two checkout paths work

**Pay with crypto wallet** — unchanged: the buyer connects a wallet
(MetaMask, Rainbow, etc.) and calls `purchaseTicket()` directly, paying the
on-chain price themselves.

**Pay with M-Pesa / card** — the buyer never touches a wallet:
1. Frontend calls the backend (`/api/checkout/mpesa/initiate` or `/card/create-intent`).
2. If the buyer has no wallet, the backend generates one for them (MVP-only —
   see the note in `backend/src/services/wallet.js` about upgrading this to
   a proper embedded-wallet provider before production).
3. Backend charges them via Daraja STK push or Stripe.
4. On the M-Pesa callback / Stripe webhook confirming payment, the backend's
   **relayer wallet** calls `mintPrepaidTicket(eventId, recipient, paymentReference)`
   on the contract — a function only that wallet is authorized to call — minting
   the ticket without requiring any on-chain payment from the buyer.
5. The frontend polls `/api/checkout/status/:checkoutId` until it flips to
   `success`, then shows the minted ticket (and, if a wallet was generated,
   a one-time recovery-key download).

Same supply cap, same anti-duplication guarantees as the crypto path — only
where the money moved differs.

## Getting started

### 1. Smart contract

```bash
cd contracts
npm install
cp .env.example .env        # add a testnet private key, RPC URL, and BACKEND_OPERATOR_ADDRESS
npm run compile
npm test                    # runs the full test suite, including the prepaid-mint tests
npm run deploy:amoy         # or deploy:baseSepolia — also calls setBackendOperator() if set
```

Copy the deployed address into `frontend/.env.local` and `backend/.env` as
`NEXT_PUBLIC_CONTRACT_ADDRESS` / `CONTRACT_ADDRESS`.

`BACKEND_OPERATOR_ADDRESS` must be the **public address** of the relayer
wallet whose private key you'll put in `backend/.env` — that's the wallet
authorized to mint fiat-paid tickets.

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env   # relayer key, RPC URL, contract address, Daraja + Stripe creds
npm run dev
```

Runs on `http://localhost:4000`. For local M-Pesa testing, Safaricom needs a
publicly reachable callback URL — use `ngrok http 4000` and put that URL in
`MPESA_CALLBACK_URL`. For Stripe, use the Stripe CLI (`stripe listen --forward-to
localhost:4000/api/checkout/stripe/webhook`) to get a webhook signing secret.

### 3. Frontend

```bash
cd frontend
npm install
cp .env.local.example .env.local   # contract address, WalletConnect project ID, API URL, Stripe publishable key
npm run dev
```

Visit `http://localhost:3000`. On any event page you'll see the checkout
fork: **Pay with crypto wallet** or **Pay with M-Pesa or card**.

## Next steps

- [ ] Replace `lib/mockData.ts` (frontend) and `src/data/events.js` (backend) with one real API backed by Postgres — right now event/price data is duplicated between them
- [ ] Swap `backend/src/services/paymentStore.js` (in-memory) for Redis or a Postgres table — it currently resets on server restart.
- [ ] Replace the MVP wallet-generation shortcut (`backend/src/services/wallet.js`) with a proper embedded-wallet provider (Privy, Dynamic, thirdweb) so the backend never generates or sees private keys
- [ ] Index `EventCreated` / `TicketPurchased` / `PrepaidTicketMinted` logs (via a subgraph or a simple listener) instead of relying on mock "My Tickets" data
- [ ] Wire event image + metadata upload to IPFS/NFT.storage in the Create Event flow
- [ ] Add a camera-based QR scanner to the Verify page (e.g. `html5-qrcode`) instead of manual entry
- [ ] Add auth for organizers (SIWE — Sign-In With Ethereum) to gate `/create` and `/verify`
- [ ] Add phone/email login so fiat buyers can find their tickets in "My Tickets" without a wallet
- [ ] Deploy contract to Polygon Amoy or Base Sepolia and smoke-test both checkout paths end-to-end
- [ ] Add pagination/infinite scroll to the discovery grid once event count grows
