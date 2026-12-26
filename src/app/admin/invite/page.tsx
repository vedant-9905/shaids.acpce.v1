'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
    ShieldCheck,
    Mail,
    User,
    Lock,
    Eye,
    EyeOff,
    CheckCircle2,
    AlertTriangle,
    ArrowRight,
    ArrowLeft,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface InviteValidationState {
    status: 'checking' | 'valid' | 'invalid' | 'completed';
    invitedEmail: string;
    invitedName: string;
    expiresAt: string;
    error: string;
}

function AdminInviteAcceptInner() {
    const searchParams = useSearchParams();
    const token = (searchParams.get('token') || '').trim();

    const [inviteState, setInviteState] = useState<InviteValidationState>({
        status: token ? 'checking' : 'invalid',
        invitedEmail: '',
        invitedName: '',
        expiresAt: '',
        error: token ? '' : 'Missing invite token. Please open the full link sent to you.',
    });

    const [displayName, setDisplayName] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!token) return;
        let cancelled = false;

        async function validateToken() {
            try {
                const res = await fetch(`/api/admin/accept-invite?token=${encodeURIComponent(token)}`, {
                    cache: 'no-store',
                });
                const json = (await res.json()) as {
                    valid?: boolean;
                    invitedEmail?: string;
                    invitedName?: string;
                    expiresAt?: string;
                    error?: string;
                };
                if (cancelled) return;
                if (res.ok && json.valid && json.invitedEmail) {
                    setInviteState({
                        status: 'valid',
                        invitedEmail: json.invitedEmail,
                        invitedName: json.invitedName || '',
                        expiresAt: json.expiresAt || '',
                        error: '',
                    });
                    if (json.invitedName) {
                        setDisplayName(json.invitedName);
                    }
                } else {
                    setInviteState({
                        status: 'invalid',
                        invitedEmail: '',
                        invitedName: '',
                        expiresAt: '',
                        error: json.error || 'This invite link is invalid, expired, or has already been used.',
                    });
                }
            } catch {
                if (cancelled) return;
                setInviteState({
                    status: 'invalid',
                    invitedEmail: '',
                    invitedName: '',
                    expiresAt: '',
                    error: 'Could not verify this invite link. Please try again shortly.',
                });
            }
        }

        void validateToken();
        return () => {
            cancelled = true;
        };
    }, [token]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (submitting || inviteState.status !== 'valid') return;

        const cleanName = displayName.trim();
        if (cleanName.length < 2 || cleanName.length > 80) {
            toast.error('Please enter your full name (2–80 characters).');
            return;
        }
        if (
            password.length < 8 ||
            !/[A-Z]/.test(password) ||
            !/[a-z]/.test(password) ||
            !/\d/.test(password) ||
            !/[^A-Za-z0-9\s]/.test(password)
        ) {
            toast.error('Use 8+ chars with uppercase, lowercase, number, and symbol.');
            return;
        }
        if (password !== confirmPassword) {
            toast.error('Passwords do not match.');
            return;
        }

        setSubmitting(true);
        try {
            const res = await fetch('/api/admin/accept-invite', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    token,
                    email: inviteState.invitedEmail,
                    displayName: cleanName,
                    password,
                }),
            });
            const json = (await res.json()) as { success?: boolean; error?: string };

            if (!res.ok || !json.success) {
                toast.error(json.error || 'Onboarding failed.');
                return;
            }

            setPassword('');
            setConfirmPassword('');
            setInviteState((prev) => ({ ...prev, status: 'completed' }));
            toast.success('Admin account created! You can now sign in.');
        } catch {
            toast.error('Network error while setting up your account.');
        } finally {
            setSubmitting(false);
        }
    };

    const hasMinLength = password.length >= 8;
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSymbol = /[^A-Za-z0-9\s]/.test(password);
    const passwordsMatch = Boolean(password) && password === confirmPassword;

    return (
        <div className="min-h-[100dvh] flex items-center justify-center px-4 py-24 relative overflow-x-clip bg-background">
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/20 rounded-full blur-[120px] pointer-events-none" aria-hidden="true" />
            <div className="absolute bottom-1/4 right-1/3 w-80 h-80 bg-secondary/20 rounded-full blur-[100px] pointer-events-none" aria-hidden="true" />

            <div className="w-full max-w-md relative z-10">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-primary/10 border border-primary/20 text-primary mb-4 shadow-[0_0_30px_rgba(139,92,246,0.2)]">
                        <ShieldCheck className="w-8 h-8" aria-hidden="true" />
                    </div>
                    <h1 className="text-3xl font-extrabold tracking-tight mb-2 text-foreground">
                        Admin <span className="text-gradient">Onboarding</span>
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Set your private SHAIDS Admin password directly with encrypted Supabase Auth.
                    </p>
                </div>

                <div className="rounded-[2.5rem] border border-black/10 dark:border-white/10 bg-white/90 dark:bg-black/40 backdrop-blur-2xl p-8 shadow-2xl">
                    {inviteState.status === 'checking' && (
                        <div className="py-10 flex flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
                            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" aria-hidden="true" />
                            <span>Verifying your one-time invite link...</span>
                        </div>
                    )}

                    {inviteState.status === 'invalid' && (
                        <div className="py-6 text-center space-y-4">
                            <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 mx-auto flex items-center justify-center">
                                <AlertTriangle className="w-6 h-6" aria-hidden="true" />
                            </div>
                            <h2 className="text-lg font-bold text-foreground">Invite Unavailable</h2>
                            <p className="text-xs text-muted-foreground leading-relaxed">{inviteState.error}</p>
                            <div className="pt-2">
                                <Button asChild variant="outline" className="rounded-full min-h-[44px] px-6 text-xs font-bold">
                                    <Link href="/admin/login">Go to Admin Sign In</Link>
                                </Button>
                            </div>
                        </div>
                    )}

                    {inviteState.status === 'completed' && (
                        <div className="py-6 text-center space-y-4">
                            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 mx-auto flex items-center justify-center">
                                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                            </div>
                            <h2 className="text-xl font-bold text-foreground">Account Ready</h2>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                Your password has been saved securely for <span className="font-semibold text-foreground">{inviteState.invitedEmail}</span>. No administrator can view your password.
                            </p>
                            <div className="pt-2">
                                <Button asChild variant="neon" className="w-full rounded-2xl h-12 text-sm font-bold gap-2">
                                    <Link href="/admin/login">
                                        Sign In to Admin Panel <ArrowRight className="w-4 h-4" aria-hidden="true" />
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    )}

                    {inviteState.status === 'valid' && (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-1.5">
                                <label htmlFor="invite-email" className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                                    Locked Email Address
                                </label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                                    <input
                                        id="invite-email"
                                        type="email"
                                        readOnly
                                        value={inviteState.invitedEmail}
                                        className="w-full pl-11 pr-4 py-3 rounded-2xl bg-black/10 dark:bg-white/10 border border-black/10 dark:border-white/10 text-foreground/80 text-sm cursor-not-allowed"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="invite-name" className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                                    Your Full Name *
                                </label>
                                <div className="relative">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                                    <input
                                        id="invite-name"
                                        type="text"
                                        required
                                        minLength={2}
                                        maxLength={80}
                                        autoComplete="name"
                                        placeholder="e.g., Atharva Mule"
                                        value={displayName}
                                        onChange={(e) => setDisplayName(e.target.value)}
                                        className="w-full pl-11 pr-4 py-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:border-primary transition-colors"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="invite-password" className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                                    Create Private Password *
                                </label>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                                    <input
                                        id="invite-password"
                                        type={showPassword ? 'text' : 'password'}
                                        required
                                        minLength={8}
                                        maxLength={128}
                                        autoComplete="new-password"
                                        placeholder="Min 8 chars (A-z, 0-9, symbol)"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full pl-11 pr-12 py-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:border-primary transition-colors"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 min-w-[40px] min-h-[40px] flex items-center justify-center text-muted-foreground hover:text-foreground rounded-xl"
                                    >
                                        {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="invite-confirm" className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                                    Confirm Password *
                                </label>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                                    <input
                                        id="invite-confirm"
                                        type={showPassword ? 'text' : 'password'}
                                        required
                                        minLength={8}
                                        maxLength={128}
                                        autoComplete="new-password"
                                        placeholder="Re-enter password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="w-full pl-11 pr-4 py-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:border-primary transition-colors"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-2 text-[11px] pt-1">
                                {[
                                    { label: '8+ chars', ok: hasMinLength },
                                    { label: 'Uppercase', ok: hasUpper },
                                    { label: 'Lowercase', ok: hasLower },
                                    { label: 'Number', ok: hasNumber },
                                    { label: 'Symbol', ok: hasSymbol },
                                    { label: 'Match', ok: passwordsMatch },
                                ].map((rule) => (
                                    <span
                                        key={rule.label}
                                        className={`px-2.5 py-1 rounded-full border ${rule.ok ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400' : 'bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 text-muted-foreground'}`}
                                    >
                                        {rule.label}
                                    </span>
                                ))}
                            </div>

                            <Button
                                type="submit"
                                disabled={submitting}
                                variant="neon"
                                className="w-full rounded-2xl h-12 text-sm font-bold gap-2 mt-2 shadow-lg shadow-primary/20"
                            >
                                {submitting ? 'Creating Account...' : 'Create My Admin Account'}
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

export default function AdminInviteAcceptPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-[100dvh] flex items-center justify-center bg-background text-sm text-muted-foreground">
                    Loading onboarding form...
                </div>
            }
        >
            <AdminInviteAcceptInner />
        </Suspense>
    );
}
