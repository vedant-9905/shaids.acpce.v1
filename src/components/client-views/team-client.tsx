'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useContent } from '@/context/content-context';
import { TeamCard } from '@/components/team/team-card';
import { Users, Calendar, ChevronDown, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { buildCommitteeYears, getCurrentAcademicYear } from '@/lib/utils';

export function TeamClient() {
    const { team } = useContent();
    const allTeam = team || [];

    const currentAcademicYear = getCurrentAcademicYear();
    const availableYears = buildCommitteeYears(allTeam.map((m) => m.academicYear));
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
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/10 text-sky-700 dark:text-sky-400 text-xs font-black uppercase tracking-widest border border-sky-500/20 mb-2"
                >
                    <Users size={14} aria-hidden="true" /> Student Leadership
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
                    className="text-3xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] text-foreground"
                >
                    Meet the minds behind <span className="text-gradient">SHAIDS</span>
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
                    className="text-muted-foreground max-w-xl mx-auto text-sm md:text-base leading-relaxed"
                >
                    Working together to build a thriving ecosystem for the next generation of AI &amp; Data Science innovators.
                </motion.p>

                {/* Committee Batch / Year Selector */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.25, ease: "easeOut" }}
                    className="flex flex-wrap items-center justify-center gap-3 pt-2"
                >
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
                            {availableYears.map((yr) => {
                                const count = allTeam.filter((m) => getMemberYear(m.academicYear) === yr).length;
                                const tag =
                                    yr === currentAcademicYear && count > 0
                                        ? 'Active'
                                        : count === 0
                                            ? 'Upcoming'
                                            : 'Archive';
                                return (
                                    <option key={yr} value={yr} className="bg-white dark:bg-[#0c0919] text-foreground">
                                        {yr} ({tag}{count > 0 ? ` • ${count}` : ''})
                                    </option>
                                );
                            })}
                        </select>
                        <ChevronDown
                            size={15}
                            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                            aria-hidden="true"
                        />
                    </div>
                </motion.div>
            </div>

            {filteredTeam.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {filteredTeam.map((member, idx) => (
                        <motion.div
                            key={member.id}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 'some' }}
                            transition={{ duration: 0.5, delay: idx * 0.06, ease: "easeOut" }}
                            className="min-w-0 h-full"
                        >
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
                        </motion.div>
                    ))}
                </div>
            ) : allTeam.length > 0 ? (
                <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.45 }}
                    className="p-14 md:p-20 text-center border border-dashed rounded-[2.5rem] border-sky-500/25 bg-white/75 dark:bg-[#0c0919]/75 backdrop-blur-xl shadow-lg dark:shadow-[0_8px_32px_rgba(0,0,0,0.4)] max-w-2xl mx-auto space-y-4"
                >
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
                </motion.div>
            ) : (
                <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="p-16 md:p-20 text-center border border-dashed rounded-[2.5rem] border-sky-500/20 bg-white/70 dark:bg-sky-500/[0.03] backdrop-blur-xl shadow-lg dark:shadow-[0_8px_32px_rgba(0,0,0,0.4)] max-w-2xl mx-auto space-y-3"
                >
                    <div className="w-14 h-14 rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400 mx-auto flex items-center justify-center border border-sky-500/20">
                        <Users size={26} aria-hidden="true" />
                    </div>
                    <h2 className="text-lg font-bold text-foreground">Student Committee Updating</h2>
                    <p className="text-sm text-muted-foreground leading-relaxed mx-auto">
                        The student council profile directory for {activeYear} is currently being synchronized. Stay tuned!
                    </p>
                </motion.div>
            )}
        </div>
    );
}
