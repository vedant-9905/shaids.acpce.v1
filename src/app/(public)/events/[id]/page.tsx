import type { Metadata } from 'next';
import { EventsDetailClient } from '@/components/client-views/events-detail-client';
import { buildPageMetadata } from '@/lib/seo';
import { fetchPublicEventById } from '@/lib/supabase-server';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const { id } = await params;
    const event = await fetchPublicEventById(id);
    if (!event) {
        return buildPageMetadata({
            title: 'Event Details',
            description: 'View schedule, timings, brochure, snapshot gallery, and registration details for this departmental event at ACPCE.',
            path: `/events/${id}`,
            noIndex: true,
        });
    }
    const summary = event.description?.slice(0, 155) || 'Official departmental event organized by SHAIDS at ACPCE Navi Mumbai.';
    return buildPageMetadata({
        title: event.title,
        description: summary,
        ogDescription: summary,
        ogImage: event.image_url,
        path: `/events/${id}`,
    });
}

export default function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
    return <EventsDetailClient params={params} />;
}
