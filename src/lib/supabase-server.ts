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

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const isServerSupabaseConfigured = Boolean(
    supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl !== 'https://your-project-ref.supabase.co'
);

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
    if (!isServerSupabaseConfigured) return null;

    try {
        const res = await fetch(
            `${supabaseUrl}/rest/v1/${table}?select=*&order=${encodeURIComponent(order)}`,
            {
                headers: {
                    apikey: supabaseAnonKey,
                    Authorization: `Bearer ${supabaseAnonKey}`,
                },
                next: { revalidate: 60 },
            }
        );
        if (!res.ok) return null;
        const data = await res.json();
        return Array.isArray(data) ? data.map(mapper) : null;
    } catch {
        return null;
    }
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
