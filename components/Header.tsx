'use client';

import { WalletConnectButton } from './WalletContext';
import { Ghost } from 'lucide-react';

export function Header() {
    return (
        <header className="w-full flex items-center justify-between px-8 py-6 border-b border-gray-800 bg-gray-950/50 backdrop-blur-md sticky top-0 z-50">
            <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                    <Ghost className="text-white w-6 h-6" />
                </div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                    Arcium Perps
                </h1>
            </div>
            <WalletConnectButton className="bg-indigo-600 hover:bg-indigo-500 rounded-xl font-bold px-6 py-2.5 text-white transition-colors" />
        </header>
    );
}
