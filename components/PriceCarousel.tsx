'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

const ASSETS = [
    { name: 'SOL', price: 142.45, change: 5.2 },
    { name: 'BTC', price: 65432.10, change: -1.4 },
    { name: 'ETH', price: 3456.78, change: 2.8 },
    { name: 'ARC', price: 1.23, change: 12.5 },
    { name: 'PYTH', price: 0.45, change: -0.8 },
    { name: 'DRIFT', price: 0.89, change: 4.2 },
];

export function PriceCarousel() {
    const [prices, setPrices] = useState(ASSETS);

    useEffect(() => {
        const interval = setInterval(() => {
            setPrices(prev => prev.map(asset => ({
                ...asset,
                price: asset.price * (1 + (Math.random() * 0.0004 - 0.0002))
            })));
        }, 2000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="w-full bg-gray-950/80 backdrop-blur-sm border-b border-gray-800/50 py-2.5 overflow-hidden whitespace-nowrap relative z-40">
            <div className="flex animate-scroll-premium hover:pause-scroll">
                {/* Loop 3 times for a truly seamless infinite experience */}
                {[...prices, ...prices, ...prices].map((asset, i) => (
                    <div key={i} className="inline-flex items-center gap-4 px-10 border-r border-gray-800/30 last:border-none">
                        <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-gray-500 tracking-tighter uppercase leading-none mb-1">{asset.name}/USDC</span>
                            <div className="flex items-center gap-3">
                                <span className="font-mono text-sm font-bold text-white tabular-nums drop-shadow-[0_0_8px_rgba(255,255,255,0.1)]">
                                    ${asset.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>
                                <span className={`text-[10px] font-black px-1.5 py-0.5 rounded flex items-center gap-0.5 transition-colors duration-500 ${asset.change >= 0
                                        ? 'text-emerald-400 bg-emerald-500/10 ring-1 ring-emerald-500/20'
                                        : 'text-red-400 bg-red-500/10 ring-1 ring-red-500/20'
                                    }`}>
                                    {asset.change >= 0 ? <TrendingUp className="w-2 h-2" /> : <TrendingDown className="w-2 h-2" />}
                                    {Math.abs(asset.change)}%
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <style jsx>{`
                @keyframes scroll-premium {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-33.333%); }
                }
                .animate-scroll-premium {
                    display: inline-flex;
                    animation: scroll-premium 40s linear infinite;
                }
                .pause-scroll:hover {
                    animation-play-state: paused;
                }
                
                /* Subtle edge masks for transparency effect */
                div::after {
                    content: "";
                    position: absolute;
                    top: 0; right: 0; bottom: 0; left: 0;
                    pointer-events: none;
                    background: linear-gradient(to right, rgb(3, 7, 18) 0%, transparent 15%, transparent 85%, rgb(3, 7, 18) 100%);
                }
            `}</style>
        </div>
    );
}
