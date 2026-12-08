'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { Target, Compass, BookOpen, Cpu, Database, Brain, Globe, ShieldCheck, Building2, Award } from 'lucide-react';

export function AboutOverviewClient() {
    const peos = [
        {
            number: 'PEO 1',
            title: 'Lifelong Learning & Technological Adaptation',
            desc: 'To engage in lifelong learning to adapt with rapidly changing technologies in the field of Artificial Intelligence & Data Science.'
        },
        {
            number: 'PEO 2',
            title: 'Multidisciplinary AI Systems Implementation',
            desc: 'To enhance proficiency across multidisciplinary domains of engineering for the effective implementation of AI systems.'
        },
    ];

    const psos = [
        {
            number: 'PSO 1',
            title: 'Programming, Data Science & Security',
            desc: 'Exhibit proficiency in programming, data science, and security, while extracting insights from the principles of Artificial Intelligence and data science.'
        },
        {
            number: 'PSO 2',
            title: 'Engineering Practices & System Enhancement',
            desc: 'Apply professional engineering practices and strategies for the design, development, implementation & enhancement in AI systems.'
        },
    ];

    const pos = [
        {
            number: 'PO 1',
            title: 'Engineering Knowledge',
            desc: 'Apply knowledge of mathematics, natural science, computing, engineering fundamentals and an engineering specialization as specified in WK1 to WK4 respectively to develop the solution of complex engineering problems.'
        },
        {
            number: 'PO 2',
            title: 'Problem Analysis',
            desc: 'Identify, formulate, review research literature and analyze complex engineering problems reaching substantiated conclusions with consideration for sustainable development. (WK1 to WK4)'
        },
        {
            number: 'PO 3',
            title: 'Design/Development of Solutions',
            desc: 'Design creative solutions for complex engineering problems and design/develop systems/components/processes to meet identified needs with consideration for the public health and safety, whole-life cost, net zero carbon, culture, society and environment as required. (WK5)'
        },
        {
            number: 'PO 4',
            title: 'Conduct Investigations of Complex Problems',
            desc: 'Conduct investigations of complex engineering problems using research-based knowledge including design of experiments, modelling, analysis & interpretation of data to provide valid conclusions. (WK8)'
        },
        {
            number: 'PO 5',
            title: 'The Engineer Tool Usage',
            desc: 'Create, select and apply appropriate techniques, resources and modern engineering & IT tools, including prediction and modelling recognizing their limitations to solve complex engineering problems. (WK2 and WK6)'
        },
        {
            number: 'PO 6',
            title: 'The Engineer and The World',
            desc: 'Analyze and evaluate societal and environmental aspects while solving complex engineering problems for its impact on sustainability with reference to economy, health, safety, legal framework, culture and environment. (WK1, WK5, and WK7)'
        },
        {
            number: 'PO 7',
            title: 'Ethics',
            desc: 'Apply ethical principles and commit to professional ethics, human values, diversity and inclusion; adhere to national & international laws. (WK9)'
        },
        {
            number: 'PO 8',
            title: 'Individual and Collaborative Team Work',
            desc: 'Function effectively as an individual, and as a member or leader in diverse/multi-disciplinary teams.'
        },
        {
            number: 'PO 9',
            title: 'Communication',
            desc: 'Communicate effectively and inclusively within the engineering community and society at large, such as being able to comprehend and write effective reports and design documentation, make effective presentations considering cultural, language, and learning differences.'
        },
        {
            number: 'PO 10',
            title: 'Project Management and Finance',
            desc: 'Apply knowledge and understanding of engineering management principles and economic decision-making and apply these to one\'s own work, as a member and leader in a team, and to manage projects and in multidisciplinary environments.'
        },
        {
            number: 'PO 11',
            title: 'Life-Long Learning',
            desc: 'Recognize the need for, and have the preparation and ability for i) independent and life-long learning ii) adaptability to new and emerging technologies and iii) critical thinking in the broadest context of technological change. (WK8)'
        },
    ];

    const domains = [
        {
            title: 'Machine Learning & Neural Networks',
            icon: Brain,
            desc: 'Supervised, unsupervised, reinforcement learning algorithms, neural network design, and automated MLOps pipelines.'
        },
        {
            title: 'Big Data & Cloud Infrastructure',
            icon: Database,
            desc: 'Distributed computing architectures, high-performance data engineering, and enterprise cloud data pipelines.'
        },
        {
            title: 'Natural Language Processing & GenAI',
            icon: Cpu,
            desc: 'Transformer architectures, large language models (LLMs), semantic analysis, and conversational AI agents.'
        },
        {
            title: 'Computer Vision & Edge Computing',
            icon: Globe,
            desc: 'Real-time image classification, object detection (YOLOv8), pose estimation, and micro-controller edge deployment.'
        },
    ];

    return (
        <div className="space-y-14 text-foreground">
            {/* Department Introduction Banner */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="p-8 md:p-12 rounded-[2.5rem] border border-black/10 dark:border-white/10 bg-white/80 dark:bg-[#07070f]/90 backdrop-blur-xl shadow-xl dark:shadow-2xl relative overflow-hidden"
            >
                <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 rounded-full blur-3xl pointer-events-none" aria-hidden="true" />
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent pointer-events-none" aria-hidden="true" />

                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto] gap-8 lg:gap-12 items-center relative z-10">
                    <div className="space-y-6 min-w-0">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-2xl bg-primary/20 flex items-center justify-center text-primary border border-primary/30 shrink-0">
                                <Building2 size={22} aria-hidden="true" />
                            </div>
                            <span className="px-3.5 py-1 rounded-full bg-primary/20 text-primary text-xs font-black border border-primary/30 uppercase tracking-[0.2em]">
                                About Department
                            </span>
                        </div>

                        <div className="space-y-4 text-sm md:text-base text-muted-foreground leading-relaxed font-normal">
                            <p>
                                The Department of Artificial Intelligence &amp; Data Science (AI&amp;DS) was established in <strong className="text-foreground font-semibold">2021</strong> with an initial intake of 60 students. In recognition of the growing demand for AI professionals and the department&apos;s steady academic progress, the intake was expanded to <strong className="text-amber-600 dark:text-amber-300 font-semibold">120 students</strong> from the Academic Year <strong className="text-foreground font-semibold">2024–25</strong>.
                            </p>
                            <p>
                                The department is committed to providing quality education in Artificial Intelligence, Machine Learning, Data Science, Deep Learning, Computer Vision, and emerging technologies through an industry-oriented curriculum that combines strong theoretical foundations with practical learning.
                            </p>
                            <p>
                                Supported by modern laboratories and a team of qualified, dedicated faculty members, the department fosters innovation, research, technical excellence, and holistic student development. Students actively participate in projects, internships, workshops, seminars, hackathons, coding competitions, certification programs, and research activities.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center justify-center lg:justify-end">
                        <div className="relative w-44 h-44 sm:w-52 sm:h-52 lg:w-64 lg:h-64 flex items-center justify-center">
                            <div
                                aria-hidden="true"
                                className="absolute inset-2 rounded-full bg-primary/20 dark:bg-primary/25 blur-3xl pointer-events-none"
                            />
                            <Image
                                src="/images/shaids-logo.png"
                                alt="SHAIDS — Student's Hub of Artificial Intelligence & Data Science Logo"
                                fill
                                sizes="(max-width: 640px) 176px, (max-width: 1024px) 208px, 256px"
                                className="object-contain relative z-10 drop-shadow-[0_0_28px_rgba(139,92,246,0.22)] dark:drop-shadow-[0_0_32px_rgba(255,255,255,0.16)]"
                                priority
                            />
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Vision & Mission Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Vision */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    whileHover={{ y: -6, transition: { type: 'spring', stiffness: 300, damping: 20 } }}
                    className="p-8 md:p-10 rounded-[2.5rem] border border-primary/30 bg-white/90 dark:bg-[#0c0919]/90 dark:bg-gradient-to-br dark:from-primary/20 dark:to-transparent space-y-5 shadow-lg dark:shadow-[0_8px_32px_rgba(0,0,0,0.6)] relative overflow-hidden group min-w-0"
                >
                    <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent pointer-events-none" aria-hidden="true" />
                    <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center text-primary border border-primary/30 group-hover:scale-110 transition-transform duration-300">
                        <Target size={28} aria-hidden="true" />
                    </div>
                    <h2 className="text-2xl md:text-3xl font-black text-foreground tracking-tight">Department Vision</h2>
                    <p className="text-foreground/90 dark:text-slate-200 leading-relaxed text-base md:text-lg font-medium italic">
                        &ldquo;To develop professionals in Artificial Intelligence &amp; Data Science Engineering who are socially responsible to meet the needs of society and industries.&rdquo;
                    </p>
                </motion.div>

                {/* Mission */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
                    whileHover={{ y: -6, transition: { type: 'spring', stiffness: 300, damping: 20 } }}
                    className="p-8 md:p-10 rounded-[2.5rem] border border-secondary/30 bg-white/90 dark:bg-[#0c0919]/90 dark:bg-gradient-to-br dark:from-secondary/20 dark:to-transparent space-y-5 shadow-lg dark:shadow-[0_8px_32px_rgba(0,0,0,0.6)] relative overflow-hidden group min-w-0"
                >
                    <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-secondary/40 to-transparent pointer-events-none" aria-hidden="true" />
                    <div className="w-14 h-14 rounded-2xl bg-secondary/20 flex items-center justify-center text-secondary border border-secondary/30 group-hover:scale-110 transition-transform duration-300">
                        <Compass size={28} aria-hidden="true" />
                    </div>
                    <h2 className="text-2xl md:text-3xl font-black text-foreground tracking-tight">Department Mission</h2>
                    <ul className="text-foreground/90 dark:text-slate-200 leading-relaxed text-sm md:text-base font-medium space-y-3">
                        <li className="flex items-start gap-3">
                            <span className="w-2 h-2 rounded-full bg-secondary mt-2 shrink-0" aria-hidden="true" />
                            <span>To offer a strong base knowledge through theory, hands-on lab experience, and the use of the latest technology.</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <span className="w-2 h-2 rounded-full bg-secondary mt-2 shrink-0" aria-hidden="true" />
                            <span>To offer a platform for engaging with professionals from the industry.</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <span className="w-2 h-2 rounded-full bg-secondary mt-2 shrink-0" aria-hidden="true" />
                            <span>To inculcate social awareness through co-curricular and extracurricular activities.</span>
                        </li>
                    </ul>
                </motion.div>
            </div>

            {/* Core Domains */}
            <div className="space-y-6">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    className="flex items-center gap-3"
                >
                    <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">Core Technical Domains</h2>
                    <div className="h-px flex-1 bg-gradient-to-r from-black/10 dark:from-white/10 to-transparent" aria-hidden="true" />
                </motion.div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {domains.map((dom, i) => {
                        const Icon = dom.icon;
                        return (
                            <motion.div
                                key={dom.title}
                                initial={{ opacity: 0, y: 25 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 'some' }}
                                transition={{ duration: 0.5, delay: i * 0.1, ease: "easeOut" }}
                                whileHover={{ y: -6, transition: { type: 'spring', stiffness: 300, damping: 20 } }}
                                className="p-6 rounded-3xl border border-black/10 dark:border-white/10 bg-white/80 dark:bg-white/5 space-y-3 hover:border-primary/40 hover:bg-black/5 dark:hover:bg-white/10 transition-colors duration-300 shadow-md dark:shadow-lg group relative overflow-hidden min-w-0"
                            >
                                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20 group-hover:scale-110 transition-transform duration-300">
                                    <Icon size={24} aria-hidden="true" />
                                </div>
                                <h3 className="font-bold text-lg text-foreground leading-snug">{dom.title}</h3>
                                <p className="text-sm text-muted-foreground leading-relaxed">{dom.desc}</p>
                            </motion.div>
                        );
                    })}
                </div>
            </div>

            {/* PEO & PSO Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* PEOs */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.6 }}
                    className="p-8 md:p-10 rounded-[2.5rem] border border-black/[0.08] dark:border-white/15 bg-white/90 dark:bg-[#0c0919]/90 backdrop-blur-2xl space-y-6 shadow-lg dark:shadow-[0_8px_32px_rgba(0,0,0,0.6)] relative overflow-hidden min-w-0"
                >
                    <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent pointer-events-none" aria-hidden="true" />
                    <h2 className="text-2xl font-black flex items-center gap-3 text-foreground">
                        <BookOpen className="text-primary shrink-0" size={24} aria-hidden="true" />
                        Program Educational Objectives (PEOs)
                    </h2>
                    <p className="text-xs md:text-sm text-muted-foreground font-medium -mt-2">
                        After successful completion of the program, the graduates will be able to:
                    </p>
                    <div className="space-y-4">
                        {peos.map((peo, i) => (
                            <motion.div
                                key={peo.number}
                                initial={{ opacity: 0, x: -10 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true, amount: 'some' }}
                                transition={{ duration: 0.4, delay: i * 0.1 }}
                                className="p-5 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 space-y-2 hover:border-primary/30 transition-all"
                            >
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className="px-2.5 py-0.5 rounded-md bg-primary/20 text-primary text-xs font-black tracking-wider uppercase border border-primary/30">
                                        {peo.number}
                                    </span>
                                    <h3 className="font-bold text-base text-foreground">{peo.title}</h3>
                                </div>
                                <p className="text-sm text-muted-foreground leading-relaxed pl-1">{peo.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>

                {/* PSOs */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                    className="p-8 md:p-10 rounded-[2.5rem] border border-black/[0.08] dark:border-white/15 bg-white/90 dark:bg-[#0c0919]/90 backdrop-blur-2xl space-y-6 shadow-lg dark:shadow-[0_8px_32px_rgba(0,0,0,0.6)] relative overflow-hidden min-w-0"
                >
                    <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-secondary/30 to-transparent pointer-events-none" aria-hidden="true" />
                    <h2 className="text-2xl font-black flex items-center gap-3 text-foreground">
                        <ShieldCheck className="text-secondary shrink-0" size={24} aria-hidden="true" />
                        Program Specific Outcomes (PSOs)
                    </h2>
                    <div className="space-y-4">
                        {psos.map((pso, i) => (
                            <motion.div
                                key={pso.number}
                                initial={{ opacity: 0, x: -10 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true, amount: 'some' }}
                                transition={{ duration: 0.4, delay: i * 0.1 }}
                                className="p-5 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 space-y-2 hover:border-secondary/30 transition-all"
                            >
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className="px-2.5 py-0.5 rounded-md bg-secondary/20 text-secondary text-xs font-black tracking-wider uppercase border border-secondary/30">
                                        {pso.number}
                                    </span>
                                    <h3 className="font-bold text-base text-foreground">{pso.title}</h3>
                                </div>
                                <p className="text-sm text-muted-foreground leading-relaxed pl-1">{pso.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* Program Outcomes (POs) */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.6 }}
                className="p-8 md:p-10 rounded-[2.5rem] border border-black/[0.08] dark:border-white/15 bg-white/90 dark:bg-[#0c0919]/90 backdrop-blur-2xl space-y-6 shadow-lg dark:shadow-[0_8px_32px_rgba(0,0,0,0.6)] relative overflow-hidden min-w-0"
            >
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/30 to-transparent pointer-events-none" aria-hidden="true" />
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h2 className="text-2xl font-black flex items-center gap-3 text-foreground">
                        <Award className="text-amber-600 dark:text-amber-400 shrink-0" size={24} aria-hidden="true" />
                        Program Outcomes (POs)
                    </h2>
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        11 Graduate Attributes (PO 1 – PO 11)
                    </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {pos.map((po, i) => (
                        <motion.div
                            key={po.number}
                            initial={{ opacity: 0, y: 12 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 'some' }}
                            transition={{ duration: 0.35, delay: i * 0.04 }}
                            className={`p-5 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 space-y-2 hover:border-amber-500/30 transition-all min-w-0 ${i === pos.length - 1 ? 'md:col-span-2' : ''}`}
                        >
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className="px-2.5 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-black tracking-wider uppercase border border-amber-500/30">
                                    {po.number}
                                </span>
                                <h3 className="font-bold text-base text-foreground">{po.title}</h3>
                            </div>
                            <p className="text-sm text-muted-foreground leading-relaxed pl-1">{po.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </motion.div>
        </div>
    );
}
