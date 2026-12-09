import {
  PortfolioLanguage,
  PortfolioRecord,
  PortfolioSectionKey,
  TemplateId,
  TemplateMetadata,
} from '../types/portfolio';

export const STUDIO_IMAGES = {
  heroStudio: '/src/assets/images/hero_studio_showcase_1796836782495.jpg',
  avatarDeveloper: '/src/assets/images/avatar_developer_1796836782368.jpg',
  avatarDesigner: '/src/assets/images/avatar_designer_1796836783413.jpg',
  projectFintech: '/src/assets/images/project_fintech_dashboard_1796836783017.jpg',
  projectBrand: '/src/assets/images/project_brand_monograph_1796836784983.jpg',
  projectSpatial: '/src/assets/images/project_spatial_app_1796836783785.jpg',
};

export const DEFAULT_SECTION_ORDER: PortfolioSectionKey[] = [
  'about',
  'projects',
  'skills',
  'experience',
  'education',
  'contact',
];

export const TEMPLATE_CATALOG: TemplateMetadata[] = [
  {
    id: 'developer',
    name: 'Developer',
    nameAr: 'مطوّر برمجيات',
    audience: 'Software & Systems Engineers',
    audienceAr: 'مهندسو البرمجيات والأنظمة',
    description:
      'Structured engineering monograph with tabular technical specs, categorized skill matrix, and architecture project cards.',
    descriptionAr:
      'تصميم هندسي منظم يبرز المواصفات التقنية، ومصفوفة المهارات المصنفة، وبطاقات المشاريع المعمارية.',
    defaultAccent: '#477BFF',
    defaultSecondary: '#32B5FF',
    defaultThemeMode: 'dark',
    defaultFontPreset: 'mono-tech',
    defaultHeroAlignment: 'split',
  },
  {
    id: 'designer',
    name: 'Designer',
    nameAr: 'مصمم إبداعي',
    audience: 'Product & Brand Designers',
    audienceAr: 'مصممو المنتجات والهويات',
    description:
      'Gallery-first editorial layout with generous whitespace, interactive project lightbox previews, and serif/sans pairing.',
    descriptionAr:
      'تخطيط تحريري يضع الأعمال البصرية في الواجهة مع مساحات بيضاء متوازنة ومعرض تفاعلي للمشاريع.',
    defaultAccent: '#8366F2',
    defaultSecondary: '#477BFF',
    defaultThemeMode: 'light',
    defaultFontPreset: 'editorial',
    defaultHeroAlignment: 'split',
  },
  {
    id: 'student',
    name: 'Student',
    nameAr: 'طالب وخريج',
    audience: 'Graduates & Academic Researchers',
    audienceAr: 'الطلبة والباحثون الأكاديميون',
    description:
      'Achievement-oriented layout highlighting academic background, capstone builds, honors, and internship readiness.',
    descriptionAr:
      'تخطيط يركز على الإنجاز الأكاديمي، ومشاريع التخرج، والمنح والتدريب العملي بوضوح.',
    defaultAccent: '#32B5FF',
    defaultSecondary: '#477BFF',
    defaultThemeMode: 'light',
    defaultFontPreset: 'manrope',
    defaultHeroAlignment: 'split',
  },
  {
    id: 'freelancer',
    name: 'Freelancer',
    nameAr: 'مستقل واستشاري',
    audience: 'Independent Consultants & Studios',
    audienceAr: 'المستقلون والاستشاريون',
    description:
      'Conversion-oriented consultant showcase with numbered service offerings, client outcomes, and direct inquiry block.',
    descriptionAr:
      'واجهة استشارية تبرز الخدمات المرقّمة، ونتائج العملاء الموثقة، وقسم التواصل المباشر.',
    defaultAccent: '#8366F2',
    defaultSecondary: '#32B5FF',
    defaultThemeMode: 'dark',
    defaultFontPreset: 'manrope',
    defaultHeroAlignment: 'centered',
  },
  {
    id: 'minimal',
    name: 'Minimal Professional',
    nameAr: 'احترافي بسيط',
    audience: 'Executives, Writers & Architects',
    audienceAr: 'التنفيذيون والكتّاب والمعماريون',
    description:
      'Swiss grid typography with hairline dividers, two-column index reading rhythm, and crisp print-ready proportions.',
    descriptionAr:
      'شبكة سويسرية نقية بخطوط فاصلة دقيقة وتوزيع عمودي مريح للقراءة والطباعة.',
    defaultAccent: '#0B1220',
    defaultSecondary: '#477BFF',
    defaultThemeMode: 'light',
    defaultFontPreset: 'manrope',
    defaultHeroAlignment: 'minimal',
  },
];

