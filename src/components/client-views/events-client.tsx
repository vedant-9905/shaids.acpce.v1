'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useContent, isEventCompleted, EventItem } from '@/context/content-context';
import { resolveEffectiveItems } from '@/lib/content-types';
import { EventCard } from '@/components/events/event-card';
import { formatDisplayDate } from '@/lib/utils';
import { Sparkles, Trophy, Music, ArrowRight, Calendar, Cpu, Code2, Mic, Compass } from 'lucide-react';

interface EventsClientProps {
    initialEvents?: EventItem[] | null;
}

const EVENT_TRACKS = [
    {
        title: 'Technical Workshops & AI Labs',
        desc: 'Hands-on training covering deep learning, LLM application engineering, Python data pipelines, and cloud ML deployment.',
        icon: Cpu,
    },
    {
        title: 'Hackathons & Coding Sprints',
        desc: 'Departmental and intercollegiate build marathons challenging student teams to ship applied AI prototypes under deadlines.',
        icon: Code2,
    },
    {
        title: 'Industry Seminars & Talks',
        desc: 'Guest sessions led by AI engineers, researchers, and ACPCE alumni sharing career guidance and production case studies.',
        icon: Mic,
    },
    {
        title: 'Industrial Visits & Expos',
        desc: 'Curated visits to technology centers and project exhibitions connecting classroom theory with engineering workflows.',
        icon: Compass,
    },
];

