import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import MatterStop from '../matter/MatterStop';
import type { ShapeId } from '../matter/shapes';
import type { Place } from '../matter/stage';

type Chapter = {
  service: string;
  shape: ShapeId;
  title: string;
  text: string;
  /** What the picture shows, for anyone who wonders. */
  caption: string;
  layout: 'left' | 'right' | 'base';
  wide: Place;
  narrow?: Place;
};

const UPPER: Place = { x: 0, y: 0.17, size: 0.42 };

const chapters: Chapter[] = [
  {
    service: 'machine-learning',
    shape: 'terrain',
    title: 'Models that learn your business',
    text: 'Forecast demand, catch what looks wrong and automate the decisions you make a hundred times a day, with models trained on your own data.',
    caption: 'This landscape is a model’s error. Training is the walk downhill.',
    layout: 'left',
    wide: { x: 0.235, y: -0.05, size: 0.43 },
    narrow: { x: 0.04, y: 0.17, size: 0.31 },
  },
  {
    service: 'conversational-ai',
    shape: 'helloTe',
    title: 'Assistants that speak your customer’s language',
    text: 'Chat and voice assistants that follow the conversation and answer in Telugu, Hindi, English, or whatever your customers speak.',
    caption: 'Hello, four ways.',
    layout: 'base',
    wide: { x: 0, y: 0.115, size: 0.49 },
    narrow: { x: 0, y: 0.17, size: 0.32 },
  },
  {
    service: 'machine-learning',
    shape: 'face',
    title: 'Software that can see',
    text: 'Read documents, count stock, inspect products and spot the one that’s different, from a photo or a live camera.',
    caption: 'How a face reaches a camera: as loose points, until something connects them.',
    layout: 'left',
    wide: { x: 0.25, y: -0.055, size: 0.44 },
  },
  {
    service: 'ai-integration',
    shape: 'network',
    title: 'Agents that finish the job',
    text: 'AI connected to your systems, so it can look things up, fill things in, and hand over to a person when it should.',
    caption: 'One agent, and everything it can reach.',
    layout: 'right',
    wide: { x: -0.225, y: 0, size: 0.43 },
  },
  {
    service: 'ai-infrastructure',
    shape: 'chip',
    title: 'Infrastructure that keeps its cool',
    text: 'Training, deployment and monitoring on the right hardware, so your models stay quick when everyone arrives at once.',
    caption: 'Where all the arithmetic happens.',
    layout: 'base',
    wide: { x: 0, y: 0.13, size: 0.4 },
    narrow: { x: 0, y: 0.18, size: 0.32 },
  },
  {
    service: 'ai-security',
    shape: 'fingerprint',
    title: 'Security from the first line',
    text: 'Private data stays private. We protect the model, the people whose data trained it, and everything that passes through.',
    caption: 'No two are alike. Yours shouldn’t be in anyone else’s hands.',
    layout: 'left',
    wide: { x: 0.24, y: -0.04, size: 0.46 },
    narrow: { x: 0, y: 0.18, size: 0.38 },
  },
];

const greetings: ShapeId[] = ['helloTe', 'helloHi', 'helloEn', 'helloAr'];

/** Changes the greeting every few seconds, unless the visitor prefers stillness. */
const useGreeting = () => {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const timer = window.setInterval(() => {
      if (!motion.matches && !document.hidden) setIndex((now) => (now + 1) % greetings.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, []);
  return greetings[index];
};

/** What we can build: one full screen for each ability. */
const Chapters = () => {
  const greeting = useGreeting();

  return (
    <section id="what-we-build" aria-labelledby="what-we-build-heading">
      <h2 id="what-we-build-heading" className="sr-only">
        What we build
      </h2>
      {chapters.map((chapter) => {
        const speaks = chapter.shape === 'helloTe';
        return (
          <MatterStop
            key={chapter.shape}
            as="article"
            shape={speaks ? greeting : chapter.shape}
            also={speaks ? greetings : undefined}
            group="home"
            tone="light"
            wide={chapter.wide}
            narrow={chapter.narrow ?? UPPER}
            className={`panel panel-${chapter.layout}`}
          >
            <div className="panel-inner">
              <div className="wrap panel-text">
                <h3 className="display-l">{chapter.title}</h3>
                <div className="panel-body">
                  <p className="lead soft">{chapter.text}</p>
                  <p className="mt-4 wide:mt-6">
                    <Link to={`/services#${chapter.service}`} className="link font-semibold">
                      How we do it
                      <span className="sr-only">: {chapter.title}</span>
                    </Link>
                  </p>
                </div>
              </div>
              <p className="caption">{chapter.caption}</p>
            </div>
          </MatterStop>
        );
      })}
    </section>
  );
};

export default Chapters;
