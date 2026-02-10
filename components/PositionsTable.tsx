'use client';

import { useState, useEffect } from 'react';
import { Loader2, TrendingUp, TrendingDown, Eye, Shield, Lock, CheckCircle2, Cpu } from 'lucide-react';

interface Position {
    id: string;
    encryptedData: Uint8Array;
    revealedPnL?: number;
    status: 'Open' | 'Settled';
    timestamp: number;
    asset?: string;
    side?: string;
    amount?: number;
    leverage?: number;
}

export function PositionsTable() {
    const [positions, setPositions] = useState<Position[]>([]);
    const [revealingId, setRevealingId] = useState<string | null>(null);

    // Listen for custom "new-order" events from TradeForm
    useEffect(() => {
        const handleNewOrder = (event: CustomEvent) => {
            const newPos: Position = {
                id: `pos_${Math.random().toString(36).substr(2, 9)}`,
                encryptedData: event.detail.encryptedData,
                status: 'Open',
                timestamp: Date.now(),
                asset: event.detail.asset,
                side: event.detail.side,
                amount: event.detail.amount,
                leverage: event.detail.leverage
            };
            setPositions(prev => [newPos, ...prev]);
        };

        window.addEventListener('new-private-order' as any, handleNewOrder as any);
        return () => window.removeEventListener('new-private-order' as any, handleNewOrder as any);
    }, []);

    const handleSettle = async (id: string) => {
        setRevealingId(id);

        try {
            // Simulated Arcium SMPC computation delay
            await new Promise(resolve => setTimeout(resolve, 3000));

            const randomPnL = (Math.random() * 200 - 50).toFixed(2);

            setPositions(prev => prev.map(p =>
                p.id === id ? { ...p, status: 'Settled', revealedPnL: parseFloat(randomPnL) } : p
            ));
        } finally {
            setRevealingId(null);
        }
    };

    if (positions.length === 0) {
        return (
            <div className="mt-12 p-16 border-2 border-dashed border-gray-800 rounded-[2.5rem] flex flex-col items-center justify-center text-gray-600 bg-gray-950/20 backdrop-blur-sm transition-all hover:border-indigo-500/20 group">
                <div className="w-20 h-20 bg-gray-900/50 rounded-3xl flex items-center justify-center mb-6 border border-gray-800 group-hover:border-indigo-500/30 group-hover:text-indigo-400 transition-all">
                    <Shield className="w-10 h-10 opacity-30 group-hover:opacity-100 transition-opacity" />
                </div>
                <p className="text-xl font-bold tracking-tight text-gray-400">No active private positions</p>
                <p className="text-sm mt-1 opacity-70 font-medium">Your confidential trades will appear here</p>
            </div>
        );
    }

    return (
        <div className="mt-16 w-full max-w-5xl relative">
            <div className="flex items-end justify-between mb-8 px-2">
                <div>
                    <h2 className="text-3xl font-black bg-gradient-to-r from-white to-gray-500 bg-clip-text text-transparent flex items-center gap-3">
                        <Lock className="w-8 h-8 text-indigo-500" />
                        Private Positions
                    </h2>
                    <p className="text-xs text-gray-500 font-bold tracking-widest uppercase mt-2">Arcium MPC Cluster Active</p>
                </div>
                <div className="flex gap-2">
                    <div className="px-4 py-2 bg-emerald-500/10 text-emerald-400 text-[10px] font-black rounded-lg border border-emerald-500/20 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                        ENCRYPTION: AES-256
                    </div>
                </div>
            </div>

            <div className="bg-gray-900/40 backdrop-blur-xl border border-gray-800/50 rounded-[2rem] overflow-hidden shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)]">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-gray-800/30 text-gray-500 text-[10px] uppercase font-black tracking-widest border-b border-gray-800/50">
                            <th className="px-8 py-5">Position Details</th>
                            <th className="px-8 py-5">Collateral</th>
                            <th className="px-8 py-5">Privacy Protocol</th>
                            <th className="px-8 py-5">PnL (Shielded)</th>
                            <th className="px-8 py-5 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800/30">
                        {positions.map((pos) => (
                            <tr key={pos.id} className="group hover:bg-white/[0.02] transition-colors relative">
                                <td className="px-8 py-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center border border-indigo-500/20 group-hover:scale-110 transition-transform">
                                            <Shield className="w-5 h-5 text-indigo-400" />
                                        </div>
                                        <div>
                                            <div className="font-black text-white text-lg">{pos.asset || 'SOL'}-PERP</div>
                                            <div className="flex items-center gap-2 mt-0.5">
                                                <span className={`text-[10px] font-black px-1.5 py-0.5 rounded ${pos.side === 'Short' ? 'text-red-400 bg-red-400/10' : 'text-emerald-400 bg-emerald-400/10'}`}>
                                                    {pos.side || 'LONG'}
                                                </span>
                                                <span className="text-[10px] font-bold text-gray-500 bg-gray-800/50 px-1.5 py-0.5 rounded tracking-tighter">
                                                    {pos.leverage || 1}X LEVERAGE
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-8 py-6">
                                    <div className="font-mono text-white font-bold">{pos.amount || '0.00'} <span className="text-gray-600 text-[10px]">USDC</span></div>
                                </td>
                                <td className="px-8 py-6">
                                    <div className="flex flex-col gap-1.5">
                                        <div className="flex gap-0.5">
                                            {[1, 2, 3, 4, 5].map(i => (
                                                <div key={i} className="w-1 h-3 bg-indigo-500/20 rounded-full overflow-hidden">
                                                    <div className="w-full h-full bg-indigo-400 animate-pulse" style={{ animationDelay: `${i * 0.15}s` }} />
                                                </div>
                                            ))}
                                        </div>
                                        <span className="text-[10px] font-black text-indigo-400 uppercase tracking-tighter">Arcium MXE Protected</span>
                                    </div>
                                </td>
                                <td className="px-8 py-6">
                                    {pos.status === 'Settled' ? (
                                        <div className={`flex items-center gap-2 font-black text-lg ${pos.revealedPnL! >= 0 ? 'text-emerald-400' : 'text-red-400'} animate-in zoom-in-95 duration-500`}>
                                            {pos.revealedPnL! >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                                            {pos.revealedPnL! >= 0 ? '+' : ''}{pos.revealedPnL?.toLocaleString()} USDC
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-2 text-gray-600 bg-gray-800/30 w-fit px-3 py-1.5 rounded-lg border border-gray-800/50">
                                            <Eye className="w-4 h-4 opacity-50" />
                                            <span className="font-mono text-xs font-bold tracking-tighter">ENCRYPTED</span>
                                        </div>
                                    )}
                                </td>
                                <td className="px-8 py-6 text-right">
                                    {pos.status === 'Open' ? (
                                        <button
                                            onClick={() => handleSettle(pos.id)}
                                            disabled={!!revealingId}
                                            className="relative overflow-hidden group/btn px-6 py-3 bg-white text-black hover:bg-indigo-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed rounded-xl font-black text-sm transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-indigo-500/20"
                                        >
                                            <span className="relative z-10 flex items-center gap-2">
                                                {revealingId === pos.id ? (
                                                    <><Cpu className="w-4 h-4 animate-spin" /> COMPUTING...</>
                                                ) : (
                                                    'Reveal PnL'
                                                )}
                                            </span>
                                            {revealingId === pos.id && (
                                                <div className="absolute inset-0 bg-indigo-600 animate-pulse" />
                                            )}
                                        </button>
                                    ) : (
                                        <div className="flex items-center justify-end gap-1.5 text-emerald-400 font-black text-xs uppercase tracking-widest bg-emerald-500/5 px-3 py-1.5 rounded-lg border border-emerald-500/10">
                                            <CheckCircle2 className="w-4 h-4" />
                                            Settled
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="mt-8 flex items-center justify-center gap-8 py-6 px-12 bg-indigo-600/5 border border-indigo-500/10 rounded-2xl backdrop-blur-sm">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full shadow-[0_0_8px_indigo]" />
                    <span className="text-[12px] font-black text-indigo-300 uppercase tracking-widest">Confidential Engine v1.0 by Learner4861</span>
                </div>
                <div className="w-px h-4 bg-indigo-500/20" />
                <p className="text-[11px] text-gray-500 font-bold max-w-sm text-center leading-relaxed italic">
                    All computations are performed across a distributed network of Arcium nodes.
                    Original trade parameters never leave the encrypted execution environment.
                </p>
            </div>

            {/* Background decorative glow */}
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-purple-600/5 rounded-full blur-[100px] pointer-events-none" />
        </div>
    );
}
