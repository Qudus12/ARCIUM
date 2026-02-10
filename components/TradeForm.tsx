'use client';

import { useState } from 'react';
import { useConnection, useWallet } from './WalletContext';
import { encryptOrder } from '../utils/arcium';
import { Loader2, ShieldCheck, Lock } from 'lucide-react';

export function TradeForm() {
    const { connection } = useConnection();
    const { publicKey, sendTransaction } = useWallet();
    const [amount, setAmount] = useState('');
    const [leverage, setLeverage] = useState(1);
    const [isLong, setIsLong] = useState(true);
    const [loading, setLoading] = useState(false);
    const [txHash, setTxHash] = useState<string | null>(null);

    const handlePlaceOrder = async () => {
        if (!publicKey) return;
        setLoading(true);
        setTxHash(null);

        try {
            // 1. Construct the Order Intent
            const orderIntent = {
                owner: publicKey.toBase58(),
                amount: parseFloat(amount),
                leverage,
                direction: isLong ? 'Long' : 'Short',
                timestamp: Date.now(),
            };

            console.log("Original Intent:", orderIntent);

            // 2. Encrypt the Order (Simulating Arcium Client SDK)
            const encryptedData = await encryptOrder(orderIntent);
            console.log("Encrypted Intent (bytes):", encryptedData);

            // 3. Submit Transaction (Mocking the on-chain call)
            // In a real app: await program.methods.placeOrderEncrypted(encryptedData).rpc();

            // Simulating a delay for transaction
            await new Promise(resolve => setTimeout(resolve, 2000));
            setTxHash("Simulated_Transaction_Hash_Signature_12345");

        } catch (error) {
            console.error("Order failed:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-md p-6 rounded-2xl bg-gray-900 border border-gray-800 shadow-xl">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-green-400" />
                    Private Trade
                </h2>
                <div className="bg-gray-800 px-3 py-1 rounded-full text-xs text-gray-400 flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    Encrypted via Arcium
                </div>
            </div>

            {/* Position inputs */}
            <div className="space-y-4">
                <div>
                    <label className="text-sm text-gray-400 block mb-1">Amount (USDC)</label>
                    <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full bg-gray-800 border-none rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500"
                        placeholder="100.00"
                    />
                </div>

                <div>
                    <label className="text-sm text-gray-400 block mb-1">Leverage ({leverage}x)</label>
                    <input
                        type="range"
                        min="1"
                        max="20"
                        value={leverage}
                        onChange={(e) => setLeverage(Number(e.target.value))}
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                    />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <button
                        onClick={() => setIsLong(true)}
                        className={`p-3 rounded-lg font-semibold transition-colors ${isLong ? 'bg-green-500/20 text-green-400 border border-green-500/50' : 'bg-gray-800 text-gray-500'
                            }`}
                    >
                        Long
                    </button>
                    <button
                        onClick={() => setIsLong(false)}
                        className={`p-3 rounded-lg font-semibold transition-colors ${!isLong ? 'bg-red-500/20 text-red-400 border border-red-500/50' : 'bg-gray-800 text-gray-500'
                            }`}
                    >
                        Short
                    </button>
                </div>

                <button
                    onClick={handlePlaceOrder}
                    disabled={loading || !amount}
                    className="w-full py-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-bold text-white transition-all mt-4 flex justify-center items-center gap-2"
                >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Place Private Order'}
                </button>
            </div>

            {txHash && (
                <div className="mt-4 p-3 bg-green-900/20 border border-green-900 rounded-lg text-sm text-green-400 text-center">
                    Order Encrypted &amp; Submitted! <br />
                    <span className="text-xs opacity-70">Tx: {txHash}</span>
                </div>
            )}
        </div>
    );
}
