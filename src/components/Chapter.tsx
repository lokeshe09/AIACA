import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { services } from '../data/content';
import MatterStop, { type Tone } from '../matter/MatterStop';
import type { ShapeId } from '../matter/shapes';
import type { Place } from '../matter/stage';

type ChapterData = {
  tone: Tone;
  shape: ShapeId;
  title: string;
  text: string;
  /** 'left' and 'right' say where the words go; 'base' puts them underneath. */
  layout: 'left' | 'right' | 'base';
  wide: Place;
  narrow: Place;
};

const MIDDLE: Place = { x: 0, y: 0.17, size: 0.44 };

/** One world per field, keyed by the service it belongs to. */
const chapters = {
  'ai-agents': {
    tone: 'dark',
    shape: 'network',
    title: 'Agents that finish the job',
    text: 'Give an agent a goal. It plans the steps, uses your tools, checks its own work and asks a person before anything that matters.',
    layout: 'left',
    wide: { x: 0.23, y: -0.03, size: 0.45 },
    narrow: MIDDLE,
  },
  'generative-ai': {
    tone: 'madder',
    shape: 'flower',
    title: 'Things that didn’t exist this morning',
    text: 'Words, pictures, video, voice and code, made to your brief and grounded in your own documents, so it sounds like you and can show its sources.',
    layout: 'right',
    wide: { x: -0.24, y: -0.045, size: 0.49 },
    narrow: MIDDLE,
  },
  'conversational-ai': {
    tone: 'gold',
    shape: 'helloTe',
    title: 'Assistants that speak your customer’s language',
    text: 'They hear, understand and answer in Telugu, Hindi, English, Arabic, or whatever your customers speak.',
    layout: 'base',
    wide: { x: 0, y: 0.155, size: 0.42 },
    narrow: { ...MIDDLE, size: 0.33 },
  },
  'computer-vision': {
    tone: 'black',
    shape: 'face',
    title: 'Software that can see',
    text: 'It reads paperwork, counts stock, inspects products and spots the one that’s different, from a photo or a live camera.',
    layout: 'left',
    wide: { x: 0.24, y: -0.055, size: 0.45 },
    narrow: MIDDLE,
  },
  'machine-learning': {
    tone: 'light',
    shape: 'terrain',
    title: 'Models that learn your business',
    text: 'Forecast demand, catch what looks wrong and automate the decisions you make a hundred times a day, with models trained on your own data.',
    layout: 'left',
    wide: { x: 0.345, y: -0.05, size: 0.38 },
    narrow: { x: 0.04, y: 0.17, size: 0.31 },
  },
  robotics: {
    tone: 'red',
    shape: 'arm',
    title: 'Intelligence with hands',
    text: 'Robots, cameras, drones and sensors that make up their own minds on the spot, even when the connection drops.',
    layout: 'right',
    wide: { x: -0.25, y: -0.035, size: 0.43 },
    narrow: MIDDLE,
  },
  'ai-infrastructure': {
    tone: 'green',
    shape: 'chip',
    title: 'Infrastructure that keeps its cool',
    text: 'Training, deployment and monitoring on the right hardware, so your models stay quick when everyone arrives at once.',
    layout: 'left',
    wide: { x: 0.24, y: 0, size: 0.34 },
    narrow: { ...MIDDLE, size: 0.35 },
  },
  'ai-security': {
    tone: 'blue',
    shape: 'fingerprint',
    title: 'Security from the first line',
    text: 'Private data stays private. We protect the model, the people whose data trained it, and everything that passes through.',
    layout: 'right',
    wide: { x: -0.24, y: -0.03, size: 0.44 },
    narrow: MIDDLE,
  },
} satisfies Record<string, ChapterData>;

/** "Hello" in four languages. The shape changes to the next one every few seconds. */
const greetings: ShapeId[] = ['helloTe', 'helloHi', 'helloEn', 'helloAr'];

const useGreeting = (on: boolean) => {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!on || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % greetings.length), 3600);
    return () => window.clearInterval(timer);
  }, [on]);
  return greetings[index];
};

/** A field of AI as a world of its own: one colour, one shape, and what we do in it. */
const Chapter = ({ service: slug }: { service: keyof typeof chapters }) => {
  const chapter: ChapterData = chapters[slug];
  const speaks = chapter.shape === 'helloTe';
  const greeting = useGreeting(speaks);
  const features = services.find((service) => service.slug === slug)?.features ?? [];

  return (
    <MatterStop
      as="article"
      shape={speaks ? greeting : chapter.shape}
      also={speaks ? greetings : undefined}
      group="home"
      tone={chapter.tone}
      wide={chapter.wide}
      narrow={chapter.narrow}
      className={`panel panel-${chapter.layout}`}
    >
      <div className="panel-inner">
        <div data-words={chapter.layout === 'base' ? 'below' : ''} className="wrap panel-text">
          <h3 className="display-l">{chapter.title}</h3>
          <div className="panel-body">
            <p className="lead soft">{chapter.text}</p>
            <ul className="features">
              {features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <p className="panel-link">
              <Link to={`/services#${slug}`} className="link font-semibold">
                How we do it
                <span className="sr-only">: {chapter.title}</span>
              </Link>
            </p>
          </div>
        </div>
      </div>
    </MatterStop>
  );
};

export default Chapter;
