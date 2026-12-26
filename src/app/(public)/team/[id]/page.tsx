import type { Metadata } from 'next';
import { TeamDetailClient } from '@/components/client-views/team-detail-client';
import { buildPageMetadata } from '@/lib/seo';
import { fetchPublicTeamById } from '@/lib/supabase-server';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const { id } = await params;
    const member = await fetchPublicTeamById(id);
    if (!member) {
        return buildPageMetadata({
            title: 'Team Member Profile',
            description: 'View student profile, committee role, contributions, and social portfolios at SHAIDS ACPCE.',
            path: `/team/${id}`,
            noIndex: true,
        });
    }
    const desc = member.bio?.slice(0, 155) || `${member.name} — ${member.role} at SHAIDS, Department of AI & DS, ACPCE Navi Mumbai.`;
    return buildPageMetadata({
        title: `${member.name} — ${member.role}`,
        description: desc,
        ogDescription: desc,
        ogImage: member.image_url,
        path: `/team/${id}`,
    });
}

export default function TeamMemberDetailPage({ params }: { params: Promise<{ id: string }> }) {
    return <TeamDetailClient params={params} />;
}
