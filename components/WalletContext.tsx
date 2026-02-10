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

        // Try eager / silent connect
        provider.connect({ onlyIfTrusted: true }).then(({ publicKey: pk }) => {
            setPublicKey(new PublicKey(pk.toBase58()));
        }).catch(() => { /* user hasn't granted permission yet – that's fine */ });

        const handleAccountChanged = (pk: unknown) => {
            if (pk) {
                setPublicKey(new PublicKey((pk as { toBase58(): string }).toBase58()));
            } else {
                setPublicKey(null);
            }
        };

        provider.on('accountChanged', handleAccountChanged);

        return () => {
            provider.off('accountChanged', handleAccountChanged);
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
        } catch (err: unknown) {
            // User rejected the connection request — this is intentional, not an error.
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
    }, []);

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
            sendTransaction,
            connection,
        }),
        [publicKey, connecting, connect, disconnect, sendTransaction, connection]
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

    const label = connecting
        ? 'Connecting…'
        : connected
            ? `${publicKey!.toBase58().slice(0, 4)}…${publicKey!.toBase58().slice(-4)}`
            : 'Connect Wallet';

    return (
        <button
            onClick={connected ? disconnect : connect}
            disabled={connecting}
            className={className ?? 'bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-6 py-2.5 rounded-xl transition-colors disabled:opacity-50'}
        >
            {label}
        </button>
    );
}
