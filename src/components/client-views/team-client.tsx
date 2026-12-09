'use client';

import { useState } from 'react';
import { useContent, TeamMember } from '@/context/content-context';
import { resolveEffectiveItems } from '@/lib/content-types';
import { TeamCard } from '@/components/team/team-card';
import { Users, Calendar, ChevronDown, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { buildCommitteeYears } from '@/lib/utils';
import { useCurrentAcademicYear } from '@/lib/use-academic-year';

export function TeamClient({ initialTeam }: { initialTeam?: TeamMember[] | null }) {
    const { team, synced } = useContent();
    const allTeam = resolveEffectiveItems(team, synced, initialTeam);

    const currentAcademicYear = useCurrentAcademicYear();
    const availableYears = buildCommitteeYears(
        allTeam.map((m) => m.academicYear),
        currentAcademicYear
    );
    const getMemberYear = (year?: string) => (year || '2026-27').trim();

    // Default to current academic year if populated, otherwise latest populated cohort (>= 2026-27).
    const currentHasMembers = allTeam.some((m) => getMemberYear(m.academicYear) === currentAcademicYear);
    const latestPopulatedYear = [...availableYears]
        .reverse()
        .find((yr) => allTeam.some((m) => getMemberYear(m.academicYear) === yr));
    const defaultYear = currentHasMembers ? currentAcademicYear : (latestPopulatedYear ?? currentAcademicYear);

    const [selectedYear, setSelectedYear] = useState<string | null>(null);
    const activeYear = selectedYear && availableYears.includes(selectedYear) ? selectedYear : defaultYear;

    const filteredTeam = allTeam.filter((m) => getMemberYear(m.academicYear) === activeYear);

    return (
        <div className="relative container mx-auto px-4 pt-32 pb-24 overflow-x-clip">
            {/* Ambient Background Spotlight */}
            <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[700px] h-[380px] bg-sky-500/10 rounded-full blur-[140px] pointer-events-none -z-10" aria-hidden="true" />

            <div className="text-center mb-14 px-4 space-y-4">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/10 text-sky-700 dark:text-sky-400 text-xs font-black uppercase tracking-widest border border-sky-500/20 mb-2">
                    <Users size={14} aria-hidden="true" /> Student Leadership
                </div>

                <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] text-foreground">
                    Meet the minds behind <span className="text-gradient">SHAIDS</span>
                </h1>

                <p className="text-muted-foreground max-w-xl mx-auto text-sm md:text-base leading-relaxed">
                    Working together to build a thriving ecosystem for the next generation of AI &amp; Data Science innovators.
                </p>

                {/* Committee Batch / Year Selector */}
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <label
                        htmlFor="team-batch-year"
                        className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5"
                    >
                        <Calendar size={14} className="text-sky-600 dark:text-sky-400" aria-hidden="true" />
                        Committee Year
                    </label>
                    <div className="relative">
                        <select
                            id="team-batch-year"
                            value={activeYear}
                            onChange={(e) => setSelectedYear(e.target.value)}
                            className="appearance-none cursor-pointer rounded-full pl-4 pr-10 py-2 min-h-[42px] text-xs sm:text-sm font-bold border border-black/15 dark:border-white/20 bg-white dark:bg-[#0c0919] text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors"
                        >
                            {availableYears.map((yr) => (
                                <option key={yr} value={yr} className="bg-white dark:bg-[#0c0919] text-foreground">
                                    {yr}
                                </option>
                            ))}
                        </select>
                        <ChevronDown
                            size={15}
                            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                            aria-hidden="true"
                        />
                    </div>
                </div>
            </div>

            {filteredTeam.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {filteredTeam.map((member) => (
                        <div key={member.id} className="min-w-0 h-full">
                            <TeamCard
                                id={member.id}
                                name={member.name}
                                role={member.role}
                                image={member.image_url}
                                github={member.github}
                                linkedin={member.linkedin}
                                instagram={member.instagram}
                                email={member.email}
                            />
                        </div>
                    ))}
                </div>
            ) : allTeam.length > 0 ? (
                <div className="p-14 md:p-20 text-center border border-dashed rounded-[2.5rem] border-sky-500/25 bg-white/75 dark:bg-[#0c0919]/75 backdrop-blur-xl shadow-lg dark:shadow-[0_8px_32px_rgba(0,0,0,0.4)] max-w-2xl mx-auto space-y-4">
                    <div className="w-14 h-14 rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400 mx-auto flex items-center justify-center border border-sky-500/20">
                        <Clock size={26} aria-hidden="true" />
                    </div>
                    <h2 className="text-xl font-bold text-foreground">
                        {activeYear} Committee Yet to Be Announced
                    </h2>
                    <p className="text-sm text-muted-foreground leading-relaxed mx-auto max-w-md">
                        Stay tuned — please wait until the SHAIDS student committee for the <span className="font-semibold text-foreground">{activeYear}</span> session is officially announced.
                    </p>
                    {latestPopulatedYear && (
                        <div className="pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setSelectedYear(latestPopulatedYear)}
                                className="rounded-full text-xs font-bold min-h-[42px] px-5"
                            >
                                View {latestPopulatedYear} Committee
                            </Button>
                        </div>
                    )}
                </div>
            ) : (
                <div className="p-16 md:p-20 text-center border border-dashed rounded-[2.5rem] border-sky-500/20 bg-white/70 dark:bg-sky-500/[0.03] backdrop-blur-xl shadow-lg dark:shadow-[0_8px_32px_rgba(0,0,0,0.4)] max-w-2xl mx-auto space-y-3">
                    <div className="w-14 h-14 rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400 mx-auto flex items-center justify-center border border-sky-500/20">
                        <Users size={26} aria-hidden="true" />
                    </div>
                    <h2 className="text-lg font-bold text-foreground">Student Committee Updating</h2>
                    <p className="text-sm text-muted-foreground leading-relaxed mx-auto">
                        The student council profile directory for {activeYear} is currently being synchronized. Stay tuned!
                    </p>
                </div>
            )}
        </div>
    );
}
