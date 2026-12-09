export type AcademicYear = string;

export interface EventItem {
    id: string;
    title: string;
    description: string;
    long_description?: string;
    date: string;
    end_date?: string;
    time?: string;
    location: string;
    image_url?: string;
    type?: string;
    category?: string;
    organizer?: string;
    brochure_url?: string;
    registration_url?: string;
    has_registration: boolean;
    is_past: boolean;
    academicYear?: AcademicYear;
    gallery_images?: string[];
}

export function isEventCompleted(event: EventItem): boolean {
    if (event.is_past) return true;
    if (!event.date) return false;

    try {
        const dateToCheck = event.end_date || event.date;
        const targetDate = new Date(dateToCheck + 'T23:59:59').getTime();
        const now = new Date().getTime();
        return now > targetDate;
    } catch {
        return false;
    }
}

export interface TeamMember {
    id: string;
    name: string;
    role: string;
    category?: string;
    image_url?: string;
    github?: string;
    linkedin?: string;
    instagram?: string;
    email?: string;
    bio?: string;
    graduation_year?: string;
    academicYear?: AcademicYear;
    skills?: string[];
    achievements?: string[];
    display_order?: number;
    created_at?: string;
}

export interface StaffMember {
    id: string;
    name: string;
    designation: string;
    department?: string;
    qualification?: string;
    expertise?: string[];
    email?: string;
    image_url?: string;
    bio?: string;
    display_order?: number;
    created_at?: string;
}

export interface ResourceItem {
    id: string;
    title: string;
    description: string;
    category: string;
    link: string;
    tags?: string[];
    author?: string;
}

export interface ProjectItem {
    id: string;
    title: string;
    category: string;
    abstract: string;
    team: string[];
    advisor: string;
    techStack: string[];
    image: string;
    gallery: string[];
    academicYear?: AcademicYear;
    github?: string;
    demo?: string;
}

export interface NptelItem {
    id: string;
    name: string;
    course: string;
    cert: string;
    score: string;
    year: string;
    academicYear?: AcademicYear;
    isFaculty?: boolean;
}

export interface HighlightItem {
    id: string;
    title: string;
    category: string;
    team: string;
    location: string;
    date: string;
    description: string;
    achievement?: string;
    image: string;
    gallery: string[];
    academicYear?: AcademicYear;
}

export interface FestSubEvent {
    id: string;
    festId: 'vectors' | 'kurukshetra' | 'rhythms';
    title: string;
    organizer: string;
    winner: string;
    runnerUp: string;
    desc: string;
    detailedInfo: string;
    image: string;
    academicYear?: AcademicYear;
    eventGallery: string[];
}

export interface TopperItem {
    id: string;
    semType: 'Odd' | 'Even';
    yearBatch: 'SE' | 'TE' | 'BE';
    rank: string;
    name: string;
    sgpa: string;
}

export interface DomainAwardItem {
    id: string;
    title: string;
    recipient: string;
    domain: string;
}

export interface HomeConfig {
    hero_headline: string;
    hero_subtitle: string;
    announcement_text: string;
    about_text: string;
    stat_members: string;
    stat_events: string;
    stat_workshops: string;
    image_events?: string;
    image_team?: string;
    image_resources?: string;
    image_staff?: string;
}

export interface FestGalleries {
    vectors: string[];
    kurukshetra: string[];
    rhythms: string[];
}

export const DEFAULT_FEST_GALLERIES: FestGalleries = {
    vectors: [],
    kurukshetra: [],
    rhythms: [],
};

