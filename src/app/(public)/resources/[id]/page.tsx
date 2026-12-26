import type { Metadata } from 'next';
import { ResourceDetailClient } from '@/components/client-views/resource-detail-client';
import { buildPageMetadata } from '@/lib/seo';
import { fetchPublicResourceById } from '@/lib/supabase-server';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const { id } = await params;
    const resource = await fetchPublicResourceById(id);
    if (!resource) {
        return buildPageMetadata({
            title: 'Resource Details',
            description: 'View study material details, download links, and curated tools for AI & DS students at ACPCE.',
            path: `/resources/${id}`,
            noIndex: true,
        });
    }
    const desc = resource.description?.slice(0, 155) || 'Curated technical study resource from Department of AI & DS, ACPCE.';
    return buildPageMetadata({
        title: resource.title,
        description: desc,
        ogDescription: desc,
        path: `/resources/${id}`,
    });
}

export default function ResourceDetailPage({ params }: { params: Promise<{ id: string }> }) {
    return <ResourceDetailClient params={params} />;
}
