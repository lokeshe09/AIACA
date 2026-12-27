import type { ShapeId } from '../matter/shapes';

/**
 * All text shared between pages. Edit it here and it changes everywhere.
 */

export const company = {
  name: 'AICRAFTALCHEMY',
  tagline: 'Your vision, our innovation, one solution.',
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

/* -------------------------------- Projects -------------------------------- */

export type Project = {
  slug: string;
  title: string;
  description: string;
  tags: string[];
  features: string[];
  shape: ShapeId;
  color: string;
};

export const projects: Project[] = [
  {
    slug: 'ai-interaction-hub',
    title: 'AI Interaction Hub',
    description: 'One place to hold a natural conversation, generate an image or have a website analysed.',
    tags: ['LLMs', 'Computer vision', 'Web analysis'],
    features: ['Natural language understanding', 'DALL-E integration', 'Website content analysis', 'Real-time responses'],
    shape: 'bubble',
    color: '#2743E3',
  },
  {
    slug: 'deepfake-guardian',
    title: 'DeepFake Guardian',
    description: 'A deep learning system that detects and analyses artificially generated images.',
    tags: ['Deep learning', 'Image analysis', 'Security'],
    features: ['CNN architecture', 'Real-time detection', 'High accuracy rate', 'Multiple model support'],
    shape: 'face',
    color: '#D93A26',
  },
  {
    slug: 'plantcare-ai',
    title: 'PlantCare AI',
    description: 'Detects plant diseases and recommends how to treat them.',
    tags: ['Computer vision', 'Agriculture', 'Machine learning'],
    features: ['Disease classification', 'Treatment suggestions', 'Plant species detection', 'Mobile integration'],
    shape: 'leaf',
    color: '#0B7D55',
  },
  {
    slug: 'tweetsense-ai',
    title: 'TweetSense AI',
    description: 'Tells posts written by people from posts written by bots on Twitter.',
    tags: ['NLP', 'Social media', 'Classification'],
    features: ['Pattern recognition', 'Sentiment analysis', 'Bot behaviour detection', 'Real-time processing'],
    shape: 'network',
    color: '#F6B01E',
  },
  {
    slug: 'docchat-ai',
    title: 'DocChat AI',
    description: 'Ask your documents a question and get an answer drawn from the text itself.',
    tags: ['RAG', 'LLM', 'Document analysis'],
    features: ['PDF processing', 'Contextual responses', 'Multi-document support', 'Semantic search'],
    shape: 'docs',
    color: '#CF2F6E',
  },
];

/* -------------------------------- Services -------------------------------- */

export type Service = { slug: string; title: string; description: string; features: string[] };

/** In the same order as the slabs of the stack, top to bottom. */
export const services: Service[] = [
  {
    slug: 'machine-learning',
    title: 'AI and machine learning',
    description: 'Models that automate and optimise the way you work, trained for your problem.',
    features: ['Deep learning models', 'Natural language processing', 'Computer vision', 'Predictive analytics'],
  },
  {
    slug: 'conversational-ai',
    title: 'Conversational AI',
    description: 'Chatbots and virtual assistants that understand context and answer in your customer’s language.',
    features: ['Custom LLM integration', 'Multi-language support', 'Context awareness', 'Sentiment analysis'],
  },
  {
    slug: 'ai-infrastructure',
    title: 'AI infrastructure',
    description: 'Dependable, scalable foundations for deploying and managing AI models.',
    features: ['Model deployment', 'Performance optimisation', 'Scaling solutions', 'Resource management'],
  },
  {
    slug: 'ai-integration',
    title: 'AI integration',
    description: 'AI connected to the systems and workflows you already have.',
    features: ['API development', 'System integration', 'Custom solutions', 'Workflow automation'],
  },
  {
    slug: 'custom-development',
    title: 'Custom development',
    description: 'Software designed around your business, from web and mobile apps to enterprise systems.',
    features: ['Web applications', 'Mobile apps', 'Enterprise software', 'Cloud solutions'],
  },
  {
    slug: 'ai-security',
    title: 'AI security',
    description: 'Protection for your models, and for the data that passes through them.',
    features: ['Model security', 'Data protection', 'Ethical AI practices', 'Compliance'],
  },
];

/* -------------------------------- Strengths ------------------------------- */

export const strengths = [
  { title: 'Technical excellence', text: 'Robust, scalable solutions built with current technology and good engineering practice.' },
  { title: 'AI integration', text: 'Artificial intelligence used where it makes a solution smarter and more efficient.' },
  { title: 'Creative innovation', text: 'Creativity and technology combined into digital experiences people remember.' },
  { title: 'Fast development', text: 'Smart solutions that reach your users quickly.' },
  { title: 'Secure systems', text: 'Enterprise-grade security protocols from the start.' },
  { title: 'Global reach', text: 'Based in Hyderabad, implementing AI worldwide.' },
];

/* --------------------------------- Skills --------------------------------- */

export type Element = { symbol: string; name: string; projects?: string[]; services?: string[] };
export type ElementGroup = { title: string; tone: 'ultramarine' | 'malachite' | 'madder' | 'orpiment'; items: Element[] };

export const elementGroups: ElementGroup[] = [
  {
    title: 'AI and machine learning',
    tone: 'ultramarine',
    items: [
      { symbol: 'Dl', name: 'Deep learning', projects: ['deepfake-guardian', 'tweetsense-ai'], services: ['machine-learning'] },
      { symbol: 'Np', name: 'Natural language processing', projects: ['ai-interaction-hub', 'tweetsense-ai'], services: ['machine-learning'] },
      { symbol: 'Cv', name: 'Computer vision', projects: ['ai-interaction-hub', 'plantcare-ai'], services: ['machine-learning'] },
      { symbol: 'Ga', name: 'Generative AI', projects: ['ai-interaction-hub'], services: ['conversational-ai'] },
      { symbol: 'Nn', name: 'Neural networks', projects: ['deepfake-guardian'], services: ['machine-learning'] },
      { symbol: 'Rl', name: 'Reinforcement learning', services: ['machine-learning'] },
    ],
  },
  {
    title: 'Core technologies',
    tone: 'malachite',
    items: [
      { symbol: 'Tf', name: 'TensorFlow', services: ['machine-learning'] },
      { symbol: 'Pt', name: 'PyTorch', services: ['machine-learning'] },
      { symbol: 'Oa', name: 'OpenAI', projects: ['ai-interaction-hub'], services: ['conversational-ai'] },
      { symbol: 'Hf', name: 'Hugging Face', services: ['machine-learning'] },
      { symbol: 'Sk', name: 'scikit-learn', services: ['machine-learning'] },
      { symbol: 'Cu', name: 'CUDA', services: ['ai-infrastructure'] },
    ],
  },
  {
    title: 'AI applications',
    tone: 'madder',
    items: [
      { symbol: 'Lm', name: 'Large language models', projects: ['ai-interaction-hub', 'docchat-ai'], services: ['conversational-ai'] },
      { symbol: 'Ig', name: 'Image generation', projects: ['ai-interaction-hub'] },
      { symbol: 'Sr', name: 'Speech recognition', services: ['conversational-ai'] },
      { symbol: 'Sa', name: 'Sentiment analysis', projects: ['tweetsense-ai'], services: ['conversational-ai'] },
      { symbol: 'Od', name: 'Object detection', services: ['machine-learning'] },
      { symbol: 'Ad', name: 'Anomaly detection', services: ['machine-learning'] },
    ],
  },
  {
    title: 'Infrastructure',
    tone: 'orpiment',
    items: [
      { symbol: 'Gp', name: 'GPU computing', services: ['ai-infrastructure'] },
      { symbol: 'Dt', name: 'Distributed training', services: ['ai-infrastructure'] },
      { symbol: 'Md', name: 'Model deployment', services: ['ai-infrastructure'] },
      { symbol: 'Mo', name: 'MLOps', services: ['ai-infrastructure'] },
      { symbol: 'Vd', name: 'Vector databases', services: ['ai-infrastructure'] },
      { symbol: 'Op', name: 'Model optimisation', services: ['ai-infrastructure'] },
    ],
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