export const DEFAULT_HOME_CONFIG: HomeConfig = {
    hero_headline: 'Empowering Tomorrow with AI & Data Science',
    hero_subtitle: 'Department of Artificial Intelligence & Data Science Student Council',
    announcement_text: '🚀 Tech Symposium 2026 Registration Open Now!',
    about_text: 'SHAIDS (Student Association of Artificial Intelligence & Data Science) is dedicated to fostering innovation, technical growth, and collaborative learning across all batches.',
    stat_members: '250+',
    stat_events: '18+',
    stat_workshops: '12+',
    image_events: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80',
    image_team: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&q=80',
    image_resources: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=1200&q=80',
    image_staff: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1200&q=80',
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapHomeConfig(r: Record<string, any>): HomeConfig {
    return {
        hero_headline: r.hero_headline || DEFAULT_HOME_CONFIG.hero_headline,
        hero_subtitle: r.hero_subtitle || DEFAULT_HOME_CONFIG.hero_subtitle,
        announcement_text: r.announcement_text || DEFAULT_HOME_CONFIG.announcement_text,
        about_text: r.about_text || DEFAULT_HOME_CONFIG.about_text,
        stat_members: r.stat_members || DEFAULT_HOME_CONFIG.stat_members,
        stat_events: r.stat_events || DEFAULT_HOME_CONFIG.stat_events,
        stat_workshops: r.stat_workshops || DEFAULT_HOME_CONFIG.stat_workshops,
        image_events: r.image_events || '',
        image_team: r.image_team || '',
        image_resources: r.image_resources || '',
        image_staff: r.image_staff || '',
    };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapEvent(r: Record<string, any>): EventItem {
    return {
        ...r,
        academicYear: r.academic_year || r.academicYear || '2026-27',
        gallery_images: Array.isArray(r.gallery_images) ? r.gallery_images : [],
    } as EventItem;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapTeam(r: Record<string, any>): TeamMember {
    return {
        ...r,
        academicYear: r.academic_year || r.academicYear || '2026-27',
        skills: Array.isArray(r.skills) ? r.skills : [],
        achievements: Array.isArray(r.achievements) ? r.achievements : [],
    } as TeamMember;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapStaff(r: Record<string, any>): StaffMember {
    const nameStr = String(r.name || '');
    const desigStr = String(r.designation || '');
    const isHod = /shilpali\s+(?:[a-z]+\.?\s+)?bansu/i.test(nameStr) || /\bhod\b|head\s+of\s+(?:the\s+)?department/i.test(desigStr);
    const isPrincipal = /sawata\s+(?:[a-z]+\.?\s+)?deore/i.test(nameStr);
    const rawImg = typeof r.image_url === 'string' ? r.image_url.trim() : '';
    const isMissingOrStock = !rawImg || rawImg.includes('unsplash.com');
    const resolvedImage = isMissingOrStock
        ? (isHod ? '/images/hod.png' : isPrincipal ? '/images/principal.png' : r.image_url)
        : r.image_url;

    return {
        ...r,
        image_url: resolvedImage,
        expertise: Array.isArray(r.expertise) ? r.expertise : [],
    } as StaffMember;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapResource(r: Record<string, any>): ResourceItem {
    return {
        ...r,
        tags: Array.isArray(r.tags) ? r.tags : [],
    } as ResourceItem;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapProject(r: Record<string, any>): ProjectItem {
    const rawTech = r.tech_stack || r.techStack;
    return {
        ...r,
        academicYear: r.academic_year || r.academicYear || '2026-27',
        team: Array.isArray(r.team) ? r.team : [],
        techStack: Array.isArray(rawTech) ? rawTech : [],
        gallery: Array.isArray(r.gallery) ? r.gallery : [],
    } as ProjectItem;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapNptel(r: Record<string, any>): NptelItem {
    return {
        ...r,
        academicYear: r.academic_year || r.academicYear || '2026-27',
        isFaculty: r.is_faculty !== undefined ? r.is_faculty : r.isFaculty,
    } as NptelItem;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapHighlight(r: Record<string, any>): HighlightItem {
    return {
        ...r,
        academicYear: r.academic_year || r.academicYear || '2026-27',
        gallery: Array.isArray(r.gallery) ? r.gallery : [],
    } as HighlightItem;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapFestSubEvent(r: Record<string, any>): FestSubEvent {
    const rawGallery = r.event_gallery || r.eventGallery;
    return {
        ...r,
        festId: r.fest_id || r.festId,
        runnerUp: r.runner_up || r.runnerUp,
        desc: r.desc_text || r.desc,
        detailedInfo: r.detailed_info || r.detailedInfo,
        academicYear: r.academic_year || r.academicYear || '2026-27',
        eventGallery: Array.isArray(rawGallery) ? rawGallery : [],
    } as FestSubEvent;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapTopper(r: Record<string, any>): TopperItem {
    return {
        ...r,
        semType: r.sem_type || r.semType,
        yearBatch: r.year_batch || r.yearBatch,
    } as TopperItem;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapDomainAward(r: Record<string, any>): DomainAwardItem {
    return r as DomainAwardItem;
}

/**
 * Resolves live client context records once synced or hydrated from localStorage,
 * falling back to server-fetched initial items so SSR HTML and crawlers render real content.
 */
export function resolveEffectiveItems<T>(
    contextItems: T[] | undefined | null,
    synced: boolean,
    initialItems?: T[] | null
): T[] {
    const safeContext = contextItems || [];
    if (synced || safeContext.length > 0) return safeContext;
    return initialItems ?? [];
}
