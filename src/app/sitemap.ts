import { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';
import { fetchPublicIds } from '@/lib/supabase-server';

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const routes = [
        '',
        '/about/overview',
        '/about/messages',
        '/about/achievements',
        '/about/achievements/highlights',
        '/about/achievements/nptel',
        '/about/achievements/projects',
        '/events',
        '/events/fests/vectors',
        '/events/fests/kurukshetra',
        '/events/fests/rhythms',
        '/resources',
        '/team',
        '/staff',
        '/privacy',
        '/terms',
    ];

    const staticEntries: MetadataRoute.Sitemap = routes.map((route) => ({
        url: `${SITE_URL}${route}`,
        lastModified: new Date(),
        changeFrequency: route === '' || route === '/events' ? 'weekly' : 'monthly',
        priority: route === '' ? 1.0 : route.startsWith('/events') ? 0.9 : 0.8,
    }));

    const [eventIds, teamIds, staffIds, resourceIds] = await Promise.all([
        fetchPublicIds('events'),
        fetchPublicIds('team'),
        fetchPublicIds('staff'),
        fetchPublicIds('resources'),
    ]);

    const toDynamic = (
        prefix: string,
        rows: Array<{ id: string; created_at?: string }>,
        priority: number
    ): MetadataRoute.Sitemap =>
        rows.map((row) => ({
            url: `${SITE_URL}${prefix}/${row.id}`,
            lastModified: row.created_at ? new Date(row.created_at) : new Date(),
            changeFrequency: 'monthly',
            priority,
        }));

    return [
        ...staticEntries,
        ...toDynamic('/events', eventIds, 0.8),
        ...toDynamic('/team', teamIds, 0.7),
        ...toDynamic('/staff', staffIds, 0.7),
        ...toDynamic('/resources', resourceIds, 0.7),
    ];
}
