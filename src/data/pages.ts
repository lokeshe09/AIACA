import { company, services } from './content';
import { servicePages } from './servicePages';

export type Page = {
  path: string;
  title: string;
  description: string;
  /** Short name, for the trail of links search engines show. */
  name: string;
  /** Colour of the first section, so the menu bar is right from the first moment. */
  tone: 'clear' | 'black' | 'light';
  /** Set on a service's own page. */
  service?: string;
};

const titled = (text: string) => `${text} | ${company.name}`;

/** Every page of the website. The sitemap is made from this list. */
export const pages: Page[] = [
  {
    path: '/',
    name: 'Home',
    title: titled('AI Company in Hyderabad, India'),
    description:
      'AICRAFTALCHEMY designs, trains and runs artificial intelligence: AI agents, generative AI, chatbots, computer vision and machine learning, from Hyderabad, India.',
    tone: 'clear',
  },
  {
    path: '/services',
    name: 'Services',
    title: titled('AI Development Services in Hyderabad'),
    description:
      'Nine AI services from one team: agents, generative AI, language and voice, computer vision, machine learning, robotics, software, infrastructure and security.',
    tone: 'black',
  },
  ...services.map(
    (service): Page => ({
      path: `/services/${service.slug}`,
      name: service.title,
      title: titled(servicePages[service.slug].searchTitle),
      description: servicePages[service.slug].searchDescription,
      tone: 'black',
      service: service.slug,
    }),
  ),
  {
    path: '/technology',
    name: 'Technology',
    title: titled('The Periodic Table of AI, Explained'),
    description:
      'The periodic table of AI: 118 methods and tools, each explained in one plain sentence, from AI agents and language models to robotics, MLOps and AI security.',
    tone: 'black',
  },
  {
    path: '/students',
    name: 'Students and research',
    title: titled('AI and ML Project Guidance for Students'),
    description:
      'AI and machine learning help for students: final-year project mentoring, research paper guidance, assignment help and hands-on training, from Hyderabad.',
    tone: 'black',
  },
  {
    path: '/about',
    name: 'About',
    title: 'About AICRAFTALCHEMY | AI Company in Hyderabad',
    description:
      'AICRAFTALCHEMY is an AI company in Hyderabad, India. Where the name comes from, what we’re here to do and where we’re going.',
    tone: 'black',
  },
  {
    path: '/contact',
    name: 'Contact',
    title: 'Contact AICRAFTALCHEMY | AI Company in Hyderabad',
    description:
      'Start an AI project with AICRAFTALCHEMY in Hyderabad. Write to us by email or WhatsApp, or call +91 7661081043. Open Monday to Saturday.',
    tone: 'light',
  },
];

export const notFound: Page = {
  path: '/404',
  name: 'Page not found',
  title: titled('Page not found'),
  description: 'There is no page at this address.',
  tone: 'light',
};

export const pageAt = (path: string): Page =>
  pages.find((page) => page.path === (path.replace(/\/+$/, '') || '/')) ?? notFound;

export const addressOf = (page: Page) => company.site + page.path;
