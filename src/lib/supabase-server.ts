import {
    mapEvent,
    mapHighlight,
    mapNptel,
    mapProject,
    mapResource,
    mapStaff,
    mapTeam,
    type EventItem,
    type HighlightItem,
    type NptelItem,
    type ProjectItem,
    type ResourceItem,
    type StaffMember,
    type TeamMember,
} from '@/lib/content-types';
import { isValidUUID } from '@/lib/supabase';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const isServerSupabaseConfigured = Boolean(
    supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl !== 'https://your-project-ref.supabase.co'
);

async function fetchRestJson<T>(pathAndQuery: string, revalidate = 60): Promise<T | null> {
    if (!isServerSupabaseConfigured) return null;

    try {
        const res = await fetch(`${supabaseUrl}/rest/v1/${pathAndQuery}`, {
            headers: {
                apikey: supabaseAnonKey,
                Authorization: `Bearer ${supabaseAnonKey}`,
            },
            next: { revalidate },
        });
        if (!res.ok) return null;
        return (await res.json()) as T;
    } catch {
        return null;
    }
}

/**
 * Queries a public RLS-enabled table from Next.js Server Components using ISR
 * caching (60s) so initial SSR HTML contains real database records for SEO/crawlers.
 */
async function fetchPublicRows<T>(
    table: string,
    order: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mapper: (row: Record<string, any>) => T
): Promise<T[] | null> {
    const data = await fetchRestJson<unknown[]>(`${table}?select=*&order=${encodeURIComponent(order)}`);
    return Array.isArray(data) ? data.map((r) => mapper(r as Record<string, unknown>)) : null;
}

async function fetchPublicById<T>(
    table: string,
    id: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mapper: (row: Record<string, any>) => T
): Promise<T | null> {
    if (!isValidUUID(id)) return null;
    const data = await fetchRestJson<unknown[]>(`${table}?select=*&id=eq.${encodeURIComponent(id)}&limit=1`);
    return Array.isArray(data) && data.length > 0 ? mapper(data[0] as Record<string, unknown>) : null;
}

export async function fetchPublicIds(
    table: 'events' | 'team' | 'staff' | 'resources'
): Promise<Array<{ id: string; created_at?: string }>> {
    const data = await fetchRestJson<Array<{ id: string; created_at?: string }>>(
        `${table}?select=id,created_at&limit=500`,
        300
    );
    return Array.isArray(data) ? data.filter((r) => r?.id) : [];
}

export function fetchPublicEvents(): Promise<EventItem[] | null> {
    return fetchPublicRows('events', 'created_at.desc', mapEvent);
}

export function fetchPublicTeam(): Promise<TeamMember[] | null> {
    return fetchPublicRows('team', 'created_at.asc', mapTeam);
}

export function fetchPublicStaff(): Promise<StaffMember[] | null> {
    return fetchPublicRows('staff', 'created_at.asc', mapStaff);
}

export function fetchPublicResources(): Promise<ResourceItem[] | null> {
    return fetchPublicRows('resources', 'created_at.desc', mapResource);
}

export function fetchPublicProjects(): Promise<ProjectItem[] | null> {
    return fetchPublicRows('projects', 'created_at.desc', mapProject);
}

export function fetchPublicNptel(): Promise<NptelItem[] | null> {
    return fetchPublicRows('nptel', 'created_at.desc', mapNptel);
}

export function fetchPublicHighlights(): Promise<HighlightItem[] | null> {
    return fetchPublicRows('highlights', 'created_at.desc', mapHighlight);
}

export function fetchPublicEventById(id: string): Promise<EventItem | null> {
    return fetchPublicById('events', id, mapEvent);
}

export function fetchPublicTeamById(id: string): Promise<TeamMember | null> {
    return fetchPublicById('team', id, mapTeam);
}

export function fetchPublicStaffById(id: string): Promise<StaffMember | null> {
    return fetchPublicById('staff', id, mapStaff);
}

export function fetchPublicResourceById(id: string): Promise<ResourceItem | null> {
    return fetchPublicById('resources', id, mapResource);
}
