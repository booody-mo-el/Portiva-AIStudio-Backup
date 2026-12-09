export type TemplateId =
  | 'developer'
  | 'designer'
  | 'student'
  | 'freelancer'
  | 'minimal';

export type PortfolioLanguage = 'en' | 'ar';
export type ThemeMode = 'light' | 'dark';
export type FontPreset = 'manrope' | 'editorial' | 'mono-tech' | 'arabic-modern';
export type LayoutDensity = 'compact' | 'balanced' | 'spacious';
export type HeroAlignment = 'split' | 'centered' | 'minimal';

export type PortfolioSectionKey =
  | 'about'
  | 'skills'
  | 'projects'
  | 'experience'
  | 'education'
  | 'contact';

export interface PersonalInfo {
  fullName: string;
  role: string;
  tagline: string;
  bio: string;
  location: string;
  availability: string;
  avatarUrl: string;
  resumeUrl: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  level: number;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  year: string;
  summary: string;
  impact: string;
  imageUrl: string;
  liveUrl: string;
  repoUrl: string;
  tags: string[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  location: string;
  description: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  details: string;
}

export interface ContactInfo {
  email: string;
  phone: string;
  website: string;
  github: string;
  linkedin: string;
  dribbble: string;
  twitter: string;
  ctaLabel: string;
}

export interface PortfolioCustomization {
  accentColor: string;
  secondaryColor: string;
  themeMode: ThemeMode;
  fontPreset: FontPreset;
  density: LayoutDensity;
  heroAlignment: HeroAlignment;
  projectColumns: 1 | 2 | 3;
  showAvatar: boolean;
  sectionOrder: PortfolioSectionKey[];
  visibleSections: Record<PortfolioSectionKey, boolean>;
}

export interface PortfolioRecord {
  id: string;
  title: string;
  template: TemplateId;
  language: PortfolioLanguage;
  createdAt: string;
  updatedAt: string;
  personal: PersonalInfo;
  skills: SkillItem[];
  projects: ProjectItem[];
  experience: ExperienceItem[];
  education: EducationItem[];
  contact: ContactInfo;
  customization: PortfolioCustomization;
}

export interface TemplateMetadata {
  id: TemplateId;
  name: string;
  nameAr: string;
  audience: string;
  audienceAr: string;
  description: string;
  descriptionAr: string;
  defaultAccent: string;
  defaultSecondary: string;
  defaultThemeMode: ThemeMode;
  defaultFontPreset: FontPreset;
  defaultHeroAlignment: HeroAlignment;
}
