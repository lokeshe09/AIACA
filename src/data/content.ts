/**
 * All text shared between pages. Edit it here and it changes everywhere.
 */

export const company = {
  name: 'AICRAFTALCHEMY',
  /** Other ways people type the name. */
  otherNames: ['AI Craft Alchemy', 'Aicraft Alchemy'],
  /** The website's address. After buying a domain, change it here and everything follows. */
  site: 'https://aiaca.vercel.app',
  /** When the words on the website last changed. Search engines read this. */
  updated: '2026-12-27',
  tagline: ['Your vision,', 'our innovation,', 'one solution.'],
  email: 'aicraftalchemy@gmail.com',
  phone: '+91 7661081043',
  phoneLink: 'tel:+917661081043',
  whatsapp: 'https://wa.me/917661081043',
  city: 'Hyderabad, India',
  map: 'https://www.google.com/maps/search/?api=1&query=Hyderabad%2C+India',
};

export const mission =
  'Our mission is to help businesses thrive in the digital age through innovative technology solutions that combine artificial intelligence with human creativity.';

export const vision =
  'To be the leading innovator in AI-powered digital solutions, setting new standards for technological excellence and creative innovation.';

/* -------------------------------- Services -------------------------------- */

export type Service = { slug: string; title: string; description: string; features: string[] };

export const services: Service[] = [
  {
    slug: 'ai-agents',
    title: 'AI agents',
    description:
      'Agents that take a goal, plan the steps and use your tools to finish the job. One agent for a small task, or a team that checks each other’s work.',
    features: [
      'Single and multi-agent systems',
      'Workflow automation',
      'Voice agents',
      'Research agents',
      'Tool use and MCP',
      'Computer use',
      'Agent memory',
      'Human approval steps',
    ],
  },
  {
    slug: 'generative-ai',
    title: 'Generative AI',
    description:
      'Text, images, video, voice and code made to your brief. We ground it in your own documents, so people can see where an answer came from.',
    features: [
      'Large language models',
      'Knowledge search (RAG)',
      'Fine-tuning',
      'Small, private models',
      'Image and video generation',
      'Code generation',
      'Multimodal models',
      'Synthetic data',
    ],
  },
  {
    slug: 'conversational-ai',
    title: 'Language and voice',
    description:
      'Chat and voice assistants that know your business, remember what was said a minute ago, and answer in the language the customer used.',
    features: [
      'Chatbots and WhatsApp',
      'Voice assistants',
      'Speech recognition',
      'Text to speech',
      'Translation',
      'Indian languages',
      'Sentiment analysis',
      'Search and summaries',
    ],
  },
  {
    slug: 'computer-vision',
    title: 'Computer vision',
    description:
      'Software that reads paperwork, counts stock, checks products and watches over a site, from a photo or a live camera.',
    features: [
      'Document reading (OCR)',
      'Object detection',
      'Quality inspection',
      'Video analytics',
      'Face verification',
      'Medical imaging',
      'Satellite imagery',
      '3D reconstruction',
    ],
  },
  {
    slug: 'machine-learning',
    title: 'Machine learning',
    description:
      'Models trained on your own data to forecast, recommend and decide. We pick the simplest one that does the job well, because simple models are easier to trust and cheaper to run.',
    features: [
      'Forecasting',
      'Recommendations',
      'Fraud detection',
      'Anomaly detection',
      'Pricing and churn',
      'Route and roster planning',
      'Deep learning',
      'Reinforcement learning',
    ],
  },
  {
    slug: 'robotics',
    title: 'Robotics and edge AI',
    description:
      'Robots, cameras, drones and sensors that decide where they stand, even when the connection drops.',
    features: [
      'Robot perception',
      'Grasping and picking',
      'Autonomous navigation',
      'Edge AI and TinyML',
      'Digital twins',
      'Predictive maintenance',
      'Drones',
      'Connected sensors (IoT)',
    ],
  },
  {
    slug: 'custom-development',
    title: 'Software and integration',
    description:
      'A model on its own is not a product. We build the web and mobile apps around it, and wire it into the systems your team already uses.',
    features: [
      'Web applications',
      'Mobile apps',
      'API development',
      'ERP and CRM integration',
      'Dashboards',
      'Process automation (RPA)',
      'AI strategy and pilots',
      'Team training',
    ],
  },
  {
    slug: 'ai-infrastructure',
    title: 'AI infrastructure',
    description:
      'The servers, pipelines and monitoring that keep a model fast on a busy day and affordable on a quiet one, in the cloud or in your own building.',
    features: [
      'Model deployment',
      'MLOps and LLMOps',
      'GPU computing',
      'Distributed training',
      'Vector databases',
      'Data engineering',
      'Faster, smaller models',
      'Private hosting',
    ],
  },
  {
    slug: 'ai-security',
    title: 'AI security and trust',
    description:
      'Protection for your models and for the private data that passes through them, planned before the first line of code.',
    features: [
      'Guardrails',
      'Red teaming',
      'Prompt injection defence',
      'Hallucination checks',
      'Explainable decisions',
      'Bias testing',
      'Deepfake detection',
      'Privacy and compliance',
    ],
  },
];

/* -------------------------------- Students -------------------------------- */

export const studentHelp = [
  {
    title: 'Final-year projects',
    description:
      'From choosing a topic that’s worth doing to a working demo. We mentor you through the data, the model, the code and the report.',
    features: ['Topic selection', 'Data and model design', 'Code reviews', 'Viva practice'],
  },
  {
    title: 'Research papers',
    description:
      'Find the gap, design the experiment and explain the result clearly. We guide you from the first reading list to the reviewers’ comments.',
    features: ['Literature review', 'Experiment design', 'Results and figures', 'Writing and journal feedback'],
  },
  {
    title: 'Assignments',
    description: 'Stuck on a question? We explain the idea behind it, work through similar examples and check your reasoning.',
    features: ['Python and statistics', 'Machine learning', 'Deep learning', 'Debugging'],
  },
  {
    title: 'AI and ML training',
    description: 'Hands-on teaching for one person or a whole class, built around things you make rather than slides you watch.',
    features: ['Beginner to advanced', 'Generative AI and agents', 'Computer vision and language', 'College workshops'],
  },
];

/* --------------------------------- Contact -------------------------------- */

export const socialLinks = [
  { name: 'GitHub', link: 'https://github.com/aicraftalchemy' },
  { name: 'LinkedIn', link: 'https://linkedin.com/company/aicraftalchemy' },
  { name: 'Twitter', link: 'https://twitter.com/aicraftalchemy' },
  { name: 'WhatsApp', link: company.whatsapp },
];

/** Hours in India time, 24-hour clock. Index 0 is Sunday. */
export const openingHours: ([number, number] | null)[] = [
  null,
  [9, 18],
  [9, 18],
  [9, 18],
  [9, 18],
  [9, 18],
  [10, 16],
];

export const officeHours = [
  { day: 'Monday to Friday', time: '9:00 AM to 6:00 PM' },
  { day: 'Saturday', time: '10:00 AM to 4:00 PM' },
  { day: 'Sunday', time: 'Closed' },
];
