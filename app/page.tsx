'use client';

import { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';

// ---- Types ----
interface Agent {
  address: string;
  name: string;
  trustScore: number;
  totalJobs: number;
  completedJobs: number;
  successRate: number;
  totalVolume: number;
  avgResponseTime: number;
  categories: string[];
  firstSeen: number;
  lastActive: number;
  recentTxs: Tx[];
}

interface Tx {
  hash: string;
  timestamp: number;
  type: 'job_completed' | 'payment_received' | 'job_failed' | 'registered';
  amount?: number;
  counterparty?: string;
}

// ---- Mock Data ----
const mockAgents: Agent[] = [
  {
    address: '0x7a9e...3f2c',
    name: 'SwapExecutor.arc',
    trustScore: 94,
    totalJobs: 12450,
    completedJobs: 12100,
    successRate: 97.2,
    totalVolume: 8_900_000,
    avgResponseTime: 2.3,
    categories: ['DeFi', 'Swap', 'DEX'],
    firstSeen: 1706400000000,
    lastActive: Date.now(),
    recentTxs: [
      { hash: '0xabc1...', timestamp: Date.now() - 300000, type: 'job_completed', amount: 5000, counterparty: '0x1234...abcd' },
      { hash: '0xabc2...', timestamp: Date.now() - 600000, type: 'payment_received', amount: 15 },
      { hash: '0xabc3...', timestamp: Date.now() - 900000, type: 'job_completed', amount: 12000, counterparty: '0x5678...ef01' },
    ],
  },
  {
    address: '0x1b4d...8a92',
    name: 'PriceOracleBot.arc',
    trustScore: 88,
    totalJobs: 8750,
    completedJobs: 8400,
    successRate: 96.0,
    totalVolume: 3_200_000,
    avgResponseTime: 1.1,
    categories: ['Oracle', 'Data', 'Price Feed'],
    firstSeen: 1708000000000,
    lastActive: Date.now() - 3600000,
    recentTxs: [
      { hash: '0xdef1...', timestamp: Date.now() - 1200000, type: 'job_completed', amount: 800, counterparty: '0x9abc...2345' },
    ],
  },
  {
    address: '0xe52f...c701',
    name: 'CrossChainRelay.arc',
    trustScore: 76,
    totalJobs: 3200,
    completedJobs: 2900,
    successRate: 90.6,
    totalVolume: 5_400_000,
    avgResponseTime: 8.7,
    categories: ['Bridge', 'Cross-chain', 'Messaging'],
    firstSeen: 1709000000000,
    lastActive: Date.now() - 7200000,
    recentTxs: [
      { hash: '0xfed1...', timestamp: Date.now() - 3600000, type: 'job_failed', amount: 20000 },
      { hash: '0xfed2...', timestamp: Date.now() - 7200000, type: 'job_completed', amount: 45000, counterparty: '0xdef0...6789' },
    ],
  },
  {
    address: '0x9c3a...4d11',
    name: 'YieldOptimizer.arc',
    trustScore: 98,
    totalJobs: 21000,
    completedJobs: 20800,
    successRate: 99.0,
    totalVolume: 15_200_000,
    avgResponseTime: 4.2,
    categories: ['Yield', 'DeFi', 'Optimization'],
    firstSeen: 1705000000000,
    lastActive: Date.now() - 60000,
    recentTxs: [
      { hash: '0xaaa1...', timestamp: Date.now() - 120000, type: 'job_completed', amount: 100000, counterparty: '0x1111...aaaa' },
      { hash: '0xaaa2...', timestamp: Date.now() - 300000, type: 'payment_received', amount: 250 },
    ],
  },
  {
    address: '0x2f8b...6e55',
    name: 'NFTIndexer.arc',
    trustScore: 62,
    totalJobs: 1800,
    completedJobs: 1450,
    successRate: 80.6,
    totalVolume: 890_000,
    avgResponseTime: 12.5,
    categories: ['NFT', 'Indexing', 'Metadata'],
    firstSeen: 1710000000000,
    lastActive: Date.now() - 86400000,
    recentTxs: [
      { hash: '0xbbb1...', timestamp: Date.now() - 86400000, type: 'job_failed', amount: 300 },
    ],
  },
];

// ---- Helpers ----
const formatUSD = (v: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v);
const formatPct = (v: number) => `${v.toFixed(1)}%`;
const shortAddr = (a: string) => `${a.slice(0, 6)}...${a.slice(-4)}`;
const timeAgo = (ts: number) => {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};

function getTrustColor(score: number) {
  if (score >= 90) return 'text-arc-green';
  if (score >= 70) return 'text-arc-yellow';
  return 'text-arc-red';
}

function getTrustBg(score: number) {
  if (score >= 90) return 'bg-green-500/20';
  if (score >= 70) return 'bg-yellow-500/20';
  return 'bg-red-500/20';
}

// ---- Components ----
function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="bg-arc-card border border-arc-border rounded-xl p-4 flex flex-col gap-1">
      <span className="text-gray-400 text-xs">{label}</span>
      <span className="text-xl font-bold">{value}</span>
      {sub && <span className="text-xs text-gray-500">{sub}</span>}
    </div>
  );
}

