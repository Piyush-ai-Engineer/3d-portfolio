export interface PersonalInfo {
  name: string;
  firstName: string;
  lastName: string;
  headline: string;
  role: string;
  location: string;
  email: string;
  phone: string;
  focus: string;
  currently: string;
  bioShort: string;
  bioParagraph1: string;
  bioParagraph2: string;
}

export interface ExpertiseItem {
  id: string;
  number: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  tags: string[];
}

export interface SkillCategory {
  category: string;
  skills: string[];
}

export interface ProjectImage {
  url: string;
  alt: string;
  caption?: string;
}

export interface Project {
  id: string;
  slug: string;
  number: string;
  title: string;
  category: string;
  year: string;
  role: string;
  client?: string;
  description: string;
  overview: string;
  challenge?: string;
  process?: string;
  solution?: string;
  technologies: string[];
  liveUrl?: string;
  githubUrl?: string;
  images: {
    hero: string;
    gallery: string[];
  };
  featured: boolean;
  accentColor?: string;
}

export interface SocialLinks {
  linkedin: string;
  github?: string;
  email: string;
  phone: string;
  instagram?: string;
  twitter?: string;
  portfolio?: string;
}

export interface PortfolioData {
  personal: PersonalInfo;
  expertise: ExpertiseItem[];
  skills: SkillCategory[];
  allTechStack: string[];
  projects: Project[];
  marqueeItems: {
    id: string;
    title: string;
    category: string;
    image: string;
    tag: string;
  }[];
  socialLinks: SocialLinks;
}
