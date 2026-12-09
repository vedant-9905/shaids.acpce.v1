import type { Metadata } from 'next';
import { TeamClient } from '@/components/client-views/team-client';
import { buildPageMetadata } from '@/lib/seo';
import { fetchPublicTeam } from '@/lib/supabase-server';

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
    title: 'Student Committee',
    description: 'Meet the student committee members driving innovation, technical workshops, and departmental leadership at SHAIDS ACPCE.',
    ogDescription: 'Meet the passionate student committee leadership of the AI & DS Department at ACPCE.',
    path: '/team',
});

export default async function TeamPage() {
    const initialTeam = await fetchPublicTeam();
    return <TeamClient initialTeam={initialTeam} />;
}
