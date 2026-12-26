'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { UserPlus, Copy, Check, Trash2, Link2, ShieldAlert, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface InviteRecord {
    id: string;
    invited_email: string;
    invited_name: string | null;
    expires_at: string;
    used_at: string | null;
    created_at: string;
    created_by_email: string | null;
}

export function AdminInvitesPanel() {
    const [loading, setLoading] = useState(true);
    const [configured, setConfigured] = useState(true);
    const [tableReady, setTableReady] = useState(true);
    const [invites, setInvites] = useState<InviteRecord[]>([]);
    const [snapshotMs, setSnapshotMs] = useState<number>(0);

    const [targetEmail, setTargetEmail] = useState('');
    const [targetName, setTargetName] = useState('');
    const [expiryHours, setExpiryHours] = useState(24);
    const [creating, setCreating] = useState(false);

    const [latestInviteUrl, setLatestInviteUrl] = useState('');
    const [latestInviteEmail, setLatestInviteEmail] = useState('');
    const [latestEmailSent, setLatestEmailSent] = useState(false);
    const [copiedUrl, setCopiedUrl] = useState(false);

    const getAuthHeaders = useCallback(async (): Promise<Record<string, string> | null> => {
        if (!isSupabaseConfigured || !supabase) return null;
        const { data } = await supabase.auth.getSession();
        const token = data?.session?.access_token;
        if (!token) return null;
        return {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        };
    }, []);

    const loadInvitesData = useCallback(async () => {
        const headers = await getAuthHeaders();
        if (!headers) {
            return { configured: false, tableReady: false, invites: [] as InviteRecord[], nowMs: Date.now() };
        }
        const res = await fetch('/api/admin/invites', { headers, cache: 'no-store' });
        const json = (await res.json()) as {
            configured?: boolean;
            tableReady?: boolean;
            invites?: InviteRecord[];
            error?: string;
        };
        if (!res.ok) {
            throw new Error(json.error || 'Failed to load admin invites');
        }
        return {
            configured: Boolean(json.configured),
            tableReady: Boolean(json.tableReady),
            invites: Array.isArray(json.invites) ? json.invites : [],
            nowMs: Date.now(),
        };
    }, [getAuthHeaders]);

    const refreshInvites = useCallback(async () => {
        try {
            const data = await loadInvitesData();
            setConfigured(data.configured);
            setTableReady(data.tableReady);
            setInvites(data.invites);
            setSnapshotMs(data.nowMs);
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Failed to load admin invites');
        } finally {
            setLoading(false);
        }
    }, [loadInvitesData]);

    useEffect(() => {
        let cancelled = false;
        loadInvitesData()
            .then((data) => {
                if (cancelled) return;
                setConfigured(data.configured);
                setTableReady(data.tableReady);
                setInvites(data.invites);
                setSnapshotMs(data.nowMs);
            })
            .catch((err) => {
                if (cancelled) return;
                toast.error(err instanceof Error ? err.message : 'Failed to load admin invites');
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [loadInvitesData]);

    const handleCreateInvite = async (e: React.FormEvent) => {
        e.preventDefault();
        if (creating) return;

        const email = targetEmail.trim().toLowerCase();
        if (!email) {
            toast.error('Enter the email address for the new admin');
            return;
        }

        const headers = await getAuthHeaders();
        if (!headers) {
            toast.error('Please sign in again to issue invite links.');
            return;
        }

        setCreating(true);
        try {
            const res = await fetch('/api/admin/invites', {
                method: 'POST',
                headers,
                body: JSON.stringify({
                    email,
                    displayName: targetName.trim(),
                    expiresInHours: expiryHours,
                }),
            });
            const json = (await res.json()) as {
                inviteUrl?: string;
                invite?: InviteRecord;
                emailSent?: boolean;
                emailError?: string;
                error?: string;
            };

            if (!res.ok || !json.inviteUrl) {
                toast.error(json.error || 'Could not generate invite link');
                return;
            }

            setLatestInviteUrl(json.inviteUrl);
            setLatestInviteEmail(email);
            setLatestEmailSent(Boolean(json.emailSent));
            setTargetEmail('');
            setTargetName('');
            if (json.emailSent) {
                toast.success(`Invite emailed to ${email}`);
            } else {
                toast.warning(json.emailError ? `Link created, email skipped: ${json.emailError}` : `One-time invite link created for ${email}`);
            }
            void refreshInvites();
        } catch {
            toast.error('Network error creating invite');
        } finally {
            setCreating(false);
        }
    };

    const handleRevokeInvite = async (id: string, email: string) => {
        const headers = await getAuthHeaders();
        if (!headers) return;

        try {
            const res = await fetch('/api/admin/invites', {
                method: 'DELETE',
                headers,
                body: JSON.stringify({ id }),
            });
            if (!res.ok) {
                toast.error('Failed to revoke invite');
                return;
            }
            setInvites((prev) => prev.filter((item) => item.id !== id));
            toast.success(`Revoked invite for ${email}`);
        } catch {
            toast.error('Network error revoking invite');
        }
    };

    const handleCopyLatest = () => {
        if (!latestInviteUrl) return;
        navigator.clipboard.writeText(latestInviteUrl);
        setCopiedUrl(true);
        toast.success('Invite link copied — send it privately!');
        setTimeout(() => setCopiedUrl(false), 2500);
    };

    return (
        <div className="space-y-8">
            <div className="p-6 md:p-8 rounded-3xl border border-black/10 dark:border-white/10 bg-card/60 backdrop-blur-xl space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                            <UserPlus size={20} className="text-primary" aria-hidden="true" />
                            Private Admin Invites
                        </h2>
                        <p className="text-xs text-muted-foreground mt-1 max-w-2xl leading-relaxed">
                            Generate an email-locked, single-use onboarding link. The invited member creates their own private password directly into Supabase Auth — keeping public signups disabled and passwords private even from you.
                        </p>
                    </div>
                </div>

                {(!configured || !tableReady) && !loading && (
                    <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs flex items-start gap-3">
                        <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                        <div className="space-y-1">
                            <p className="font-bold">One-Time Setup Required</p>
                            {!configured ? (
                                <p>
                                    Add <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code> to your Vercel / <code className="font-mono">.env.local</code> Server Environment Variables, then redeploy.
                                </p>
                            ) : (
                                <p>
                                    Run the <code className="font-mono">public.admin_invites</code> SQL snippet from <code className="font-mono">src/lib/supabase-schema.sql</code> inside your Supabase SQL Editor.
                                </p>
                            )}
                        </div>
                    </div>
                )}

                <form onSubmit={handleCreateInvite} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                    <div className="md:col-span-2">
                        <label htmlFor="invite-target-email" className="text-xs font-bold text-muted-foreground block mb-1.5">
                            Target Admin Email *
                        </label>
                        <input
                            id="invite-target-email"
                            type="email"
                            required
                            placeholder="member@acpce.ac.in"
                            value={targetEmail}
                            onChange={(e) => setTargetEmail(e.target.value)}
                            className="w-full px-4 py-2.5 min-h-[44px] rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-xs text-foreground focus:outline-none focus:border-primary"
                        />
                    </div>
                    <div>
                        <label htmlFor="invite-target-name" className="text-xs font-bold text-muted-foreground block mb-1.5">
                            Suggested Name (optional)
                        </label>
                        <input
                            id="invite-target-name"
                            type="text"
                            maxLength={80}
                            placeholder="Full Name"
                            value={targetName}
                            onChange={(e) => setTargetName(e.target.value)}
                            className="w-full px-4 py-2.5 min-h-[44px] rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-xs text-foreground focus:outline-none focus:border-primary"
                        />
                    </div>
                    <div className="flex gap-2">
                        <div className="w-28 shrink-0">
                            <label htmlFor="invite-expiry" className="text-xs font-bold text-muted-foreground block mb-1.5">
                                Expires
                            </label>
                            <select
                                id="invite-expiry"
                                value={expiryHours}
                                onChange={(e) => setExpiryHours(Number(e.target.value))}
                                className="w-full px-3 py-2.5 min-h-[44px] rounded-xl bg-white dark:bg-[#0c0919] border border-black/10 dark:border-white/10 text-xs text-foreground focus:outline-none focus:border-primary"
                            >
                                <option value={12}>12 hours</option>
                                <option value={24}>24 hours</option>
                                <option value={48}>48 hours</option>
                                <option value={168}>7 days</option>
                            </select>
                        </div>
                        <Button
                            type="submit"
                            disabled={creating || !configured || !tableReady}
                            className="flex-1 rounded-xl min-h-[44px] text-xs font-bold gap-1.5"
                        >
                            <Link2 size={14} aria-hidden="true" />
                            {creating ? 'Sending...' : 'Send Invite'}
                        </Button>
                    </div>
                </form>

                {latestInviteUrl && (
                    <div className="p-4 rounded-2xl bg-primary/10 border border-primary/30 space-y-2">
                        <div className="text-xs font-bold text-foreground">
                            {latestEmailSent
                                ? `Invite emailed to ${latestInviteEmail} (backup one-time link shown once):`
                                : `One-Time Link Ready for ${latestInviteEmail} (shown once — copy now):`}
                        </div>
                        <div className="flex items-center gap-2">
                            <input
                                type="text"
                                readOnly
                                value={latestInviteUrl}
                                aria-label="Generated one-time admin invite URL"
                                className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-black/10 dark:bg-black/40 border border-black/10 dark:border-white/10 text-xs font-mono text-foreground"
                            />
                            <Button
                                type="button"
                                size="sm"
                                variant={copiedUrl ? 'default' : 'neon'}
                                onClick={handleCopyLatest}
                                className="rounded-xl min-h-[40px] px-4 text-xs font-bold gap-1.5 shrink-0"
                            >
                                {copiedUrl ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                                {copiedUrl ? 'Copied' : 'Copy'}
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            <div className="p-6 md:p-8 rounded-3xl border border-black/10 dark:border-white/10 bg-card/60 backdrop-blur-xl space-y-4">
                <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                    <Clock size={16} className="text-primary" aria-hidden="true" />
                    Issued Invites ({invites.length})
                </h3>

                {loading ? (
                    <p className="text-xs text-muted-foreground">Loading invites...</p>
                ) : invites.length === 0 ? (
                    <p className="text-xs text-muted-foreground italic">No invite links issued yet.</p>
                ) : (
                    <div className="space-y-2.5">
                        {invites.map((inv) => {
                            const isUsed = Boolean(inv.used_at);
                            const isExpired = !isUsed && snapshotMs > 0 && new Date(inv.expires_at).getTime() <= snapshotMs;
                            const statusLabel = isUsed ? 'Completed' : isExpired ? 'Expired' : 'Pending';
                            const statusStyle = isUsed
                                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                                : isExpired
                                  ? 'bg-zinc-500/15 text-zinc-500 border-zinc-500/30'
                                  : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30';

                            return (
                                <div
                                    key={inv.id}
                                    className="p-4 rounded-2xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] flex flex-wrap items-center justify-between gap-3"
                                >
                                    <div className="min-w-0 space-y-0.5">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="text-sm font-bold text-foreground">{inv.invited_email}</span>
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${statusStyle}`}>
                                                {statusLabel}
                                            </span>
                                        </div>
                                        <div className="text-[11px] text-muted-foreground">
                                            {inv.invited_name ? `${inv.invited_name} · ` : ''}
                                            Expires {new Date(inv.expires_at).toLocaleString()}
                                        </div>
                                    </div>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => handleRevokeInvite(inv.id, inv.invited_email)}
                                        aria-label={`Delete invite for ${inv.invited_email}`}
                                        className="rounded-xl text-xs min-h-[40px] text-red-600 dark:text-red-400 hover:bg-red-500/10 gap-1"
                                    >
                                        <Trash2 size={14} aria-hidden="true" /> {isUsed ? 'Remove Log' : 'Revoke'}
                                    </Button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
