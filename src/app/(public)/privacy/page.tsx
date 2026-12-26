import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
    title: 'Privacy Policy',
    description: 'Privacy Policy for the SHAIDS website — Student Hub of AI & Data Science at A. C. Patil College of Engineering.',
    path: '/privacy',
});

export default function PrivacyPage() {
    const year = new Date().getFullYear();
    return (
        <article className="min-h-[100dvh] pt-32 pb-20 px-4">
            <div className="container mx-auto max-w-3xl prose dark:prose-invert prose-sm md:prose-base text-foreground">
                <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-2 text-foreground">Privacy Policy</h1>
                <p className="text-muted-foreground text-sm mb-8">Last updated: December {year}</p>

                <h2>1. Who We Are</h2>
                <p>
                    SHAIDS (Student Hub of Artificial Intelligence &amp; Data Science) is the official digital platform of the
                    Department of Artificial Intelligence &amp; Data Science at A. C. Patil College of Engineering (ACPCE),
                    Navi Mumbai, Maharashtra, India. This website is operated and maintained by the SHAIDS Tech Team.
                </p>

                <h2>2. Information We Display</h2>
                <p>
                    This website publicly displays the following information about institutional leadership, faculty members,
                    and students of the AI &amp; DS department:
                </p>
                <ul>
                    <li>Names, roles, leadership messages, and department designations</li>
                    <li>Academic batch years (from 2026-27 onwards), graduation years, skills, and achievements</li>
                    <li>Profile photographs (curated institutional assets or uploaded by authorized administrators)</li>
                    <li>Academic achievements, NPTEL certifications, and project summaries</li>
                    <li>Professional social profile links (GitHub, LinkedIn, Instagram) — only when voluntarily provided</li>
                    <li>Contact email addresses of faculty members</li>
                </ul>
                <p>
                    All personal information displayed on this website is either publicly available, voluntarily submitted by
                    the individuals concerned, or authorized for publication by the department administration.
                </p>

                <h2>3. Information We Collect</h2>
                <p>
                    This website does <strong>not</strong> use advertising networks or cross-site tracking cookies. We do not
                    collect or sell personal data from public visitors. Functional browser storage (<code>localStorage</code> and{' '}
                    <code>BroadcastChannel</code>) is used strictly for theme preference and content caching/sync.
                </p>
                <p>
                    We also use <strong>Vercel Speed Insights</strong> for anonymous, aggregate performance telemetry (Core Web
                    Vitals) and <strong>Supabase</strong> (a cloud database and storage service) to store and serve all content.
                    Supabase and Vercel may log standard server-side request metadata as part of normal infrastructure operation.
                    This data is governed by Supabase&apos;s{' '}
                    <a href="https://supabase.com/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a> and
                    Vercel&apos;s <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>.
                </p>

                <h2>4. Admin Panel</h2>
                <p>
                    Access to the administrative dashboard at <code>/admin</code> is restricted to authorized personnel of
                    the SHAIDS department. Authentication uses ephemeral <code>sessionStorage</code> tokens verified against
                    Supabase Auth (<code>getUser()</code>, plus TOTP 2FA when enrolled) and is revoked immediately upon
                    sign-out, leaving <code>/admin</code>, closing the tab, or after 3 minutes of inactivity. New admins
                    onboard privately via email-locked, single-use invite links (SHA-256 hashed server-side and delivered
                    over SMTP). Raster media uploads (JPG, PNG, WebP, GIF) are magic-byte verified and compressed client-side
                    prior to storage.
                </p>

                <h2>5. Third-Party Services</h2>
                <ul>
                    <li><strong>Supabase</strong> — Database, authentication, and file storage. <a href="https://supabase.com/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a></li>
                    <li><strong>Unsplash</strong> — Stock photography. <a href="https://unsplash.com/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a></li>
                    <li><strong>Vercel</strong> (if deployed on Vercel) — Hosting infrastructure. <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">Privacy Policy</a></li>
                </ul>

                <h2>6. Data Removal Requests</h2>
                <p>
                    If you are a student or faculty member and wish to have your personal information removed or corrected,
                    please contact the department administration. We will process such requests within 15 working days.
                </p>

                <h2>7. Changes to This Policy</h2>
                <p>
                    We may update this Privacy Policy from time to time. Any changes will be reflected on this page with an
                    updated date. Continued use of the website constitutes acceptance of the updated policy.
                </p>

                <h2>8. Contact</h2>
                <p>
                    For any privacy-related queries, please contact the Department of AI &amp; DS at ACPCE, Navi Mumbai, or
                    reach us via our{' '}
                    <a href="https://instagram.com/shaids_acpce/" target="_blank" rel="noopener noreferrer">Instagram page</a> or{' '}
                    <a href="https://www.linkedin.com/company/shaids-acpce" target="_blank" rel="noopener noreferrer">LinkedIn page</a>.
                </p>

                <hr />
                <p className="text-xs text-muted-foreground">
                    &copy; {year} Vedant Mahamunkar &amp; Jay Nagavkar. Developed for SHAIDS, Department of AI &amp; DS, ACPCE, Navi Mumbai.
                </p>
            </div>
        </article>
    );
}
