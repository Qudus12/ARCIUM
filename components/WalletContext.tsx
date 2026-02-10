'use client';

import { createContext, useContext, useState, useCallback, useEffect, useMemo, ReactNode } from 'react';
import { Connection, PublicKey, Transaction, clusterApiUrl } from '@solana/web3.js';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface PhantomProvider {
    isPhantom?: boolean;
    publicKey: { toBase58(): string; toString(): string } | null;
    connect(opts?: { onlyIfTrusted?: boolean }): Promise<{ publicKey: { toBase58(): string } }>;
    disconnect(): Promise<void>;
    signTransaction(transaction: Transaction): Promise<Transaction>;
    signAllTransactions(transactions: Transaction[]): Promise<Transaction[]>;
    on(event: string, handler: (...args: unknown[]) => void): void;
    off(event: string, handler: (...args: unknown[]) => void): void;
}

interface WalletContextState {
    publicKey: PublicKey | null;
    connected: boolean;
    connecting: boolean;
    connect: () => Promise<void>;
    disconnect: () => Promise<void>;
    signTransaction: (transaction: Transaction) => Promise<Transaction>;
    sendTransaction: (transaction: Transaction, connection: Connection) => Promise<string>;
    connection: Connection;
}

/* ------------------------------------------------------------------ */
/*  Context                                                            */
/* ------------------------------------------------------------------ */

const WalletContext = createContext<WalletContextState | null>(null);

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function getProvider(): PhantomProvider | null {
    if (typeof window === 'undefined') return null;

    const anyWindow = window as unknown as Record<string, unknown>;

    // Phantom
    if (anyWindow.phantom) {
        const phantom = anyWindow.phantom as Record<string, unknown>;
        if (phantom.solana && (phantom.solana as PhantomProvider).isPhantom) {
            return phantom.solana as PhantomProvider;
        }
    }

    // Solflare or generic `window.solana`
    if (anyWindow.solana) {
        return anyWindow.solana as PhantomProvider;
    }

    return null;
}

/* ------------------------------------------------------------------ */
/*  Provider Component                                                 */
/* ------------------------------------------------------------------ */

export function WalletProvider({ children }: { children: ReactNode }) {
    const [publicKey, setPublicKey] = useState<PublicKey | null>(null);
    const [connecting, setConnecting] = useState(false);

    const connection = useMemo(
        () => new Connection(clusterApiUrl('devnet'), 'confirmed'),
        []
    );

    /* --- auto‐reconnect on mount ---------------------------------- */
    useEffect(() => {
        const provider = getProvider();
        if (!provider) return;

        // Auto-reconnect if user has previously connected
        if (localStorage.getItem('walletConnected') === 'true') {
            provider.connect({ onlyIfTrusted: true }).then(({ publicKey: pk }) => {
                setPublicKey(new PublicKey(pk.toBase58()));
            }).catch(() => {
                localStorage.removeItem('walletConnected');
            });
        }

        const handleAccountChanged = (pk: unknown) => {
            if (pk) {
                setPublicKey(new PublicKey((pk as { toBase58(): string }).toBase58()));
            } else {
                setPublicKey(null);
                localStorage.removeItem('walletConnected');
            }
        };

        const handleConnect = (pk: any) => {
            setPublicKey(new PublicKey(pk.toBase58()));
            localStorage.setItem('walletConnected', 'true');
        };

        const handleDisconnect = () => {
            setPublicKey(null);
            localStorage.removeItem('walletConnected');
        };

        provider.on('accountChanged', handleAccountChanged);
        provider.on('connect', handleConnect);
        provider.on('disconnect', handleDisconnect);

        return () => {
            provider.off('accountChanged', handleAccountChanged);
            provider.off('connect', handleConnect);
            provider.off('disconnect', handleDisconnect);
        };
    }, []);

    /* --- connect -------------------------------------------------- */
    const connect = useCallback(async () => {
        const provider = getProvider();
        if (!provider) {
            window.open('https://phantom.app/', '_blank');
            return;
        }
        try {
            setConnecting(true);
            const resp = await provider.connect();
            setPublicKey(new PublicKey(resp.publicKey.toBase58()));
            localStorage.setItem('walletConnected', 'true');
        } catch (err: unknown) {
            console.warn('Wallet connection cancelled or failed:', err);
        } finally {
            setConnecting(false);
        }
    }, []);

    /* --- disconnect ----------------------------------------------- */
    const disconnect = useCallback(async () => {
        const provider = getProvider();
        if (provider) {
            await provider.disconnect();
        }
        setPublicKey(null);
        localStorage.removeItem('walletConnected');
    }, []);

    /* --- signTransaction ------------------------------------------ */
    const signTransaction = useCallback(
        async (transaction: Transaction) => {
            const provider = getProvider();
            if (!provider) throw new Error('Wallet not connected');
            return await provider.signTransaction(transaction);
        },
        []
    );

    /* --- sendTransaction ------------------------------------------ */
    const sendTransaction = useCallback(
        async (transaction: Transaction, conn: Connection) => {
            const provider = getProvider();
            if (!provider) throw new Error('Wallet not connected');

            transaction.recentBlockhash = (await conn.getLatestBlockhash()).blockhash;
            transaction.feePayer = publicKey!;

            const signed = await provider.signTransaction(transaction);
            const signature = await conn.sendRawTransaction(signed.serialize());
            await conn.confirmTransaction(signature);
            return signature;
        },
        [publicKey]
    );

    /* --- context value -------------------------------------------- */
    const value = useMemo<WalletContextState>(
        () => ({
            publicKey,
            connected: !!publicKey,
            connecting,
            connect,
            disconnect,
            signTransaction,
            sendTransaction,
            connection,
        }),
        [publicKey, connecting, connect, disconnect, signTransaction, sendTransaction, connection]
    );

    return (
        <WalletContext.Provider value={value}>
            {children}
        </WalletContext.Provider>
    );
}

