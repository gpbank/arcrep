# ArcRep — Agent Reputation Explorer

"Etherscan for AI Agents" — ERC-8004 agent reputation dashboard on Arc Network.

## Features

- **Agent Search** by name or address
- **Trust Score** based on on-chain activity (jobs completed, success rate, volume)
- **Performance Radar** — visual breakdown of trust, speed, volume, success rate
- **Transaction History** — recent jobs, payments, failures
- **Leaderboard** — top agents ranked by trust score
- Dark-themed, responsive dashboard

## Stack

- **Next.js 14** (static export)
- **Recharts** — radar + bar charts
- **Tailwind CSS** — dark theme
- **Viem** — on-chain data (WIP)

## Getting Started

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # Static export to /out
```

## Arc Network

| Config | Value |
|--------|-------|
| Chain ID | 5042002 |
| RPC | https://rpc.testnet.arc.network |
| Explorer | https://testnet.arcscan.app |
| Gas Token | USDC (6 decimals) |

## Roadmap

- [ ] Live on-chain data via Viem RPC + subgraph
- [ ] Agent registration flow
- [ ] Rating/review system
- [ ] API for third-party apps
- [ ] Historical trust score trends

## License

MIT
