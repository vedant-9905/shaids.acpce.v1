import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { createClient, type User } from '@supabase/supabase-js';

if (typeof window !== 'undefined') {
    throw new Error('src/lib/supabase-admin.ts must never be imported in browser bundles.');
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

export const isAdminServiceConfigured = (): boolean =>
    Boolean(
        supabaseUrl &&
        supabaseAnonKey &&
        serviceRoleKey &&
        supabaseUrl !== 'https://your-project-ref.supabase.co'
    );

export const isAnonAuthConfigured = (): boolean =>
    Boolean(
        supabaseUrl &&
        supabaseAnonKey &&
        supabaseUrl !== 'https://your-project-ref.supabase.co'
    );

export function getSupabaseAdmin() {
    if (!isAdminServiceConfigured()) {
        throw new Error('Server service role credentials are not configured.');
    }
    return createClient(supabaseUrl, serviceRoleKey, {
        auth: {
            persistSession: false,
            autoRefreshToken: false,
        },
    });
}

export function generateInviteToken(): string {
    return crypto.randomBytes(32).toString('base64url');
}

export function hashInviteToken(rawToken: string): string {
    return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function noStoreJson<T>(data: T, status = 200): NextResponse<T> {
    return NextResponse.json(data, {
        status,
        headers: {
            'Cache-Control': 'no-store, no-cache, must-revalidate, private',
        },
    });
}

/**
 * Verifies Origin header matches the request host when present (CSRF defense-in-depth).
 */
export function isSameOriginRequest(request: Request): boolean {
    const origin = request.headers.get('origin');
    if (!origin) return true;
    try {
        const originHost = new URL(origin).host.toLowerCase();
        const requestHost = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '')
            .split(',')[0]
            ?.trim()
            .toLowerCase();
        if (!requestHost) return false;
        return originHost === requestHost;
    } catch {
        return false;
    }
}

/**
 * Parses JSON request bodies strictly within a byte cap (default 8 KB) to
 * prevent memory-exhaustion payloads on API routes.
 */
export async function parseBoundedJson(
    request: Request,
    maxBytes = 8192
): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; status: number; error: string }> {
    const contentLength = Number(request.headers.get('content-length') || '0');
    if (contentLength > maxBytes) {
        return { ok: false, status: 413, error: 'Request payload is too large.' };
    }
    try {
        const text = await request.text();
        if (!text || Buffer.byteLength(text, 'utf8') > maxBytes) {
            return { ok: false, status: text ? 413 : 400, error: text ? 'Request payload is too large.' : 'Empty request body.' };
        }
        const parsed: unknown = JSON.parse(text);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            return { ok: false, status: 400, error: 'Invalid JSON request payload.' };
        }
        return { ok: true, data: parsed as Record<string, unknown> };
    } catch {
        return { ok: false, status: 400, error: 'Invalid JSON request body.' };
    }
}

export function getClientIp(request: Request): string {
    const forwarded = request.headers.get('x-forwarded-for');
    if (forwarded) {
        const first = forwarded.split(',')[0]?.trim();
        if (first) return first;
    }
    return request.headers.get('x-real-ip')?.trim() || 'unknown';
}

const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>();

/**
 * Best-effort sliding-window rate limiter for API routes (cleaned periodically).
 */
export function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
    const now = Date.now();
    if (rateLimitBuckets.size > 500) {
        for (const [k, v] of rateLimitBuckets.entries()) {
            if (v.resetAt <= now) rateLimitBuckets.delete(k);
        }
    }

    const existing = rateLimitBuckets.get(key);
    if (!existing || existing.resetAt <= now) {
        rateLimitBuckets.set(key, { count: 1, resetAt: now + windowMs });
        return true;
    }

    if (existing.count >= maxRequests) {
        return false;
    }
    existing.count += 1;
    return true;
}

function readJwtAal(jwt: string): string | null {
    try {
        const parts = jwt.split('.');
        if (parts.length !== 3) return null;
        const decoded = Buffer.from(parts[1], 'base64url').toString('utf8');
        const payload = JSON.parse(decoded) as { aal?: unknown };
        return typeof payload.aal === 'string' ? payload.aal : null;
    } catch {
        return null;
    }
}

export type VerifiedCaller =
    | { ok: true; user: User; serviceReady: boolean }
    | { ok: false; status: number; error: string };

/**
 * Verifies Authorization Bearer JWT against Supabase Auth on the server
 * and rejects AAL1 sessions if the user has an enrolled verified TOTP factor.
 */
export async function verifyAdminBearer(request: Request): Promise<VerifiedCaller> {
    if (!isAnonAuthConfigured()) {
        return { ok: false, status: 503, error: 'Authentication service is not configured.' };
    }

    const authHeader = request.headers.get('authorization') || '';
    const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
    const jwt = match?.[1]?.trim();
    if (!jwt) {
        return { ok: false, status: 401, error: 'Missing bearer authorization token.' };
    }

    const serviceReady = isAdminServiceConfigured();
    const verifier = serviceReady
        ? getSupabaseAdmin()
        : createClient(supabaseUrl, supabaseAnonKey, {
              auth: { persistSession: false, autoRefreshToken: false },
          });

    const { data, error } = await verifier.auth.getUser(jwt);
    if (error || !data?.user) {
        return { ok: false, status: 401, error: 'Session is invalid or expired.' };
    }

    const hasVerifiedMfa = Boolean(data.user.factors?.some((f) => f.status === 'verified'));
    if (hasVerifiedMfa && readJwtAal(jwt) !== 'aal2') {
        return { ok: false, status: 403, error: 'Two-factor verification required.' };
    }

    return { ok: true, user: data.user, serviceReady };
}