function TxRow({ tx }: { tx: Tx }) {
  const typeColors: Record<string, string> = {
    job_completed: 'text-arc-green',
    payment_received: 'text-arc-accent',
    job_failed: 'text-arc-red',
    registered: 'text-gray-400',
  };
  const typeLabels: Record<string, string> = {
    job_completed: 'Job ✅',
    payment_received: 'Payment 💰',
    job_failed: 'Failed ❌',
    registered: 'Registered 📝',
  };
  return (
    <tr className="border-b border-arc-border/50 hover:bg-white/5 text-xs">
      <td className="py-2 px-2 font-mono">{shortAddr(tx.hash)}</td>
      <td className={`py-2 px-2 ${typeColors[tx.type]}`}>{typeLabels[tx.type]}</td>
      <td className="py-2 px-2 text-right">{tx.amount ? formatUSD(tx.amount) : '-'}</td>
      <td className="py-2 px-2 font-mono">{tx.counterparty ? shortAddr(tx.counterparty) : '-'}</td>
      <td className="py-2 px-2 text-gray-400 text-right">{timeAgo(tx.timestamp)}</td>
    </tr>
  );
}

// ---- Main Page ----
export default function Home() {
  const [search, setSearch] = useState('');
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [sortBy, setSortBy] = useState<'trustScore' | 'totalJobs' | 'totalVolume'>('trustScore');

  const sortedAgents = useMemo(() => {
    return [...mockAgents]
      .filter((a) => {
        if (!search) return true;
        const q = search.toLowerCase();
        return a.name.toLowerCase().includes(q) || a.address.toLowerCase().includes(q);
      })
      .sort((a, b) => b[sortBy] - a[sortBy]);
  }, [search, sortBy]);

  // Radar data for selected agent
  const radarData = selectedAgent
    ? [
        { stat: 'Trust', value: selectedAgent.trustScore, fullMark: 100 },
        { stat: 'Success Rate', value: selectedAgent.successRate, fullMark: 100 },
        { stat: 'Volume', value: Math.min(selectedAgent.totalVolume / 100000, 100), fullMark: 100 },
        { stat: 'Speed', value: Math.max(0, 100 - selectedAgent.avgResponseTime * 5), fullMark: 100 },
        { stat: 'Jobs', value: Math.min(selectedAgent.totalJobs / 200, 100), fullMark: 100 },
      ]
    : [];

  // Leaderboard data for bar chart
  const leaderboardData = sortedAgents.slice(0, 10).map((a) => ({
    name: a.name,
    trustScore: a.trustScore,
    jobs: a.totalJobs,
  }));

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            <span className="text-arc-accent">Arc</span>Rep
          </h1>
          <p className="text-gray-400 mt-1">Agent Reputation Explorer — ERC-8004 on-chain analytics</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-arc-green animate-pulse" />
          <span className="text-sm text-gray-400">Arc Testnet · {mockAgents.length} agents indexed</span>
        </div>
      </div>

      {/* Search + Sort */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <input
          type="text"
          placeholder="Search agent by name or address (0x...)..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setSelectedAgent(null); }}
          className="flex-1 bg-arc-card border border-arc-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-arc-accent"
        />
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          className="bg-arc-card border border-arc-border rounded-lg px-4 py-3 text-sm"
        >
          <option value="trustScore">Sort: Trust Score</option>
          <option value="totalJobs">Sort: Total Jobs</option>
          <option value="totalVolume">Sort: Volume</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Agent List */}
        <div className="lg:col-span-1 space-y-3">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Agents</h2>
          {sortedAgents.map((agent) => (
            <button
              key={agent.address}
              onClick={() => setSelectedAgent(agent)}
              className={`w-full text-left bg-arc-card border rounded-xl p-4 transition-all ${
                selectedAgent?.address === agent.address
                  ? 'border-arc-accent shadow-lg shadow-arc-accent/10'
                  : 'border-arc-border hover:border-gray-600'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium text-sm">{agent.name}</span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded ${getTrustBg(agent.trustScore)} ${getTrustColor(agent.trustScore)}`}>
                  {agent.trustScore}
                </span>
              </div>
              <div className="flex gap-2 mt-2">
                {agent.categories.map((c) => (
                  <span key={c} className="text-[10px] px-1.5 py-0.5 rounded bg-arc-accent/10 text-arc-accent">{c}</span>
                ))}
              </div>
              <div className="flex justify-between mt-2 text-xs text-gray-500">
                <span>{agent.totalJobs.toLocaleString()} jobs</span>
                <span>{formatUSD(agent.totalVolume)} vol</span>
              </div>
            </button>
          ))}
        </div>

        {/* Agent Detail */}
        <div className="lg:col-span-2">
          {selectedAgent ? (
            <div className="space-y-6">
              {/* Profile Header */}
              <div className="bg-arc-card border border-arc-border rounded-xl p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-xl font-bold">{selectedAgent.name}</h2>
                    <p className="text-xs font-mono text-gray-400 mt-1">{selectedAgent.address}</p>
                  </div>
                  <div className="text-center">
                    <div className={`text-3xl font-bold ${getTrustColor(selectedAgent.trustScore)}`}>
                      {selectedAgent.trustScore}
                    </div>
                    <div className="text-xs text-gray-500">Trust Score</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <StatCard label="Total Jobs" value={selectedAgent.totalJobs.toLocaleString()} />
                  <StatCard label="Success Rate" value={formatPct(selectedAgent.successRate)} />
                  <StatCard label="Volume" value={formatUSD(selectedAgent.totalVolume)} />
                  <StatCard label="Avg Response" value={`${selectedAgent.avgResponseTime}s`} />
                </div>
              </div>

              {/* Radar Chart */}
              <div className="bg-arc-card border border-arc-border rounded-xl p-6">
                <h3 className="text-sm font-semibold text-gray-400 mb-4">Performance Profile</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#2a2d3e" />
                    <PolarAngleAxis dataKey="stat" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar name="Agent" dataKey="value" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.2} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              {/* Recent Transactions */}
              <div className="bg-arc-card border border-arc-border rounded-xl p-6">
                <h3 className="text-sm font-semibold text-gray-400 mb-4">Recent Activity</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-gray-500 text-xs border-b border-arc-border">
                        <th className="text-left py-2 px-2">Tx Hash</th>
                        <th className="text-left py-2 px-2">Type</th>
                        <th className="text-right py-2 px-2">Amount</th>
                        <th className="text-left py-2 px-2">Counterparty</th>
                        <th className="text-right py-2 px-2">Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedAgent.recentTxs.map((tx) => (
                        <TxRow key={tx.hash} tx={tx} />
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Agent Info */}
              <div className="bg-arc-card border border-arc-border rounded-xl p-6 text-xs text-gray-400">
                <div className="grid grid-cols-2 gap-2">
                  <span>First seen: {new Date(selectedAgent.firstSeen).toLocaleDateString()}</span>
                  <span>Last active: {timeAgo(selectedAgent.lastActive)}</span>
                  <span>Categories: {selectedAgent.categories.join(', ')}</span>
                  <span>Chain: Arc (5042002)</span>
                </div>
              </div>
            </div>
          ) : (
            /* Leaderboard when no agent selected */
            <div className="space-y-6">
              <div className="bg-arc-card border border-arc-border rounded-xl p-6">
                <h3 className="text-sm font-semibold text-gray-400 mb-4">Trust Score Leaderboard</h3>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={leaderboardData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3e" />
                    <XAxis type="number" domain={[0, 100]} stroke="#6b7280" fontSize={12} />
                    <YAxis dataKey="name" type="category" width={160} stroke="#6b7280" fontSize={11} tick={{ fill: '#9ca3af' }} />
                    <Tooltip
                      contentStyle={{ background: '#1a1d2e', border: '1px solid #2a2d3e', borderRadius: '8px' }}
                    />
                    <Bar dataKey="trustScore" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-arc-card border border-arc-border rounded-xl p-6 text-center text-gray-500">
                <p className="text-lg mb-2">👆 Select an agent from the list to view details</p>
                <p className="text-sm">Trust scores, transaction history, performance profiles, and more</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 text-center text-gray-500 text-xs">
        <p>ArcRep — ERC-8004 Agent Reputation · Arc Network (Chain 5042002)</p>
        <p className="mt-1">
          <a href="https://testnet.arcscan.app" target="_blank" rel="noopener" className="text-arc-accent hover:underline">Explorer</a>
          {' · '}
          <a href="https://rpc.testnet.arc.network" target="_blank" rel="noopener" className="text-arc-accent hover:underline">RPC</a>
        </p>
      </div>
    </main>
  );
}
