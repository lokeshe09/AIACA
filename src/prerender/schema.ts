import { company, openingHours, services, socialLinks } from '../data/content';
import { pictures } from '../data/pictures';
import { addressOf, pages, type Page } from '../data/pages';
import { servicePages, studentQuestions, type Question } from '../data/servicePages';

/**
 * Facts about the company and each page, in the vocabulary search engines
 * read (schema.org). Only things that are true and visible on the website.
 */

const COMPANY = `${company.site}/#company`;
const WEBSITE = `${company.site}/#website`;
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const areaServed = [
  { '@type': 'City', name: 'Hyderabad' },
  { '@type': 'Country', name: 'India' },
];

const clock = (hour: number) => `${String(hour).padStart(2, '0')}:00`;
const photo = (slug: string) => `${company.site}/photos/${pictures[slug].small}.webp`;

const organisation = {
  '@type': 'ProfessionalService',
  '@id': COMPANY,
  name: company.name,
  alternateName: company.otherNames,
  url: `${company.site}/`,
  slogan: company.tagline.join(' '),
  description: pages[0].description,
  image: `${company.site}/share.jpg`,
  email: company.email,
  telephone: company.phoneLink.replace('tel:', ''),
  address: { '@type': 'PostalAddress', addressLocality: 'Hyderabad', addressRegion: 'Telangana', addressCountry: 'IN' },
  areaServed,
  openingHoursSpecification: openingHours.flatMap((hours, day) =>
    hours
      ? [{ '@type': 'OpeningHoursSpecification', dayOfWeek: `https://schema.org/${DAYS[day]}`, opens: clock(hours[0]), closes: clock(hours[1]) }]
      : [],
  ),
  knowsAbout: services.map((service) => service.title),
  sameAs: socialLinks.filter((social) => social.name !== 'WhatsApp').map((social) => social.link),
};

const website = {
  '@type': 'WebSite',
  '@id': WEBSITE,
  name: company.name,
  alternateName: company.otherNames,
  url: `${company.site}/`,
  inLanguage: 'en-IN',
  publisher: { '@id': COMPANY },
};

const faq = (page: Page, questions: Question[]) => ({
  '@type': 'FAQPage',
  '@id': `${addressOf(page)}#questions`,
  mainEntity: questions.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: { '@type': 'Answer', text: item.answer },
  })),
});

const TYPES: Record<string, string> = { '/services': 'CollectionPage', '/about': 'AboutPage', '/contact': 'ContactPage' };

export const schemaFor = (page: Page) => {
  const address = addressOf(page);
  const service = services.find((item) => item.slug === page.service);
  const trail = [pages[0], ...(service ? [pages[1]] : []), page];
  const graph: object[] = [
    organisation,
    website,
    {
      '@type': TYPES[page.path] ?? 'WebPage',
      '@id': `${address}#page`,
      url: address,
      name: page.title,
      description: page.description,
      inLanguage: 'en-IN',
      isPartOf: { '@id': WEBSITE },
      about: { '@id': service || page.path === '/students' ? `${address}#service` : COMPANY },
      ...(page.path !== '/' && { breadcrumb: { '@id': `${address}#trail` } }),
    },
  ];
  if (page.path !== '/') {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${address}#trail`,
      itemListElement: trail.map((step, i) => ({ '@type': 'ListItem', position: i + 1, name: step.name, item: addressOf(step) })),
    });
  }
  if (page.path === '/services') {
    graph.push({
      '@type': 'ItemList',
      itemListElement: services.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: item.title,
        url: `${company.site}/services/${item.slug}`,
      })),
    });
  }
  if (service) {
    graph.push(
      {
        '@type': 'Service',
        '@id': `${address}#service`,
        name: service.title,
        serviceType: servicePages[service.slug].searchTitle,
        description: service.description,
        url: address,
        image: photo(service.slug),
        provider: { '@id': COMPANY },
        areaServed,
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: service.title,
          itemListElement: service.features.map((feature) => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name: feature },
          })),
        },
      },
      faq(page, servicePages[service.slug].questions),
    );
  }
  if (page.path === '/students') {
    graph.push(
      {
        '@type': 'Service',
        '@id': `${address}#service`,
        name: 'AI and machine learning help for students',
        serviceType: 'Project mentoring and training',
        description: page.description,
        url: address,
        provider: { '@id': COMPANY },
        audience: { '@type': 'EducationalAudience', educationalRole: 'student' },
        areaServed,
      },
      faq(page, studentQuestions),
    );
  }
  return { '@context': 'https://schema.org', '@graph': graph };
};
