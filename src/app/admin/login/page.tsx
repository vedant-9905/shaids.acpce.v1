'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase, isSupabaseConfigured, clearAuthStorage } from '@/lib/supabase';
import { isValidEmail } from '@/lib/utils';
import { Lock, Mail, Shield, ArrowRight, Sparkles, ArrowLeft, KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function AdminLoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [failedAttempts, setFailedAttempts] = useState(0);
    const [lockedUntil, setLockedUntil] = useState<number>(0);
    const [mfaFactorId, setMfaFactorId] = useState<string | null>(null);
    const [mfaCode, setMfaCode] = useState('');

    // Ensure visiting /admin/login always starts with a clean auth state
    useEffect(() => {
        clearAuthStorage();
        if (isSupabaseConfigured && supabase) {
            void supabase.auth.signOut({ scope: 'local' }).catch(() => {});
        }
    }, []);

    const performLocalAuth = (normalizedEmail: string) => {
        if (isSupabaseConfigured || process.env.NODE_ENV === 'production') {
            toast.error('Authentication service is unavailable. Please configure Supabase Auth or try again shortly.');
            return;
        }
        if (password.length >= 4) {
            sessionStorage.setItem('shaids_admin_session', JSON.stringify({ email: normalizedEmail, authenticated: true }));
            toast.success('Admin Session authenticated (Local Dev Mode)');
            router.push('/admin');
        } else {
            toast.error('Password must be at least 4 characters for local demo mode');
        }
    };

    const registerFailedAttempt = (customMessage?: string) => {
        const nextCount = failedAttempts + 1;
        setFailedAttempts(nextCount);
        if (nextCount >= 5) {
            const penaltyMs = Math.min(120_000, 15_000 * 2 ** (nextCount - 5));
            setLockedUntil(Date.now() + penaltyMs);
            toast.error(`Too many failed attempts. Please wait ${Math.ceil(penaltyMs / 1000)}s before retrying.`);
        } else {
            toast.error(customMessage || 'Invalid email or password.');
        }
    };

    const completeLogin = (normalizedEmail: string) => {
        setFailedAttempts(0);
        setLockedUntil(0);
        setMfaFactorId(null);
        setMfaCode('');
        sessionStorage.setItem('shaids_admin_session', JSON.stringify({ email: normalizedEmail, authenticated: true }));
        toast.success('Successfully logged in as Admin!');
        router.push('/admin');
    };

    const handleMfaVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        if (loading || !mfaFactorId || !supabase) return;

        const remainingMs = lockedUntil - Date.now();
        if (remainingMs > 0) {
            toast.error(`Too many attempts. Try again in ${Math.ceil(remainingMs / 1000)}s.`);
            return;
        }

        const sanitizedCode = mfaCode.replace(/\s+/g, '');
        if (!/^\d{6}$/.test(sanitizedCode)) {
            toast.error('Enter the 6-digit code from your authenticator app');
            return;
        }

        setLoading(true);
        try {
            const { error } = await supabase.auth.mfa.challengeAndVerify({
                factorId: mfaFactorId,
                code: sanitizedCode,
            });
            if (error) {
                registerFailedAttempt('Invalid verification code.');
                return;
            }
            completeLogin(email.trim());
        } finally {
            setLoading(false);
        }
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (loading) return;

        const remainingMs = lockedUntil - Date.now();
        if (remainingMs > 0) {
            toast.error(`Too many attempts. Try again in ${Math.ceil(remainingMs / 1000)}s.`);
            return;
        }

        const normalizedEmail = email.trim();
        if (!normalizedEmail || !password) {
            toast.error('Please fill in both email and password');
            return;
        }

        if (!isValidEmail(normalizedEmail)) {
            toast.error('Please enter a valid email address');
            return;
        }

        setLoading(true);
        try {
            if (isSupabaseConfigured && supabase) {
                try {
                    const { data, error } = await supabase.auth.signInWithPassword({
                        email: normalizedEmail,
                        password,
                    });

                    if (!error && data.session) {
                        const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel().catch(() => ({ data: null }));
                        if (aal?.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') {
                            const { data: factors } = await supabase.auth.mfa.listFactors().catch(() => ({ data: null }));
                            const verifiedTotp = factors?.totp?.find((f) => f.status === 'verified');
                            if (verifiedTotp) {
                                setMfaFactorId(verifiedTotp.id);
                                toast.info('Enter your 2FA authenticator code to continue.');
                                return;
                            }
                            clearAuthStorage();
                            void supabase.auth.signOut({ scope: 'global' }).catch(() => {});
                            toast.error('Two-factor authentication could not be verified.');
                            return;
                        }
                        completeLogin(normalizedEmail);
                        return;
                    }

                    if (error && (error.message.includes('fetch') || error.message.includes('Network') || error.status === 0)) {
                        console.warn('Supabase authentication unreachable.');
                        performLocalAuth(normalizedEmail);
                    } else {
                        registerFailedAttempt();
                    }
                } catch (err: unknown) {
                    console.warn('Supabase auth network error:', err);
                    performLocalAuth(normalizedEmail);
                }
            } else {
                performLocalAuth(normalizedEmail);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[100dvh] flex items-center justify-center px-4 py-24 relative overflow-x-clip bg-background">
            {/* Background Glow Orbs */}
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/20 rounded-full blur-[120px] pointer-events-none" aria-hidden="true" />
            <div className="absolute bottom-1/4 left-1/3 w-80 h-80 bg-secondary/20 rounded-full blur-[100px] pointer-events-none" aria-hidden="true" />

            <div className="w-full max-w-md relative z-10">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-primary/10 border border-primary/20 text-primary mb-4 shadow-[0_0_30px_rgba(139,92,246,0.2)]">
                        <Shield className="w-8 h-8" aria-hidden="true" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-2 text-foreground">
                        Admin <span className="text-gradient">Portal</span>
                    </h1>
                    <p className="text-sm text-muted-foreground mx-auto">
                        Sign in to manage SHAIDS website content, events, team &amp; staff.
                    </p>
                </div>

                {!isSupabaseConfigured && process.env.NODE_ENV !== 'production' && (
                    <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs flex items-start gap-3">
                        <Sparkles className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                        <div>
                            <span className="font-bold">Local Demo Mode Active:</span> You can sign in using any email &amp; password (min 4 chars). To use Supabase, add <code>NEXT_PUBLIC_SUPABASE_URL</code> to <code>.env.local</code>.
                        </div>
                    </div>
                )}

                <div className="rounded-[2.5rem] border border-black/10 dark:border-white/10 bg-white/90 dark:bg-black/40 backdrop-blur-2xl p-8 shadow-2xl relative overflow-hidden">
                    {mfaFactorId ? (
                        <form onSubmit={handleMfaVerify} className="space-y-5">
                            <div className="space-y-2">
                                <label htmlFor="admin-mfa-code" className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                                    2FA Authenticator Code
                                </label>
                                <div className="relative">
                                    <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                                    <input
                                        id="admin-mfa-code"
                                        type="text"
                                        inputMode="numeric"
                                        pattern="\d{6}"
                                        maxLength={6}
                                        required
                                        autoComplete="one-time-code"
                                        placeholder="000000"
                                        value={mfaCode}
                                        onChange={(e) => setMfaCode(e.target.value)}
                                        className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-foreground placeholder:text-muted-foreground text-sm tracking-[0.25em] font-mono focus:outline-none focus:border-primary transition-colors"
                                    />
                                </div>
                            </div>

                            <Button
                                type="submit"
                                disabled={loading}
                                variant="neon"
                                className="w-full rounded-2xl h-12 text-sm font-bold gap-2 mt-2 shadow-lg shadow-primary/20"
                            >
                                {loading ? 'Verifying Code...' : 'Verify & Sign In'}
                                <ArrowRight className="w-4 h-4" aria-hidden="true" />
                            </Button>

                            <button
                                type="button"
                                onClick={() => {
                                    setMfaFactorId(null);
                                    setMfaCode('');
                                    clearAuthStorage();
                                    if (supabase) void supabase.auth.signOut({ scope: 'local' }).catch(() => {});
                                }}
                                className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors py-2 min-h-[44px]"
                            >
                                Cancel &amp; use another account
                            </button>
                        </form>
                    ) : (
                    <form onSubmit={handleLogin} className="space-y-5">
                        <div className="space-y-2">
                            <label htmlFor="admin-email" className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                                Admin Email
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                                <input
                                    id="admin-email"
                                    type="email"
                                    required
                                    autoComplete="email"
                                    placeholder="admin@acpce.ac.in"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:border-primary transition-colors"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="admin-password" className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                                Password
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                                <input
                                    id="admin-password"
                                    type="password"
                                    required
                                    autoComplete="current-password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:border-primary transition-colors"
                                />
                            </div>
                        </div>

                        <Button
                            type="submit"
                            disabled={loading}
                            variant="neon"
                            className="w-full rounded-2xl h-12 text-sm font-bold gap-2 mt-2 shadow-lg shadow-primary/20"
                        >
                            {loading ? 'Authenticating...' : 'Sign In to Dashboard'}
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </Button>
                    </form>
                    )}
                </div>

                <div className="text-center mt-6">
                    <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary transition-colors py-2">
                        <ArrowLeft size={14} aria-hidden="true" />
                        Back to SHAIDS Portal
                    </Link>
                </div>
            </div>
        </div>
    );
}
