import type { Metadata } from 'next';
import { AboutMessagesClient } from '@/components/client-views/about-messages-client';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
    title: 'Leadership Messages',
    description: 'Read inspirational messages from the Principal of ACPCE, Head of Department (AI & DS), and SHAIDS Student Leadership (President, Vice President & Technical Secretary).',
    ogDescription: 'Read departmental leadership perspectives from Principal Dr. Sawata R. Deore and HoD Prof. Shilpali P. Bansu.',
    path: '/about/messages',
});

export default function LeadershipMessagesPage() {
    return <AboutMessagesClient />;
}
