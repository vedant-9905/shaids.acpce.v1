'use client';

import type { ComponentType } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Quote, UserCheck, Shield, HeartHandshake, Crown, Terminal } from 'lucide-react';

interface LeadershipMessage {
    title: string;
    name: string;
    role: string;
    badge: string;
    badgeBg: string;
    icon: ComponentType<{ size?: number; className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
    quote: string;
    image: string;
    tier: 'faculty' | 'student';
}

function MessageCard({ item, idx, className = '' }: { item: LeadershipMessage; idx: number; className?: string }) {
    const Icon = item.icon;
    const isFaculty = item.tier === 'faculty';

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.6, delay: idx * 0.1, ease: "easeOut" }}
            whileHover={{ y: -4, transition: { type: 'spring', stiffness: 300, damping: 20 } }}
            className={`${isFaculty ? 'p-6 sm:p-8 rounded-[2.5rem]' : 'p-5 sm:p-6 rounded-[2rem]'} border border-black/[0.08] dark:border-white/15 bg-white/90 dark:bg-[#0c0919]/90 backdrop-blur-2xl relative overflow-hidden group hover:border-black/20 dark:hover:border-white/30 transition-all shadow-lg dark:shadow-[0_8px_32px_rgba(0,0,0,0.6)] min-w-0 ${className}`}
        >
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-black/10 dark:via-white/20 to-transparent z-10 pointer-events-none" aria-hidden="true" />

            <div className={`flex flex-col sm:flex-row items-center sm:items-start ${isFaculty ? 'gap-6 sm:gap-8' : 'gap-4 sm:gap-5'}`}>
                {/* Portrait Photo */}
                <div
                    className={`relative aspect-[4/5] overflow-hidden border border-black/10 dark:border-white/15 shrink-0 bg-black/5 dark:bg-white/5 ${
                        isFaculty
                            ? 'w-52 sm:w-56 md:w-64 lg:w-72 rounded-3xl shadow-lg'
                            : 'w-28 sm:w-32 md:w-36 rounded-2xl shadow-md'
                    }`}
                >
                    <Image
                        fill
                        src={item.image}
                        alt={item.name}
                        sizes={
                            isFaculty
                                ? '(max-width: 640px) 208px, (max-width: 768px) 224px, (max-width: 1024px) 256px, 288px'
                                : '(max-width: 640px) 112px, (max-width: 768px) 128px, 144px'
                        }
                        className="w-full h-full object-cover object-[50%_25%] group-hover:scale-105 transition-transform duration-500"
                    />
                </div>

                {/* Adjacent Text Content */}
                <div className={`flex-1 min-w-0 w-full ${isFaculty ? 'space-y-5' : 'space-y-3'}`}>
                    <div className="flex items-center justify-between gap-2">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${item.badgeBg}`}>
                            {item.badge}
                        </span>
                        <div className={`${isFaculty ? 'w-10 h-10 rounded-2xl' : 'w-8 h-8 rounded-xl'} bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 flex items-center justify-center text-muted-foreground group-hover:text-foreground group-hover:bg-black/10 dark:group-hover:bg-white/10 group-hover:scale-110 transition-all shrink-0`}>
                            <Icon size={isFaculty ? 20 : 16} aria-hidden="true" />
                        </div>
                    </div>

                    <div>
                        <h2 className={`${isFaculty ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'} font-black text-foreground tracking-tight`}>
                            {item.name}
                        </h2>
                        <p className={`${isFaculty ? 'text-xs sm:text-sm' : 'text-xs'} font-semibold text-primary mt-0.5`}>
                            {item.role}
                        </p>
                        <p className={`${isFaculty ? 'text-xs' : 'text-[11px]'} text-muted-foreground mt-0.5`}>
                            {item.title}
                        </p>
                    </div>

                    <div className={`relative border-t border-black/10 dark:border-white/10 ${isFaculty ? 'pt-4' : 'pt-3'}`}>
                        <Quote
                            className={`text-black/10 dark:text-white/10 absolute -left-1 pointer-events-none group-hover:text-primary/20 transition-colors ${
                                isFaculty ? 'w-8 h-8 top-2' : 'w-6 h-6 top-2'
                            }`}
                            aria-hidden="true"
                        />
                        <p
                            className={`text-muted-foreground leading-relaxed italic relative z-10 font-medium group-hover:text-foreground transition-colors ${
                                isFaculty ? 'text-sm md:text-base pl-7' : 'text-xs sm:text-sm pl-5'
                            }`}
                        >
                            &ldquo;{item.quote}&rdquo;
                        </p>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

export function AboutMessagesClient() {
    const messages: LeadershipMessage[] = [
        {
            title: "Principal's Message",
            name: "Dr. Sawata R. Deore",
            role: "Principal, ACPCE (BE, ME, PhD Tech.)",
            badge: "Institutional Leadership",
            badgeBg: "bg-blue-500/20 text-blue-700 dark:text-blue-400 border-blue-500/30",
            icon: Shield,
            quote: "Our main aim is to create, nurture and shape technical professionals with skills to face the ever changing social, economical and technical landscape of our country. We provide high-end undergraduate education and research opportunities in new frontiers of Engineering and Technology. We provide opportunities to the students for interaction with the experts from the industry through Guest Lectures, Industrial Visits, Vocational Training (internship). We have excellent faculty, state-of-the-art infrastructure and laboratories. Spacious campus, digital library and peaceful atmosphere ensures that learning becomes a wonderful experience.",
            image: "/images/principal.png",
            tier: 'faculty',
        },
        {
            title: "Head of Department (HoD) Message",
            name: "Prof. Shilpali P. Bansu",
            role: "Head of Department & Assistant Professor, AI & DS (BE, ME)",
            badge: "Academic Leadership",
            badgeBg: "bg-primary/20 text-primary border-primary/30",
            icon: UserCheck,
            quote: "Welcome to the Department of Artificial Intelligence and Data Science!! As the Head of this department, established in 2020-21, I am happy to welcome you. Our goal is to provide top-quality education and encourage innovative research in AI and data science. We want to give our students the skills and knowledge they need to succeed in today's tech-driven world. AI and data science are changing many industries and parts of our lives. Our courses mix strong theoretical knowledge with practical applications, preparing our students to face real-world challenges and become future leaders. Our modern facilities and resources help students work on hands-on projects and cutting-edge research. Our faculty consists of experienced educators and researchers who love their fields and are dedicated to mentoring the next generation of AI and data science professionals. They have expertise in various areas like machine learning, big data, and natural language processing, ensuring our students get a well-rounded and current education. We are proud of our diverse and vibrant community, where students, faculty, and staff collaborate to create a supportive environment that promotes learning, innovation, and personal growth. Whether you are a prospective student, or current student, we invite you to explore the opportunities in our department. Thank you for your interest in the Department of Artificial Intelligence and Data Science. We look forward to your participation and contributions to the exciting world of AI and data science.",
            image: "/images/hod.png",
            tier: 'faculty',
        },
        {
            title: "SHAIDS President's Message",
            name: "Jay Nagavkar",
            role: "President, SHAIDS",
            badge: "SHAIDS President",
            badgeBg: "bg-amber-500/20 text-amber-700 dark:text-amber-400 border-amber-500/30",
            icon: Crown,
            quote: "Leading the SHAIDS student body has been an incredible journey. Our objective is to build an inspiring platform for technical excellence, research collaborations, hackathons, and vibrant events like Vectors, Kurukshetra, and Rhythms.",
            image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80",
            tier: 'student',
        },
        {
            title: "SHAIDS Vice President's Message",
            name: "Atharva Mule",
            role: "Vice President, SHAIDS",
            badge: "SHAIDS Vice President",
            badgeBg: "bg-pink-500/20 text-pink-700 dark:text-pink-400 border-pink-500/30",
            icon: HeartHandshake,
            quote: "As Vice President, my focus was on seamless event execution, workshop organization, and fostering student welfare across all batches in AI & DS.",
            image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80",
            tier: 'student',
        },
        {
            title: "SHAIDS Technical Secretary's Message",
            name: "Vedant Mahamunkar",
            role: "Technical Secretary, SHAIDS",
            badge: "SHAIDS Technical Secretary",
            badgeBg: "bg-cyan-500/20 text-cyan-700 dark:text-cyan-400 border-cyan-500/30",
            icon: Terminal,
            quote: "As Technical Secretary of SHAIDS, my goal has been to bridge classroom learning with real-world engineering—through hands-on technical workshops, coding initiatives, and building digital platforms that empower every student in the AI & DS department.",
            image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&q=80",
            tier: 'student',
        }
    ];

    const facultyMessages = messages.filter(m => m.tier === 'faculty');
    const studentMessages = messages.filter(m => m.tier === 'student');

    return (
        <div className="space-y-10 text-foreground">
            {/* Institutional & Department Leadership */}
            <div className="flex flex-col gap-8">
                {facultyMessages.map((item, idx) => (
                    <MessageCard key={item.name} item={item} idx={idx} />
                ))}
            </div>

            {/* SHAIDS Student Leadership (compact 2-column cards, centered odd last card) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {studentMessages.map((item, idx) => {
                    const isCenteredOddLast = studentMessages.length % 2 === 1 && idx === studentMessages.length - 1;
                    return (
                        <MessageCard
                            key={item.name}
                            item={item}
                            idx={idx + facultyMessages.length}
                            className={isCenteredOddLast ? 'lg:col-span-2 lg:w-[calc(50%-0.75rem)] lg:mx-auto' : ''}
                        />
                    );
                })}
            </div>
        </div>
    );
}
