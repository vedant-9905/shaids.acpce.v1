import type { Metadata } from 'next';
import { EventsClient } from '@/components/client-views/events-client';
import { buildPageMetadata } from '@/lib/seo';
import { fetchPublicEvents } from '@/lib/supabase-server';

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
    title: 'Events & Workshops',
    description: 'Explore upcoming and completed hackathons, technical workshops, guest seminars, and flagship fests organized by the AI & DS Department at ACPCE.',
    ogDescription: 'Discover technical workshops, hackathons, seminars, and fests organized by the Department of AI & DS at ACPCE Navi Mumbai.',
    path: '/events',
});

export default async function EventsPage() {
    const initialEvents = await fetchPublicEvents();
    return <EventsClient initialEvents={initialEvents} />;
}
