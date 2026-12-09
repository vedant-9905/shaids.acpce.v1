'use client';

import { useContent, ResourceItem } from '@/context/content-context';
import { resolveEffectiveItems } from '@/lib/content-types';
import { ResourceCard } from '@/components/resources/resource-card';
import { BookOpen } from 'lucide-react';

export function ResourcesClient({ initialResources }: { initialResources?: ResourceItem[] | null }) {
    const { resources, synced } = useContent();
    const effectiveResources = resolveEffectiveItems(resources, synced, initialResources);

    return (
        <div className="relative container mx-auto px-4 pt-32 pb-24 min-h-[100dvh] overflow-x-clip">
            {/* Ambient Background Spotlight */}
            <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[700px] h-[380px] bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none -z-10" aria-hidden="true" />

            <div className="mb-16 text-center space-y-4">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-black uppercase tracking-widest border border-emerald-500/20 mb-2">
                    <BookOpen size={15} aria-hidden="true" /> Knowledge Base
                </div>

                <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1]">
                    Student <span className="text-gradient">Resources</span>
                </h1>

                <p className="text-muted-foreground max-w-xl mx-auto text-sm md:text-base leading-relaxed">
                    Curated tools, lecture notes, lab manuals, and roadmaps to help you ace your exams and accelerate your build journey in AI &amp; DS.
                </p>
            </div>

            {effectiveResources.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {effectiveResources.map((resource) => (
                        <div key={resource.id} className="min-w-0">
                            <ResourceCard
                                id={resource.id}
                                title={resource.title}
                                description={resource.description}
                                category={resource.category}
                                link={resource.link}
                                author={resource.author}
                            />
                        </div>
                    ))}
                </div>
            ) : (
                <div className="p-16 md:p-20 text-center border border-dashed rounded-[2.5rem] border-emerald-500/20 bg-white/70 dark:bg-emerald-500/[0.03] backdrop-blur-xl shadow-lg dark:shadow-[0_8px_32px_rgba(0,0,0,0.4)] max-w-2xl mx-auto space-y-3">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center border border-emerald-500/20">
                        <BookOpen size={26} aria-hidden="true" />
                    </div>
                    <h2 className="text-lg font-bold text-foreground">Knowledge Base Synchronizing</h2>
                    <p className="text-sm text-muted-foreground leading-relaxed mx-auto">
                        Curated notes, manuals, and academic roadmaps are currently being prepared for download. Check back shortly!
                    </p>
                </div>
            )}
        </div>
    );
}
