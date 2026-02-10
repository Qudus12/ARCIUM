'use client';

import { useState } from 'react';
import { useWallet } from './WalletContext';
import { encryptOrder } from '../utils/arcium';
import { Loader2, ShieldCheck, Lock, ChevronDown, Info, Zap } from 'lucide-react';

const ASSETS = [
    { name: 'SOL', symbol: 'SOL/USDC', price: 142.45 },
    { name: 'BTC', symbol: 'BTC/USDC', price: 65432.10 },
    { name: 'ETH', symbol: 'ETH/USDC', price: 3456.78 },
    { name: 'ARC', symbol: 'ARC/USDC', price: 1.23 },
];

export function TradeForm() {
    const { publicKey, connect } = useWallet();
    const [selectedAsset, setSelectedAsset] = useState(ASSETS[0]);
    const [amount, setAmount] = useState('');
    const [leverage, setLeverage] = useState(1);
    const [isLong, setIsLong] = useState(true);
    const [loading, setLoading] = useState(false);
    const [txHash, setTxHash] = useState<string | null>(null);
    const [showAssetList, setShowAssetList] = useState(false);
    const [confirming, setConfirming] = useState(false);

    const handlePlaceOrder = async () => {
        if (!publicKey) return;
        setLoading(true);
        setTxHash(null);

        try {
            const orderIntent = {
                owner: publicKey.toBase58(),
                asset: selectedAsset.name,
                entryPrice: selectedAsset.price,
                amount: parseFloat(amount),
                leverage,
                side: isLong ? 'Long' : 'Short',
                type: 'Market',
                timestamp: Date.now(),
            };

            const encryptedData = await encryptOrder(orderIntent);

            await new Promise(resolve => setTimeout(resolve, 2000));

            const event = new CustomEvent('new-private-order', {
                detail: {
                    encryptedData,
                    asset: selectedAsset.name,
                    side: isLong ? 'Long' : 'Short',
                    amount: parseFloat(amount),
                    leverage: leverage
                }
            });
            window.dispatchEvent(event);

            setTxHash(`ARCIUM_TX_${Math.random().toString(36).substr(2, 12).toUpperCase()}`);
            setConfirming(false);

        } catch (error) {
            console.error("Order failed:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-md p-8 rounded-[2.5rem] bg-gray-900/60 backdrop-blur-2xl border border-gray-800/50 shadow-[0_20px_50px_rgba(0,0,0,0.4)] relative z-20 overflow-hidden">
            {/* Animated background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-purple-500/5 pointer-events-none" />

            <div className="flex items-center justify-between mb-8 relative">
                <h2 className="text-2xl font-black flex items-center gap-3">
                    <ShieldCheck className="w-7 h-7 text-indigo-400" />
                    <span className="bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">Trade</span>
                </h2>
                <div className="bg-indigo-500/10 px-3 py-1.5 rounded-xl text-[10px] text-indigo-400 flex items-center gap-1.5 font-black border border-indigo-500/20 shadow-[0_0_15px_rgba(99,102,241,0.1)]">
                    <Zap className="w-3 h-3 animate-pulse" />
                    ARCIUM PRIVACY ACTIVE
                </div>
            </div>

            {!confirming ? (
                <div className="space-y-6 relative">
                    {/* Asset Selection */}
                    <div className="relative">
                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block ml-1">Market</label>
                        <button
                            onClick={() => setShowAssetList(!showAssetList)}
                            className="w-full bg-gray-800/40 hover:bg-gray-800/60 border border-gray-700/50 rounded-2xl p-4 flex items-center justify-between transition-all group"
                        >
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center text-xs font-black shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform">
                                    {selectedAsset.name[0]}
                                </div>
                                <span className="font-black text-white tracking-tight">{selectedAsset.symbol}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="font-mono text-xs text-gray-400 font-bold">${selectedAsset.price.toLocaleString()}</span>
                                <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform duration-300 ${showAssetList ? 'rotate-180' : ''}`} />
                            </div>
                        </button>

                        {showAssetList && (
                            <div className="absolute top-full left-0 right-0 mt-3 bg-gray-900/95 backdrop-blur-xl border border-gray-800 rounded-2xl overflow-hidden shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                                {ASSETS.map((asset) => (
                                    <button
                                        key={asset.name}
                                        onClick={() => {
                                            setSelectedAsset(asset);
                                            setShowAssetList(false);
                                        }}
                                        className="w-full p-4 hover:bg-indigo-500/10 flex items-center justify-between transition-colors text-left border-b border-gray-800 last:border-none"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-6 h-6 bg-gray-800 rounded-lg flex items-center justify-center text-[10px] font-black text-gray-400">
                                                {asset.name[0]}
                                            </div>
                                            <span className="font-bold text-white text-sm">{asset.symbol}</span>
                                        </div>
                                        <span className="font-mono text-xs text-indigo-400 font-black">${asset.price.toLocaleString()}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Amount Input */}
                    <div className="bg-gray-800/20 p-5 rounded-2xl border border-gray-800/50 hover:border-gray-700/50 transition-colors">
                        <div className="flex justify-between mb-2 px-1">
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Size (USDC)</label>
                            <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Available: 10,000.00</span>
                        </div>
                        <div className="flex items-center">
                            <input
                                type="number"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                className="w-full bg-transparent border-none p-0 text-3xl font-black text-white focus:ring-0 placeholder-gray-800 tracking-tighter"
                                placeholder="0.00"
                            />
                        </div>
                    </div>

                    {/* Leverage Slider */}
                    <div className="bg-gray-800/20 p-5 rounded-2xl border border-gray-800/50">
                        <div className="flex justify-between mb-4 px-1">
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Leverage</label>
                            <span className="text-xs font-black text-indigo-400 bg-indigo-400/10 px-2 py-0.5 rounded-lg">{leverage}X</span>
                        </div>
                        <input
                            type="range"
                            min="1"
                            max="20"
                            step="1"
                            value={leverage}
                            onChange={(e) => setLeverage(Number(e.target.value))}
                            className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 mb-2"
                        />
                        <div className="grid grid-cols-5 gap-1">
                            {[1, 5, 10, 15, 20].map(val => (
                                <button
                                    key={val}
                                    onClick={() => setLeverage(val)}
                                    className={`py-1 rounded-lg text-[10px] font-black tracking-tighter transition-all ${leverage === val ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' : 'text-gray-600 hover:text-gray-400 hover:bg-white/5'}`}
                                >
                                    {val}x
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Directional Toggle */}
                    <div className="grid grid-cols-2 gap-4">
                        <button
                            onClick={() => setIsLong(true)}
                            className={`py-5 rounded-2xl font-black text-sm uppercase tracking-widest transition-all ${isLong
                                ? 'bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.3)] ring-2 ring-emerald-500/50 animate-in zoom-in-95 duration-200'
                                : 'bg-gray-800/40 text-gray-600 grayscale opacity-40 hover:opacity-70'
                                }`}
                        >
                            Long
                        </button>
                        <button
                            onClick={() => setIsLong(false)}
                            className={`py-5 rounded-2xl font-black text-sm uppercase tracking-widest transition-all ${!isLong
                                ? 'bg-red-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.3)] ring-2 ring-red-500/50 animate-in zoom-in-95 duration-200'
                                : 'bg-gray-800/40 text-gray-600 grayscale opacity-40 hover:opacity-70'
                                }`}
                        >
                            Short
                        </button>
                    </div>

                    <button
                        onClick={() => publicKey ? setConfirming(true) : connect()}
                        disabled={!!publicKey && (!amount || parseFloat(amount) <= 0)}
                        className="w-full py-5 bg-white text-black hover:bg-indigo-400 hover:text-white disabled:opacity-20 disabled:cursor-not-allowed rounded-2xl font-black text-lg transition-all mt-4 flex justify-center items-center gap-3 uppercase tracking-widest shadow-xl"
                    >
                        {!publicKey ? (
                            <><Lock className="w-5 h-5" /> Connect Wallet</>
                        ) : (
                            'Review Trade'
                        )}
                    </button>
                </div>
            ) : (
                <div className="space-y-6 animate-in slide-in-from-right-4 duration-300 relative">
                    <div className="bg-indigo-500/5 p-6 rounded-3xl border border-indigo-500/20 shadow-inner">
                        <h3 className="text-gray-400 font-black text-[10px] uppercase tracking-[0.2em] mb-4 text-center">Execution Summary</h3>

                        <div className="space-y-4">
                            <div className="flex justify-between items-center px-2">
                                <span className="text-gray-500 text-xs font-bold">Protocol</span>
                                <span className="text-white font-black text-sm flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping" />
                                    Arcium MXE v1
                                </span>
                            </div>
                            <div className="flex justify-between items-center px-2">
                                <span className="text-gray-500 text-xs font-bold">Asset</span>
                                <span className="text-white font-black text-sm">{selectedAsset.symbol}</span>
                            </div>
                            <div className="flex justify-between items-center px-2">
                                <span className="text-gray-500 text-xs font-bold">Intent</span>
                                <span className={`font-black text-sm ${isLong ? 'text-emerald-400' : 'text-red-400'}`}>{isLong ? 'LONG' : 'SHORT'}</span>
                            </div>
                            <div className="flex justify-between items-center px-2">
                                <span className="text-gray-500 text-xs font-bold">Position Size</span>
                                <span className="text-white font-black text-sm">{amount} USDC ({leverage}x)</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-start gap-3 p-4 bg-gray-800/40 rounded-2xl border border-gray-800">
                        <Info className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                        <p className="text-[10px] text-gray-500 font-bold leading-relaxed">
                            Once confirmed, your trade details will be encrypted with AES-256 and sent to the Arcium computation network. The public ledger will only show an encrypted intent.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-2">
                        <button
                            onClick={() => setConfirming(false)}
                            className="py-4 bg-gray-800 text-gray-400 hover:bg-gray-700 rounded-2xl font-black text-sm uppercase tracking-widest transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handlePlaceOrder}
                            disabled={loading}
                            className="py-4 bg-emerald-500 hover:bg-emerald-400 text-white rounded-2xl font-black text-sm uppercase tracking-widest transition-all flex justify-center items-center shadow-lg shadow-emerald-500/20"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm Trade'}
                        </button>
                    </div>
                </div>
            )}

            {txHash && (
                <div className="mt-8 p-5 bg-emerald-500/10 border border-emerald-500/20 rounded-[1.5rem] text-center animate-in zoom-in-95 duration-500 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-2 opacity-10">
                        <ShieldCheck className="w-12 h-12 text-emerald-500" />
                    </div>
                    <p className="text-emerald-400 font-black text-xs uppercase tracking-widest mb-2">Order Shielded & Sent</p>
                    <div className="flex items-center justify-center gap-2 bg-black/40 py-2 px-3 rounded-lg border border-emerald-500/30">
                        <span className="text-[9px] font-mono text-emerald-400/70 truncate">{txHash}</span>
                    </div>
                </div>
            )}

            {/* Background decorative glow */}
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-purple-600/5 rounded-full blur-[100px] pointer-events-none" />

            <style jsx>{`
                input::-webkit-outer-spin-button,
                input::-webkit-inner-spin-button {
                    -webkit-appearance: none;
                    margin: 0;
                }
                input[type=number] {
                    -moz-appearance: textfield;
                }
            `}</style>
        </div>
    );
}
