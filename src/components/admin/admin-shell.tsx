'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, isSupabaseConfigured, clearAuthStorage } from '@/lib/supabase';
import Link from 'next/link';
import { Shield, LogOut, ExternalLink, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const INACTIVITY_TIMEOUT_MS = 3 * 60 * 1000; // 3 minutes

export function AdminShell({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const [authenticated, setAuthenticated] = useState<boolean | null>(null);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);
    const hasVerifiedRef = useRef(false);
    const loggedOutRef = useRef(false);

    const revokeSessionNow = useCallback(() => {
        if (loggedOutRef.current) return;
        loggedOutRef.current = true;
        clearAuthStorage();
        if (supabase) {
            void supabase.auth.signOut({ scope: 'global' }).catch(() => {});
        }
    }, []);

    const handleLogout = useCallback((isAuto = false) => {
        revokeSessionNow();
        setAuthenticated(false);
        if (isAuto) {
            toast.warning('Session expired — please sign in again');
        } else {
            toast.info('Signed out');
        }
        router.replace('/admin/login');
    }, [revokeSessionNow, router]);

    const resetTimer = useCallback(() => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(() => {
            handleLogout(true);
        }, INACTIVITY_TIMEOUT_MS);
    }, [handleLogout]);

    useEffect(() => {
        let cancelled = false;

        async function checkAuth() {
            let isUserAuthenticated = false;

            if (isSupabaseConfigured && supabase) {
                // Hard JWT verification: verify token isn't expired, server user is valid,
                // and any enrolled 2FA (AAL2) requirement has been satisfied.
                try {
                    const [{ data: sessionData }, userRes, { data: aalData }] = await Promise.all([
                        supabase.auth.getSession().catch(() => ({ data: { session: null } })),
                        Promise.race([
                            supabase.auth.getUser().catch(() => ({ data: { user: null }, error: null })),
                            new Promise<{ data: { user: null }; error: null }>((resolve) =>
                                setTimeout(() => resolve({ data: { user: null }, error: null }), 5000)
                            ),
                        ]),
                        supabase.auth.mfa.getAuthenticatorAssuranceLevel().catch(() => ({ data: null })),
                    ]);
                    const expiresAtMs = (sessionData?.session?.expires_at ?? 0) * 1000;
                    const isTokenFresh = expiresAtMs > Date.now();
                    const isMfaSatisfied = !aalData || aalData.nextLevel !== 'aal2' || aalData.currentLevel === 'aal2';
                    if (isTokenFresh && isMfaSatisfied && userRes?.data?.user && !userRes.error) {
                        isUserAuthenticated = true;
                    } else {
                        clearAuthStorage();
                        void supabase.auth.signOut({ scope: 'global' }).catch(() => {});
                    }
                } catch (err) {
                    console.warn('Supabase auth user verification failed:', err);
                    clearAuthStorage();
                }
            } else if (process.env.NODE_ENV !== 'production') {
                // Local dev demo mode fallback when Supabase env vars are absent
                const localSession = sessionStorage.getItem('shaids_admin_session');
                if (localSession) {
                    try {
                        const parsed = JSON.parse(localSession);
                        if (parsed && parsed.authenticated) {
                            isUserAuthenticated = true;
                        }
                    } catch {
                        clearAuthStorage();
                    }
                }
            }

            if (cancelled) return;
            if (isUserAuthenticated) {
                hasVerifiedRef.current = true;
                loggedOutRef.current = false;
            }
            setAuthenticated(isUserAuthenticated);
            if (!isUserAuthenticated) {
                router.replace('/admin/login');
            }
        }

        checkAuth();

        let authListener: { data: { subscription: { unsubscribe: () => void } } } | null = null;
        if (isSupabaseConfigured && supabase) {
            authListener = supabase.auth.onAuthStateChange((_event, session) => {
                if (cancelled) return;
                const active = Boolean(session?.user);
                setAuthenticated(active);
                if (!active) {
                    clearAuthStorage();
                    router.replace('/admin/login');
                }
            });
        }

        // Immediate logout when closing tab / reloading / leaving domain
        const handlePageHide = () => {
            if (hasVerifiedRef.current) {
                revokeSessionNow();
            }
        };
        window.addEventListener('pagehide', handlePageHide);

        return () => {
            cancelled = true;
            window.removeEventListener('pagehide', handlePageHide);
            authListener?.data.subscription.unsubscribe();
            // Immediate logout on in-app navigation away from /admin (e.g. clicking navbar or Back)
            if (
                hasVerifiedRef.current &&
                typeof window !== 'undefined' &&
                !window.location.pathname.startsWith('/admin')
            ) {
                revokeSessionNow();
            }
        };
    }, [revokeSessionNow, router]);

    useEffect(() => {
        if (authenticated === true) {
            resetTimer();

            const activityEvents = ['mousemove', 'keydown', 'mousedown', 'touchstart', 'scroll'];
            const handleUserActivity = () => resetTimer();

            activityEvents.forEach(evt => window.addEventListener(evt, handleUserActivity, { passive: true }));

            return () => {
                if (timeoutRef.current) clearTimeout(timeoutRef.current);
                activityEvents.forEach(evt => window.removeEventListener(evt, handleUserActivity));
            };
        }
    }, [authenticated, resetTimer]);

    if (authenticated !== true) {
        return (
            <div className="min-h-[100dvh] flex items-center justify-center bg-background text-muted-foreground text-sm">
                <div className="flex items-center gap-3">
                    <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" aria-hidden="true" />
                    <span>{authenticated === false ? 'Redirecting to Admin Login...' : 'Checking Admin Session...'}</span>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-[100dvh] bg-background text-foreground flex flex-col pt-24 md:pt-28">
            {/* Top Admin Sub-Header Bar (uses landmark-safe region inside RootLayout <main>) */}
            <div className="w-full px-4 mb-6 z-30">
                <div
                    role="region"
                    aria-label="Admin dashboard controls"
                    className="container mx-auto rounded-full bg-white/90 dark:bg-[#0c0919]/80 backdrop-blur-3xl border border-black/10 dark:border-white/10 shadow-lg dark:shadow-[0_8px_32px_rgba(0,0,0,0.5)] px-6 py-3 flex flex-wrap items-center justify-between gap-3 transition-all"
                >
                    <div className="flex items-center gap-4 min-w-0">
                        <Link href="/admin" className="flex items-center gap-2.5 font-bold text-base md:text-lg min-w-0">
                            <div className="p-1.5 rounded-xl bg-primary/10 border border-primary/20 text-primary shrink-0">
                                <Shield size={18} aria-hidden="true" />
                            </div>
                            <span className="truncate">SHAIDS <span className="text-primary">Admin Panel</span></span>
                        </Link>

                        <div className="hidden md:flex items-center gap-3 ml-2">
                            <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 font-bold uppercase tracking-wider text-[10px]">
                                {isSupabaseConfigured ? 'Connected to Supabase DB' : 'Local Storage Mode'}
                            </span>
                            <span className="flex items-center gap-1 text-[11px] text-muted-foreground font-medium bg-black/5 dark:bg-white/5 px-2.5 py-1 rounded-full border border-black/5 dark:border-white/5">
                                <Lock size={12} className="text-amber-600 dark:text-amber-400" aria-hidden="true" /> Hard JWT · Auto-logout on leave
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                        <Button variant="outline" size="sm" className="rounded-full text-xs gap-1.5 min-h-[40px] border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 hover:bg-black/10 hover:dark:bg-white/10" asChild>
                            <Link href="/" target="_blank" rel="noopener noreferrer">
                                <ExternalLink size={14} aria-hidden="true" /> View Live Site
                            </Link>
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleLogout(false)} className="rounded-full text-xs gap-1.5 min-h-[40px] text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-500/10">
                            <LogOut size={14} aria-hidden="true" /> Sign Out
                        </Button>
                    </div>
                </div>
            </div>

            {/* Main Admin Body */}
            <div className="flex-1 px-4 max-w-7xl w-full mx-auto min-w-0">
                {children}
            </div>
        </div>
    );
}