export function EventsClient({ initialEvents }: EventsClientProps) {
    const { events, synced } = useContent();
    const effectiveEvents = resolveEffectiveItems(events, synced, initialEvents);
    const [selectedCategory, setSelectedCategory] = useState<string>('All');

    const categories = [
        { id: 'All', label: 'All Events' },
        { id: 'Technical Event', label: 'Technical Event' },
        { id: 'Non-Technical Event', label: 'Non-Technical Event' },
        { id: 'Industrial Visit', label: 'Industrial Visit' },
    ];

    const filteredEvents = effectiveEvents.filter(e => {
        if (selectedCategory === 'All') return true;
        if (selectedCategory === 'Technical Event') return e.category === 'Technical Event' || e.type === 'Workshop' || e.type === 'Seminar' || e.type === 'Hackathon' || !e.category;
        if (selectedCategory === 'Non-Technical Event') return e.category === 'Non-Technical Event' || e.type === 'Cultural';
        if (selectedCategory === 'Industrial Visit') return e.category === 'Industrial Visit' || e.type === 'Industrial Visit';
        return true;
    });

    const upcomingEvents = filteredEvents.filter(e => !isEventCompleted(e));
    const pastEvents = filteredEvents.filter(e => isEventCompleted(e));

    const fests = [
        {
            title: 'VECTORS 2026',
            subtitle: 'Technical Fest',
            desc: 'AI Hackathons, CodeSprint, Project Expo & Tech Papers.',
            href: '/events/fests/vectors',
            badgeBg: 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-400 border-cyan-500/30',
            glowColor: 'hover:border-cyan-500/50 hover:shadow-[0_0_35px_rgba(6,182,212,0.25)]',
            icon: Sparkles,
            accent: 'from-cyan-500/20 via-blue-500/10 to-transparent',
        },
        {
            title: 'KURUKSHETRA 2026',
            subtitle: 'Sports Fest',
            desc: 'Cricket, Football, Turf Leagues & Track Events.',
            href: '/events/fests/kurukshetra',
            badgeBg: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
            glowColor: 'hover:border-emerald-500/50 hover:shadow-[0_0_35px_rgba(16,185,129,0.25)]',
            icon: Trophy,
            accent: 'from-emerald-500/20 via-teal-500/10 to-transparent',
        },
        {
            title: 'RHYTHMS 2026',
            subtitle: 'Cultural Fest',
            desc: 'Dance, Battle of Bands, Fashion Parade & Nukkad Natak.',
            href: '/events/fests/rhythms',
            badgeBg: 'bg-pink-500/20 text-pink-700 dark:text-pink-400 border-pink-500/30',
            glowColor: 'hover:border-pink-500/50 hover:shadow-[0_0_35px_rgba(236,72,153,0.25)]',
            icon: Music,
            accent: 'from-pink-500/20 via-purple-500/10 to-transparent',
        },
    ];

    return (
        <div className="relative container mx-auto px-4 pt-32 pb-24 overflow-x-clip">
            {/* Ambient Background Spotlight */}
            <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[700px] h-[380px] bg-primary/15 rounded-full blur-[140px] pointer-events-none -z-10" aria-hidden="true" />

            {/* Header */}
            <div className="mb-12 text-center space-y-4">
                <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] text-foreground">
                    Community <span className="text-gradient">Events</span>
                </h1>
                <p className="text-muted-foreground max-w-2xl mx-auto text-base md:text-lg leading-relaxed">
                    Explore upcoming workshops, hackathons, industrial visits, and departmental fests organized by SHAIDS at ACPCE Navi Mumbai.
                </p>
            </div>

            {/* Category Filters Bar */}
            <div
                className="mb-12 flex flex-wrap items-center justify-center gap-2 md:gap-3"
                role="group"
                aria-label="Filter events by category"
            >
                {categories.map((cat) => {
                    const isSelected = selectedCategory === cat.id;
                    return (
                        <button
                            type="button"
                            key={cat.id}
                            onClick={() => setSelectedCategory(cat.id)}
                            aria-pressed={isSelected}
                            className={`relative px-5 py-2.5 min-h-[44px] rounded-2xl text-xs md:text-sm font-bold transition-[color,transform,border-color] duration-200 active:scale-[0.97] flex items-center gap-2 border cursor-pointer overflow-hidden ${
                                isSelected
                                    ? 'text-primary-foreground border-primary shadow-[0_0_25px_rgba(139,92,246,0.5)]'
                                    : 'bg-black/5 dark:bg-white/5 text-muted-foreground border-black/10 dark:border-white/10 hover:border-black/20 dark:hover:border-white/20 hover:text-foreground backdrop-blur-md'
                            }`}
                        >
                            {isSelected && (
                                <motion.span
                                    layoutId="events-category-pill"
                                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                    className="absolute inset-0 bg-primary -z-10"
                                    aria-hidden="true"
                                />
                            )}
                            <span>{cat.label}</span>
                        </button>
                    );
                })}
            </div>

            {/* Main Events Column + Sticky Right Flagship Fests Pane */}
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_340px] gap-8 items-start">
                {/* Left Main Content: Events */}
                <div className="min-w-0 space-y-14">
                    {/* Upcoming / Active Events Section */}
                    {upcomingEvents.length > 0 && (
                        <div className="space-y-6">
                            <div className="flex items-center gap-3">
                                <Calendar className="text-primary w-5 h-5 shrink-0" aria-hidden="true" />
                                <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground">Upcoming &amp; Live Events</h2>
                                <span className="px-2.5 py-0.5 rounded-full bg-primary/20 text-primary text-xs font-bold border border-primary/30">
                                    {upcomingEvents.length}
                                </span>
                                <div className="h-px flex-1 bg-gradient-to-r from-black/10 dark:from-white/10 to-transparent" aria-hidden="true" />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-6">
                                {upcomingEvents.map((evt) => (
                                    <div key={evt.id} className="min-w-0">
                                        <EventCard
                                            id={evt.id}
                                            title={evt.title}
                                            date={formatDisplayDate(evt.date, evt.end_date)}
                                            location={evt.location}
                                            description={evt.description}
                                            image_url={evt.image_url}
                                            has_registration={evt.has_registration}
                                            registration_url={evt.registration_url}
                                            type={evt.type}
                                            isPast={false}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Past Events Section */}
                    {pastEvents.length > 0 && (
                        <div className="space-y-6">
                            <div className="flex items-center gap-3">
                                <h2 className="text-xl md:text-2xl font-bold tracking-tight text-muted-foreground">Past Event Highlights</h2>
                                <span className="px-2.5 py-0.5 rounded-full bg-black/5 dark:bg-white/5 text-muted-foreground text-xs font-bold border border-black/10 dark:border-white/10">
                                    {pastEvents.length}
                                </span>
                                <div className="h-px flex-1 bg-gradient-to-r from-black/10 dark:from-white/10 to-transparent" aria-hidden="true" />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-6">
                                {pastEvents.map((evt) => (
                                    <div key={evt.id} className="min-w-0">
                                        <EventCard
                                            id={evt.id}
                                            title={evt.title}
                                            date={formatDisplayDate(evt.date, evt.end_date)}
                                            location={evt.location}
                                            description={evt.description}
                                            image_url={evt.image_url}
                                            has_registration={false}
                                            type={evt.type}
                                            isPast={true}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Departmental Activity Schedule Overview when category/cycle has 0 listed items */}
                    {filteredEvents.length === 0 && (
                        <div className="space-y-8">
                            <div className="p-8 md:p-10 rounded-[2.5rem] border border-black/10 dark:border-white/10 bg-white/80 dark:bg-[#0c0919]/85 backdrop-blur-xl shadow-lg space-y-4">
                                <div className="flex items-center gap-3">
                                    <Calendar className="text-primary w-5 h-5 shrink-0" aria-hidden="true" />
                                    <h2 className="text-xl md:text-2xl font-bold text-foreground">
                                        {selectedCategory === 'All'
                                            ? '2026–27 Departmental Activity Calendar'
                                            : `Upcoming ${selectedCategory} Schedule`}
                                    </h2>
                                </div>
                                <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
                                    {selectedCategory === 'All'
                                        ? 'SHAIDS coordinates semester-round workshops, AI coding sprints, expert seminars, and industrial exposure visits for Artificial Intelligence & Data Science students at ACPCE. Individual event registrations and brochures are published here ahead of each session.'
                                        : `Session schedules, venue briefings, and registration forms for ${selectedCategory} are published here ahead of upcoming academic dates. Explore the department activity tracks below or switch back to view all tracks.`}
                                </p>
                                <div className="flex flex-wrap items-center gap-3 pt-1">
                                    {selectedCategory !== 'All' && (
                                        <button
                                            type="button"
                                            onClick={() => setSelectedCategory('All')}
                                            className="px-4 py-2 min-h-[44px] rounded-full bg-primary text-primary-foreground text-xs font-bold cursor-pointer hover:opacity-90 transition-opacity"
                                        >
                                            View All Event Tracks
                                        </button>
                                    )}
                                    <Link
                                        href="/about/achievements/projects"
                                        className="px-4 py-2 min-h-[44px] rounded-full border border-black/15 dark:border-white/20 text-xs font-bold text-foreground inline-flex items-center gap-1.5 hover:border-primary/50 transition-colors"
                                    >
                                        Explore Student Projects <ArrowRight size={13} aria-hidden="true" />
                                    </Link>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                {EVENT_TRACKS.map((track) => {
                                    const TrackIcon = track.icon;
                                    return (
                                        <div
                                            key={track.title}
                                            className="p-6 rounded-[2rem] border border-black/[0.08] dark:border-white/10 bg-white/75 dark:bg-[#0c0919]/75 backdrop-blur-xl space-y-2.5"
                                        >
                                            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center border border-primary/20">
                                                <TrackIcon size={18} aria-hidden="true" />
                                            </div>
                                            <h3 className="text-base font-bold text-foreground">{track.title}</h3>
                                            <p className="text-xs text-muted-foreground leading-relaxed">{track.desc}</p>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Sidebar: Sticky Annual Flagship Fests */}
                <aside aria-label="Annual Flagship Fests" className="min-w-0 space-y-6 lg:sticky lg:top-28">
                    <div className="flex items-center gap-3">
                        <Sparkles className="text-primary w-5 h-5 shrink-0" aria-hidden="true" />
                        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground">
                            Flagship Fests
                        </h2>
                        <div className="h-px flex-1 bg-gradient-to-r from-black/10 dark:from-white/10 to-transparent" aria-hidden="true" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-1 gap-4">
                        {fests.map((fest) => {
                            const Icon = fest.icon;
                            return (
                                <motion.div
                                    key={fest.title}
                                    whileHover={{ y: -4, transition: { duration: 0.2 } }}
                                    className="min-w-0"
                                >
                                    <Link
                                        href={fest.href}
                                        className={`block h-full p-6 rounded-[2rem] border border-black/[0.08] dark:border-white/15 bg-white/90 dark:bg-[#0c0919]/90 dark:bg-gradient-to-b dark:from-white/[0.06] dark:to-transparent backdrop-blur-2xl space-y-3 shadow-lg dark:shadow-[0_8px_32px_rgba(0,0,0,0.6)] relative overflow-hidden group transition-all duration-300 hover:border-black/20 dark:hover:border-white/30 ${fest.glowColor}`}
                                    >
                                        <div className={`absolute top-0 right-0 w-28 h-28 bg-gradient-to-br ${fest.accent} rounded-full blur-2xl pointer-events-none group-hover:scale-125 transition-transform duration-700`} aria-hidden="true" />
                                        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-black/10 dark:via-white/20 to-transparent z-10 pointer-events-none" aria-hidden="true" />

                                        <div className="flex items-center justify-between gap-2">
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${fest.badgeBg}`}>
                                                {fest.subtitle}
                                            </span>
                                            <div className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 flex items-center justify-center text-muted-foreground group-hover:text-foreground group-hover:bg-black/10 dark:group-hover:bg-white/10 group-hover:scale-110 transition-all shrink-0">
                                                <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <Icon className="w-4 h-4 text-foreground shrink-0 group-hover:scale-110 transition-transform duration-300" aria-hidden="true" />
                                            <h3 className="text-lg font-black text-foreground tracking-tight">{fest.title}</h3>
                                        </div>

                                        <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                                            {fest.desc}
                                        </p>
                                    </Link>
                                </motion.div>
                            );
                        })}
                    </div>
                </aside>
            </div>
        </div>
    );
}
