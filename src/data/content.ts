/**
 * All text shared between pages. Edit it here and it changes everywhere.
 */

export const company = {
  name: 'AICRAFTALCHEMY',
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

/** In the same order as the slabs of the stack, top to bottom. */
export const services: Service[] = [
  {
    slug: 'machine-learning',
    title: 'AI and machine learning',
    description:
      'Models trained on your own data to forecast, classify, recommend and decide. We pick the simplest one that does the job well, because simple models are easier to trust and cheaper to run.',
    features: ['Deep learning models', 'Natural language processing', 'Computer vision', 'Predictive analytics'],
  },
  {
    slug: 'conversational-ai',
    title: 'Conversational AI',
    description:
      'Chat and voice assistants that know your business, remember what was said a minute ago, and answer in the language the customer used.',
    features: ['Custom LLM integration', 'Multi-language support', 'Context awareness', 'Sentiment analysis'],
  },
  {
    slug: 'ai-infrastructure',
    title: 'AI infrastructure',
    description:
      'The servers, pipelines and monitoring that keep a model fast on a busy day and affordable on a quiet one.',
    features: ['Model deployment', 'Performance optimisation', 'Scaling solutions', 'Resource management'],
  },
  {
    slug: 'ai-integration',
    title: 'AI integration',
    description:
      'AI wired into the software your team already uses, so nobody has to learn a new screen to benefit from it.',
    features: ['API development', 'System integration', 'Custom solutions', 'Workflow automation'],
  },
  {
    slug: 'custom-development',
    title: 'Custom development',
    description:
      'A model on its own is not a product. We also build the web apps, mobile apps and business systems around it.',
    features: ['Web applications', 'Mobile apps', 'Enterprise software', 'Cloud solutions'],
  },
  {
    slug: 'ai-security',
    title: 'AI security',
    description:
      'Protection for your models and for the private data that passes through them, planned before the first line of code.',
    features: ['Model security', 'Data protection', 'Ethical AI practices', 'Compliance'],
  },
];

/* ------------------------------- Technology ------------------------------- */

export type Element = { symbol: string; name: string; use: string; service: string };
export type ElementGroup = { title: string; tone: 'ultramarine' | 'malachite' | 'madder' | 'orpiment'; items: Element[] };

export const elementGroups: ElementGroup[] = [
  {
    title: 'AI and machine learning',
    tone: 'ultramarine',
    items: [
      { symbol: 'Dl', name: 'Deep learning', use: 'For patterns too tangled to write rules for.', service: 'machine-learning' },
      { symbol: 'Np', name: 'Natural language processing', use: 'Reading, sorting and answering written language.', service: 'conversational-ai' },
      { symbol: 'Cv', name: 'Computer vision', use: 'Making sense of photos, scans and live video.', service: 'machine-learning' },
      { symbol: 'Ga', name: 'Generative AI', use: 'Writing, drawing and summarising on request.', service: 'conversational-ai' },
      { symbol: 'Nn', name: 'Neural networks', use: 'The structure underneath nearly everything here.', service: 'machine-learning' },
      { symbol: 'Rl', name: 'Reinforcement learning', use: 'Learning by trial, error and reward.', service: 'machine-learning' },
    ],
  },
  {
    title: 'Core technologies',
    tone: 'malachite',
    items: [
      { symbol: 'Tf', name: 'TensorFlow', use: 'Training models, and running them on phones.', service: 'machine-learning' },
      { symbol: 'Pt', name: 'PyTorch', use: 'Our bench for research and custom models.', service: 'machine-learning' },
      { symbol: 'Oa', name: 'OpenAI', use: 'Large language models through an API.', service: 'conversational-ai' },
      { symbol: 'Hf', name: 'Hugging Face', use: 'Open models to start from and fine-tune.', service: 'machine-learning' },
      { symbol: 'Sk', name: 'scikit-learn', use: 'Classic methods that are often all you need.', service: 'machine-learning' },
      { symbol: 'Cu', name: 'CUDA', use: 'Putting graphics cards to work on the maths.', service: 'ai-infrastructure' },
    ],
  },
  {
    title: 'AI applications',
    tone: 'madder',
    items: [
      { symbol: 'Lm', name: 'Large language models', use: 'Assistants that read, reason and reply.', service: 'conversational-ai' },
      { symbol: 'Ig', name: 'Image generation', use: 'Pictures made to a description.', service: 'custom-development' },
      { symbol: 'Sr', name: 'Speech recognition', use: 'Turning what people say into text.', service: 'conversational-ai' },
      { symbol: 'Sa', name: 'Sentiment analysis', use: 'Telling a happy customer from an angry one.', service: 'conversational-ai' },
      { symbol: 'Od', name: 'Object detection', use: 'Finding and counting things in an image.', service: 'machine-learning' },
      { symbol: 'Ad', name: 'Anomaly detection', use: 'Noticing the one reading that looks wrong.', service: 'machine-learning' },
    ],
  },
  {
    title: 'Infrastructure',
    tone: 'orpiment',
    items: [
      { symbol: 'Gp', name: 'GPU computing', use: 'Hours of training instead of weeks.', service: 'ai-infrastructure' },
      { symbol: 'Dt', name: 'Distributed training', use: 'One model, taught on many machines at once.', service: 'ai-infrastructure' },
      { symbol: 'Md', name: 'Model deployment', use: 'Getting a model out of the lab and into use.', service: 'ai-infrastructure' },
      { symbol: 'Mo', name: 'MLOps', use: 'Watching live models and retraining them in time.', service: 'ai-infrastructure' },
      { symbol: 'Vd', name: 'Vector databases', use: 'Finding text by meaning instead of keywords.', service: 'ai-infrastructure' },
      { symbol: 'Op', name: 'Model optimisation', use: 'Smaller, faster models that cost less to run.', service: 'ai-infrastructure' },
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