export const ACCENT_PRESETS = [
  { name: 'Electric Violet', hex: '#8366F2' },
  { name: 'Cobalt Blue', hex: '#477BFF' },
  { name: 'Sky Cyan', hex: '#32B5FF' },
  { name: 'Obsidian Ink', hex: '#0B1220' },
  { name: 'Forest Emerald', hex: '#10B981' },
  { name: 'Amber Ochre', hex: '#D97706' },
  { name: 'Studio Crimson', hex: '#E11D48' },
];

function uid(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

export function createPortfolioFromTemplate(
  template: TemplateId,
  language: PortfolioLanguage = 'en',
  customTitle?: string
): PortfolioRecord {
  const meta =
    TEMPLATE_CATALOG.find((item) => item.id === template) || TEMPLATE_CATALOG[0];
  const now = new Date().toISOString();

  if (language === 'ar') {
    const arNames: Record<TemplateId, { name: string; role: string; title: string }> = {
      developer: {
        name: 'طارق العتيبي',
        role: 'مهندس برمجيات أول ومعماري واجهات',
        title: customTitle || 'طارق العتيبي — ملف مطوّر',
      },
      designer: {
        name: 'سارة المنصور',
        role: 'مصممة منتجات رقمية وهويات بصرية',
        title: customTitle || 'سارة المنصور — معرض التصميم',
      },
      student: {
        name: 'نور الهدى كريم',
        role: 'خريجة علوم الحاسوب والذكاء التفاعلي',
        title: customTitle || 'نور الهدى — الملف الأكاديمي',
      },
      freelancer: {
        name: 'رامي الخوري',
        role: 'مستشار تجربة مستخدم وتطوير ويب مستقل',
        title: customTitle || 'رامي الخوري — خدمات استشارية',
      },
      minimal: {
        name: 'ليلى الشريف',
        role: 'مديرة استراتيجية رقمية ومعمارية معلومات',
        title: customTitle || 'ليلى الشريف — السيرة الاحترافية',
      },
    };

    const selected = arNames[template];
    return {
      id: uid('pf'),
      title: selected.title,
      template,
      language: 'ar',
      createdAt: now,
      updatedAt: now,
      personal: {
        fullName: selected.name,
        role: selected.role,
        tagline:
          'أصمم وأطوّر تجارب رقمية سريعة، متزنة، وقابلة للتوسع بمعايير هندسية وبصرية دقيقة.',
        bio: 'أعمل عند تقاطع التصميم المنهجي وهندسة الواجهات الحديثة. خلال السنوات الماضية قمت ببناء أنظمة تصميم متكاملة ومنصات ويب عالية الأداء تدعم اللغتين العربية والإنجليزية بانسيابية تامة.',
        location: 'دبي · الرياض',
        availability: 'متاح للمشاريع الاستشارية والعمل عن بُعد',
        avatarUrl:
          template === 'designer' || template === 'minimal'
            ? STUDIO_IMAGES.avatarDesigner
            : STUDIO_IMAGES.avatarDeveloper,
        resumeUrl: 'https://example.com/cv.pdf',
      },
      skills: [
        { id: uid('sk'), name: 'React & TypeScript', category: 'الهندسة', level: 95 },
        { id: uid('sk'), name: 'أنظمة التصميم (Design Systems)', category: 'التصميم', level: 92 },
        { id: uid('sk'), name: 'واجهات RTL العربية', category: 'التجربة', level: 96 },
        { id: uid('sk'), name: 'Tailwind CSS & Motion', category: 'الواجهات', level: 90 },
        { id: uid('sk'), name: 'هندسة الأداء والوصولية', category: 'الجودة', level: 88 },
        { id: uid('sk'), name: 'Figma & التنميط السريع', category: 'التصميم', level: 91 },
      ],
      projects: [
        {
          id: uid('pr'),
          title: 'منصة ميزان للتحليلات المالية',
          category: 'تطبيق ويب مالي',
          year: '2026',
          summary:
            'لوحة تحكم لحظية لإدارة السيولة والمحافظ الاستثمارية مع رسوم بيانية عالية الكثافة ووضع ليلي متكامل.',
          impact: 'خفض زمن مراجعة التقارير اليومية بنسبة 42٪ عبر إعادة هيكلة الجداول التفاعلية.',
          imageUrl: STUDIO_IMAGES.projectFintech,
          liveUrl: 'https://example.com/mizan',
          repoUrl: 'https://github.com/example/mizan',
          tags: ['TypeScript', 'React', 'Analytics', 'RTL'],
        },
        {
          id: uid('pr'),
          title: 'دليل هوية دار العمارة المعاصرة',
          category: 'هوية بصرية ونظام شبكي',
          year: '2025',
          summary:
            'نظام طباعي ثنائي اللغة وكتاب إرشادات متكامل يربط المطبوعات الورقية بالمعرض الرقمي.',
          impact: 'توحيد 14 نقطة اتصال رقمية ومطبوعة ضمن نظام شبكي سويسري مرن.',
          imageUrl: STUDIO_IMAGES.projectBrand,
          liveUrl: 'https://example.com/dar-architecture',
          repoUrl: '',
          tags: ['Typography', 'Editorial Grid', 'Branding'],
        },
        {
          id: uid('pr'),
          title: 'استوديو أرشيف التصوير الفضائي',
          category: 'معرض أعمال تفاعلي',
          year: '2025',
          summary:
            'تطبيق ويب خفيف لاستعراض الأرشيف الفوتوغرافي بدقة عالية مع تنقل بلوحة المفاتيح وتصدير سريع.',
          impact: 'تحقيق سرعة تحميل أولية أقل من 0.8 ثانية عبر ضغط الصور التكيّفي.',
          imageUrl: STUDIO_IMAGES.projectSpatial,
          liveUrl: 'https://example.com/archive-studio',
          repoUrl: 'https://github.com/example/archive-studio',
          tags: ['Performance', 'Gallery', 'Web App'],
        },
      ],
      experience: [
        {
          id: uid('ex'),
          role: 'قائد تصميم وهندسة واجهات',
          company: 'استوديو مدار الرقمي',
          period: '2023 — الحاضر',
          location: 'دبي',
          description:
            'قيادة فريق متعدد التخصصات لبناء منصات SaaS ثنائية اللغة وتأسيس مكتبة مكونات موحدة.',
        },
        {
          id: uid('ex'),
          role: 'مصمم ومطور واجهات أول',
          company: 'شركة سحابة للتقنية',
          period: '2020 — 2023',
          location: 'الرياض',
          description:
            'تطوير لوحات تحكم تحليلية وتقليل حجم حزمة المتصفح بنسبة 35٪ عبر تحسين البنية البرمجية.',
        },
      ],
      education: [
        {
          id: uid('ed'),
          degree: 'بكالوريوس هندسة البرمجيات وتصميم التفاعل',
          institution: 'جامعة الملك فهد / كلية الحوسبة',
          period: '2016 — 2020',
          details: 'مرتبة الشرف الأولى · مشروع التخرج في تحسين تجربة القراءة العربية على الويب.',
        },
      ],
      contact: {
        email: 'hello@skillspace.studio',
        phone: '+971 50 482 1900',
        website: 'https://skillspace.studio',
        github: 'https://github.com/skillspace',
        linkedin: 'https://linkedin.com/in/skillspace',
        dribbble: 'https://dribbble.com/skillspace',
        twitter: 'https://x.com/skillspace',
        ctaLabel: 'تواصل لبدء مشروع جديد',
      },
      customization: {
        accentColor: meta.defaultAccent,
        secondaryColor: meta.defaultSecondary,
        themeMode: meta.defaultThemeMode,
        fontPreset: 'arabic-modern',
        density: 'balanced',
        heroAlignment: meta.defaultHeroAlignment,
        projectColumns: template === 'minimal' ? 1 : 2,
        showAvatar: true,
        sectionOrder: [...DEFAULT_SECTION_ORDER],
        visibleSections: {
          about: true,
          skills: true,
          projects: true,
          experience: true,
          education: true,
          contact: true,
        },
      },
    };
  }

  const enProfiles: Record<
    TemplateId,
    { name: string; role: string; title: string; tagline: string; bio: string; avatar: string }
  > = {
    developer: {
      name: 'Elena Vance',
      role: 'Staff Frontend & Systems Engineer',
      title: customTitle || 'Elena Vance — Developer Portfolio',
      tagline:
        'Architecting low-latency web interfaces, local-first engines, and resilient design systems.',
      bio: 'Over eight years building browser-native developer tools, real-time financial telemetry, and accessible component libraries. Focused on deterministic UI state, crisp typography, and sub-50ms interaction budgets.',
      avatar: STUDIO_IMAGES.avatarDeveloper,
    },
    designer: {
      name: 'Maya Lin-Khoury',
      role: 'Principal Product & Editorial Designer',
      title: customTitle || 'Maya Lin-Khoury — Design Studio',
      tagline:
        'Shaping calm digital products, Swiss typographic systems, and tactile brand monographs.',
      bio: 'I partner with technical founders and cultural institutions to translate complex software workflows into clear, memorable visual systems across web, print, and spatial interfaces.',
      avatar: STUDIO_IMAGES.avatarDesigner,
    },
    student: {
      name: 'Liam Carter',
      role: 'B.S. Computer Science & Human-Computer Interaction',
      title: customTitle || 'Liam Carter — Academic & Project Archive',
      tagline:
        'Senior undergraduate researching local-first collaboration tools and accessible typography.',
      bio: 'Class of 2026 Honors candidate specializing in interactive systems, browser graphics, and human-centered software engineering. Seeking full-time Product Engineering roles.',
      avatar: STUDIO_IMAGES.avatarDeveloper,
    },
    freelancer: {
      name: 'Julian Mercer',
      role: 'Independent Product Strategist & Full-Stack Consultant',
      title: customTitle || 'Julian Mercer — Advisory & Builds',
      tagline:
        'Helping seed-to-Series B SaaS teams ship flagship web applications in focused 4-week sprints.',
      bio: 'Over 30 shipped product engagements across fintech, developer infrastructure, and B2B SaaS. Direct senior execution from architectural specification through production deployment.',
      avatar: STUDIO_IMAGES.avatarDesigner,
    },
    minimal: {
      name: 'Clara Lindqvist',
      role: 'Design Director & Systems Architect',
      title: customTitle || 'Clara Lindqvist — Monograph',
      tagline:
        'Clarity through reduction. Structured digital architecture for enduring products.',
      bio: 'Twelve years leading multidisciplinary design engineering teams in Zurich and London. Specializing in editorial commerce, financial tooling, and bilingual typography.',
      avatar: STUDIO_IMAGES.avatarDesigner,
    },
  };

  const p = enProfiles[template];

  return {
    id: uid('pf'),
    title: p.title,
    template,
    language: 'en',
    createdAt: now,
    updatedAt: now,
    personal: {
      fullName: p.name,
      role: p.role,
      tagline: p.tagline,
      bio: p.bio,
      location: 'London · Remote (UTC+0)',
      availability:
        template === 'student'
          ? 'Available for 2026 Full-Time Engineering Roles'
          : 'Booking Q1–Q2 Select Engagements',
      avatarUrl: p.avatar,
      resumeUrl: 'https://example.com/resume.pdf',
    },
    skills: [
      { id: uid('sk'), name: 'TypeScript & React 19', category: 'Engineering', level: 96 },
      { id: uid('sk'), name: 'Design Systems & Tokens', category: 'Architecture', level: 94 },
      { id: uid('sk'), name: 'IndexedDB & Local-First Sync', category: 'Storage', level: 90 },
      { id: uid('sk'), name: 'Web Performance & A11y', category: 'Quality', level: 92 },
      { id: uid('sk'), name: 'Editorial & Swiss Grids', category: 'Design', level: 88 },
      { id: uid('sk'), name: 'Node.js & Edge APIs', category: 'Backend', level: 85 },
    ],
    projects: [
      {
        id: uid('pr'),
        title: 'LedgerFlow Institutional Terminal',
        category: 'Fintech SaaS Interface',
        year: '2026',
        summary:
          'High-density multi-asset treasury workspace built with keyboard-first navigation, tabular numerals, and real-time allocation charts.',
        impact: 'Reduced portfolio reconciliation time by 44% across 18 institutional desks.',
        imageUrl: STUDIO_IMAGES.projectFintech,
        liveUrl: 'https://example.com/ledgerflow',
        repoUrl: 'https://github.com/example/ledgerflow',
        tags: ['TypeScript', 'React', 'Data Visualization'],
      },
      {
        id: uid('pr'),
        title: 'Stadion CH Editorial Monograph',
        category: 'Brand Identity & Print System',
        year: '2025',
        summary:
          'Comprehensive Swiss grid guidelines and digital exhibition catalog uniting architectural photography with bilingual typography.',
        impact: 'Adopted across 12 museum publications and a 400-page annual monograph.',
        imageUrl: STUDIO_IMAGES.projectBrand,
        liveUrl: 'https://example.com/stadion-ch',
        repoUrl: '',
        tags: ['Swiss Grid', 'Typography', 'Print & Web'],
      },
      {
        id: uid('pr'),
        title: 'Studio Archive Contact Sheet',
        category: 'Creative Tooling',
        year: '2025',
        summary:
          'Offline-capable photography archive and client proofing application with instant ZIP bundle exports and responsive lightboxes.',
        impact: 'Processed 12,000+ high-resolution frames with zero server latency.',
        imageUrl: STUDIO_IMAGES.projectSpatial,
        liveUrl: 'https://example.com/studio-archive',
        repoUrl: 'https://github.com/example/studio-archive',
        tags: ['IndexedDB', 'JSZip', 'Media Grid'],
      },
    ],
    experience: [
      {
        id: uid('ex'),
        role: template === 'student' ? 'Software Engineering Intern' : 'Principal Product Engineer',
        company: template === 'student' ? 'Linear Systems Lab' : 'Northbridge Studio',
        period: '2024 — Present',
        location: 'London, UK',
        description:
          'Led architecture of a multi-tenant browser studio workspace with offline persistence, real-time document preview, and multi-format publishing.',
      },
      {
        id: uid('ex'),
        role: template === 'student' ? 'Undergraduate Teaching Fellow' : 'Senior UI Architect',
        company: template === 'student' ? 'Dept. of Computer Science' : 'Veridian Financial',
        period: '2021 — 2024',
        location: 'Zurich / Remote',
        description:
          'Engineered accessible React component primitives and standardized typography, spacing, and contrast rules across 6 product teams.',
      },
    ],
    education: [
      {
        id: uid('ed'),
        degree: 'M.Sc. Computer Science & Interaction Design',
        institution: 'ETH Zürich / Imperial College',
        period: '2017 — 2021',
        details:
          'First Class Honours · Thesis on deterministic layout rendering and bilingual web typography.',
      },
    ],
    contact: {
      email: 'hello@skillspace.studio',
      phone: '+44 20 7946 0821',
      website: 'https://skillspace.studio',
      github: 'https://github.com/skillspace',
      linkedin: 'https://linkedin.com/in/skillspace',
      dribbble: 'https://dribbble.com/skillspace',
      twitter: 'https://x.com/skillspace',
      ctaLabel: 'Start a Conversation',
    },
    customization: {
      accentColor: meta.defaultAccent,
      secondaryColor: meta.defaultSecondary,
      themeMode: meta.defaultThemeMode,
      fontPreset: meta.defaultFontPreset,
      density: 'balanced',
      heroAlignment: meta.defaultHeroAlignment,
      projectColumns: template === 'minimal' ? 1 : 2,
      showAvatar: true,
      sectionOrder: [...DEFAULT_SECTION_ORDER],
      visibleSections: {
        about: true,
        skills: true,
        projects: true,
        experience: true,
        education: true,
        contact: true,
      },
    },
  };
}

export function getSeedPortfolios(): PortfolioRecord[] {
  const dev = createPortfolioFromTemplate('developer', 'en', 'Elena Vance — Developer Portfolio');
  dev.id = 'seed_elena_dev';
  const designerAr = createPortfolioFromTemplate(
    'designer',
    'ar',
    'سارة المنصور — معرض التصميم الإبداعي'
  );
  designerAr.id = 'seed_sara_ar';
  return [dev, designerAr];
}
