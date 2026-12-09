'use client';

import { motion } from 'framer-motion';
import { Github, Linkedin, Instagram, Mail, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sanitizeSafeUrl, buildSafeMailto } from '@/lib/utils';
import Link from 'next/link';
import Image from 'next/image';

interface TeamMemberProps {
    id: string;
    name: string;
    role: string;
    image?: string;
    github?: string;
    linkedin?: string;
    instagram?: string;
    email?: string;
}

export function TeamCard({ id, name, role, image, github, linkedin, instagram, email }: TeamMemberProps) {
    const safeGithub = sanitizeSafeUrl(github);
    const safeLinkedin = sanitizeSafeUrl(linkedin);
    const safeInstagram = sanitizeSafeUrl(instagram);
    const safeMailto = buildSafeMailto(email);
    const hasContacts = Boolean(safeGithub || safeLinkedin || safeInstagram || safeMailto);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            whileHover={{ y: -6, transition: { type: 'spring', stiffness: 300, damping: 20 } }}
            className="flex flex-col h-full rounded-[2.25rem] border border-black/[0.08] dark:border-white/15 bg-white/90 dark:bg-[#0c0919]/80 backdrop-blur-2xl shadow-lg dark:shadow-[0_8px_32px_rgba(0,0,0,0.6)] relative overflow-hidden transition-all duration-300 hover:border-sky-500/40 hover:shadow-xl dark:hover:shadow-[0_0_35px_rgba(56,189,248,0.25)] p-5 sm:p-6 items-center text-center group min-w-0"
        >
            {/* Subtle top glare */}
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-black/10 dark:via-white/20 to-transparent z-10 pointer-events-none" aria-hidden="true" />

            <Link href={`/team/${id}`} className="block w-full aspect-square rounded-[1.5rem] mb-5 overflow-hidden relative border border-black/10 dark:border-white/15 bg-black/5 dark:bg-white/5 shadow-lg shrink-0" aria-label={`View ${name}'s profile`}>
                {image ? (
                    <Image src={image} alt={name} fill sizes="(max-width: 768px) 100vw, (max-width: 1280px) 33vw, 25vw" className="object-cover object-[50%_20%] group-hover:scale-[1.03] transition-transform duration-500" />
                ) : (
                    <span className="text-6xl opacity-40 flex items-center justify-center w-full h-full" aria-hidden="true">👤</span>
                )}
            </Link>

            <h3 className="text-xl sm:text-2xl font-bold mb-1 text-foreground">
                <Link href={`/team/${id}`} className="hover:text-primary transition-colors">
                    {name}
                </Link>
            </h3>
            <p className="text-sky-600 dark:text-sky-400 font-semibold text-xs uppercase tracking-wider mb-4">{role}</p>

            {hasContacts && (
                <div className="flex justify-center gap-2 mb-4 opacity-80 group-hover:opacity-100 transition-opacity duration-300">
                    {safeGithub && (
                        <a href={safeGithub} target="_blank" rel="noopener noreferrer" aria-label={`${name} on GitHub`} className="text-muted-foreground hover:text-sky-500 dark:hover:text-sky-400 transition-colors p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl">
                            <Github size={18} aria-hidden="true" />
                        </a>
                    )}
                    {safeLinkedin && (
                        <a href={safeLinkedin} target="_blank" rel="noopener noreferrer" aria-label={`${name} on LinkedIn`} className="text-muted-foreground hover:text-sky-500 dark:hover:text-sky-400 transition-colors p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl">
                            <Linkedin size={18} aria-hidden="true" />
                        </a>
                    )}
                    {safeInstagram && (
                        <a href={safeInstagram} target="_blank" rel="noopener noreferrer" aria-label={`${name} on Instagram`} className="text-muted-foreground hover:text-sky-500 dark:hover:text-sky-400 transition-colors p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl">
                            <Instagram size={18} aria-hidden="true" />
                        </a>
                    )}
                    {safeMailto && (
                        <a href={safeMailto} aria-label={`Email ${name}`} className="text-muted-foreground hover:text-sky-500 dark:hover:text-sky-400 transition-colors p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl">
                            <Mail size={18} aria-hidden="true" />
                        </a>
                    )}
                </div>
            )}

            <div className="w-full mt-auto pt-2">
                <Button asChild variant="outline" className="w-full rounded-2xl border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-foreground text-xs h-10 min-h-[44px] gap-1.5 font-bold transition-all">
                    <Link href={`/team/${id}`}>
                        View Profile <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                    </Link>
                </Button>
            </div>
        </motion.div>
    );
}
