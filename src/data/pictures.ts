export type Picture = {
  alt: string;
  /** For half a screen or less. */
  small: string;
  /** Set when the photograph is sharp enough to fill the screen. */
  full?: { file: string; credit: string };
  focus?: string;
};

/** One photograph for each service, by slug. */
export const pictures: Record<string, Picture> = {
  'ai-agents': { small: 'papers', alt: 'Two people working through a plan on paper beside their laptops' },
  'generative-ai': { small: 'hall', alt: 'A grand old library, its walls lined with books from floor to ceiling' },
  'conversational-ai': { small: 'notes', alt: 'A page of writing on a laptop beside an open notebook' },
  'computer-vision': { small: 'desk', alt: 'A person at a wooden desk with a laptop, flowers and a glass', focus: '40% 50%' },
  'machine-learning': {
    small: 'delhi-1280',
    full: { file: 'delhi', credit: 'Delhi at night. Photo: NASA/Don Pettit' },
    alt: 'Delhi at night from directly above',
    focus: '50% 50%',
  },
  robotics: {
    small: 'robonaut-1280',
    full: { file: 'robonaut', credit: 'Robonaut 2. Photo: NASA/Keegan Barber' },
    alt: 'The gold visor of a humanoid robot',
    focus: '64% 30%',
  },
  'custom-development': { small: 'atrium', alt: 'Light falling through a tall glass and steel roof' },
  'ai-infrastructure': {
    small: 'sierra-1280',
    full: { file: 'sierra', credit: 'Sierra supercomputer. Photo: US Department of Energy' },
    alt: 'An aisle between rows of supercomputer cabinets',
    focus: '50% 55%',
  },
  'ai-security': {
    small: 'discover-1280',
    full: { file: 'discover', credit: 'Discover supercomputer. Photo: NASA/Bill Hrybyk' },
    alt: 'Supercomputer racks glowing blue',
    focus: '50% 45%',
  },
};
