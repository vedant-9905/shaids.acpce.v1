import type { Metadata } from 'next';
import { TeamIndividualClient } from '@/components/client-views/team-individual-client';
import { buildPageMetadata } from '@/lib/seo';
import { fetchPublicTeamById } from '@/lib/supabase-server';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const { id } = await params;
    const member = await fetchPublicTeamById(id);
    if (!member) {
        return buildPageMetadata({
            title: 'Student Profile',
            description: 'View detailed student profile, academic background, tech skills, and achievements at SHAIDS ACPCE.',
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
        // Consolidate canonical URL onto /team/[id] to avoid duplicate-content indexing
        path: `/team/${id}`,
    });
}

export default function TeamMemberPage({ params }: { params: Promise<{ id: string }> }) {
    return <TeamIndividualClient params={params} />;
}
