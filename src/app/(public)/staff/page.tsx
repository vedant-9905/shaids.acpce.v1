import type { Metadata } from 'next';
import { StaffClient } from '@/components/client-views/staff-client';
import { buildPageMetadata } from '@/lib/seo';
import { fetchPublicStaff } from '@/lib/supabase-server';

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
    title: 'Faculty & Staff Directory',
    description: 'Explore the distinguished faculty members of the Department of Artificial Intelligence & Data Science at ACPCE, their research domains, expertise, and contact information.',
    ogDescription: 'Explore the faculty profiles, qualifications, and research areas in the Department of AI & DS at ACPCE.',
    path: '/staff',
});

export default async function StaffPage() {
    const initialStaff = await fetchPublicStaff();
    return <StaffClient initialStaff={initialStaff} />;
}