/* ------------------------------------------------------------------ */
/*  Hooks                                                              */
/* ------------------------------------------------------------------ */

export function useWallet() {
    const ctx = useContext(WalletContext);
    if (!ctx) throw new Error('useWallet must be used within <WalletProvider>');
    return ctx;
}

export function useConnection() {
    const ctx = useContext(WalletContext);
    if (!ctx) throw new Error('useConnection must be used within <WalletProvider>');
    return { connection: ctx.connection };
}

/* ------------------------------------------------------------------ */
/*  Wallet Connect Button                                              */
/* ------------------------------------------------------------------ */

export function WalletConnectButton({ className }: { className?: string }) {
    const { publicKey, connected, connecting, connect, disconnect } = useWallet();
    const [showDisconnect, setShowDisconnect] = useState(false);

    const label = connecting
        ? 'Connecting…'
        : connected
            ? `${publicKey!.toBase58().slice(0, 4)}…${publicKey!.toBase58().slice(-4)}`
            : 'Connect Wallet';

    if (connected) {
        return (
            <div className="relative group">
                <button
                    onClick={() => setShowDisconnect(!showDisconnect)}
                    className={`${className ?? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30'} flex items-center gap-2 font-bold px-6 py-2.5 rounded-xl transition-all hover:bg-indigo-600/30`}
                >
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                    {label}
                </button>

                {showDisconnect && (
                    <div className="absolute top-full right-0 mt-2 w-48 bg-gray-900 border border-gray-800 rounded-xl overflow-hidden shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-200">
                        <div className="px-4 py-3 border-b border-gray-800">
                            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Connected Wallet</p>
                            <p className="text-xs font-mono text-gray-300 truncate">{publicKey!.toBase58()}</p>
                        </div>
                        <button
                            onClick={async () => {
                                await disconnect();
                                await connect();
                                setShowDisconnect(false);
                            }}
                            className="w-full text-left px-4 py-3 text-sm text-gray-300 hover:bg-white/5 transition-colors font-medium flex items-center gap-2"
                        >
                            Change Wallet
                        </button>
                        <button
                            onClick={() => {
                                disconnect();
                                setShowDisconnect(false);
                            }}
                            className="w-full text-left px-4 py-3 text-sm text-red-400 hover:bg-red-500/10 transition-colors font-bold flex items-center gap-2"
                        >
                            Disconnect
                        </button>
                    </div>
                )}
            </div>
        );
    }

    return (
        <button
            onClick={connect}
            disabled={connecting}
            className={className ?? 'bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-6 py-2.5 rounded-xl transition-colors disabled:opacity-50 shadow-lg shadow-indigo-500/20'}
        >
            {label}
        </button>
    );
}
