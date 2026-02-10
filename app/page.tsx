'use client';

import { Header } from '@/components/Header';
import { TradeForm } from '@/components/TradeForm';
import { PriceCarousel } from '@/components/PriceCarousel';
import { PositionsTable } from '@/components/PositionsTable';
import { Shield, Lock, EyeOff, Zap } from 'lucide-react';

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-950 text-white selection:bg-indigo-500/30 overflow-x-hidden">
      <Header />
      <PriceCarousel />

      <div className="container mx-auto px-4 py-12 flex flex-col items-center">

        <div className="flex flex-col lg:flex-row gap-12 items-start justify-center w-full max-w-6xl">
          {/* Left Side: Explainer */}
          <div className="flex-1 space-y-8 mt-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-900/30 border border-indigo-500/30 text-indigo-400 text-sm font-medium">
              <Zap className="w-4 h-4" />
              Powered by Arcium Confidential Computing
            </div>

            <h1 className="text-5xl font-extrabold leading-tight">
              The First <span className="text-indigo-500">Confidential</span> <br />
              Perpetual Exchange
            </h1>

            <p className="text-lg text-gray-400 max-w-xl leading-relaxed">
              Trade with full privacy. Your order size, leverage, and liquidation price remain encrypted until settlement. Stop front-running and copy-trading dead in their tracks.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
              <FeatureCard
                icon={<Shield className="w-6 h-6 text-emerald-400" />}
                title="Encrypted Intent"
                desc="Your orders are encrypted client-side. Nodes process them without seeing the details."
              />
              <FeatureCard
                icon={<EyeOff className="w-6 h-6 text-purple-400" />}
                title="No Front-Running"
                desc="MEV bots can't reorder your transactions because they can't read your trade."
              />
              <FeatureCard
                icon={<Lock className="w-6 h-6 text-blue-400" />}
                title="Private Liquidity"
                desc="Deep liquidity pools that don't reveal trader positioning."
              />
              <FeatureCard
                icon={<Zap className="w-6 h-6 text-amber-400" />}
                title="Fast Settlement"
                desc="On-chain settlement with off-chain confidential execution."
              />
            </div>
          </div>

          {/* Right Side: App Interface */}
          <div className="relative w-full max-w-md shrink-0">
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl blur opacity-20"></div>
            <TradeForm />
          </div>
        </div>

        {/* Bottom Section: Positions */}
        <PositionsTable />

      </div>
    </main>
  );
}

function FeatureCard({ icon, title, desc }: { icon: any, title: string, desc: string }) {
  return (
    <div className="p-4 rounded-xl bg-gray-900/50 border border-gray-800 hover:border-gray-700 transition-colors">
      <div className="mb-3">{icon}</div>
      <h3 className="font-bold text-lg mb-1">{title}</h3>
      <p className="text-sm text-gray-400">{desc}</p>
    </div>
  );
}
