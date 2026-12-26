import type { Metadata } from 'next';
import { StaffDetailClient } from '@/components/client-views/staff-detail-client';
import { buildPageMetadata } from '@/lib/seo';
import { fetchPublicStaffById } from '@/lib/supabase-server';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const { id } = await params;
    const member = await fetchPublicStaffById(id);
    if (!member) {
        return buildPageMetadata({
            title: 'Faculty Profile',
            description: 'View qualifications, specialization, research domains, and academic publications of faculty in AI & DS at ACPCE.',
            path: `/staff/${id}`,
            noIndex: true,
        });
    }
    const desc = member.bio?.slice(0, 155) || `${member.name}, ${member.designation} — Department of Artificial Intelligence & Data Science, ACPCE.`;
    return buildPageMetadata({
        title: `${member.name} — ${member.designation}`,
        description: desc,
        ogDescription: desc,
        ogImage: member.image_url,
        path: `/staff/${id}`,
    });
}

export default function StaffDetailPage({ params }: { params: Promise<{ id: string }> }) {
    return <StaffDetailClient params={params} />;
}
