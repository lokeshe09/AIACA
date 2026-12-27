import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { services } from '../data/content';
import LearningDemo from './tiles/LearningDemo';
import ChatDemo from './tiles/ChatDemo';
import PrivacyDemo from './tiles/PrivacyDemo';
import FramesDemo from './tiles/FramesDemo';

const bySlug = Object.fromEntries(services.map((service) => [service.slug, service]));

const Tile = ({
  slug,
  text,
  className,
  muted = 'text-white/85',
  children,
}: {
  slug: string;
  text?: string;
  className: string;
  muted?: string;
  children: ReactNode;
}) => (
  <article className={`tile ${className}`}>
    <h3 className="title">
      <Link to={`/services#${slug}`} className="link">
        {bySlug[slug].title}
      </Link>
    </h3>
    <p className={`mt-2.5 max-w-[34rem] ${muted}`}>{text ?? bySlug[slug].description}</p>
    {children}
  </article>
);

const slabColors = ['bg-cinnabar', 'bg-orpiment', 'bg-malachite', 'bg-ultramarine'];
const systems = [
  { x: 62, y: 44, name: 'Your app' },
  { x: 258, y: 44, name: 'Database' },
  { x: 62, y: 196, name: 'Documents' },
  { x: 258, y: 196, name: 'Messages' },
];

/** What we do, shown working rather than described. */
const ServiceTiles = () => (
  <div className="grid gap-4 wide:grid-cols-12 wide:gap-5">
    <Tile
      slug="machine-learning"
      text="This is a real neural network, training in your browser right now. It’s learning to tell the blue points from the yellow ones."
      className="on-dark bg-prussian text-white wide:col-span-7 wide:min-h-[36rem]"
    >
      <LearningDemo />
    </Tile>

    <Tile slug="conversational-ai" className="bg-orpiment wide:col-span-5" muted="text-ink/85">
      <ChatDemo />
    </Tile>

    <Tile slug="ai-infrastructure" className="bg-chalk wide:col-span-4 wide:min-h-[30rem]" muted="text-slate">
      <div className="relative mt-4 min-h-[16rem] flex-1" aria-hidden="true">
        <div className="slabs">
          {slabColors.map((color, i) => (
            <div key={color} className={`slab ${color}`} style={{ '--i': i } as CSSProperties} />
          ))}
        </div>
      </div>
    </Tile>

    <Tile slug="ai-integration" className="bg-malachite text-white wide:col-span-4">
      <svg viewBox="0 0 320 240" className="mt-4 w-full flex-1" aria-hidden="true">
        {systems.map((s) => (
          <path key={s.name} d={`M${s.x} ${s.y} Q ${s.x} 120 160 120`} className="wire" fill="none" stroke="#fff" strokeWidth="2.5" />
        ))}
        <circle cx="160" cy="120" r="31" fill="#F6B01E" />
        <circle cx="160" cy="120" r="15" fill="none" stroke="#06293F" strokeWidth="5" />
        <circle cx="160" cy="120" r="4.5" fill="#06293F" />
        {systems.map((s) => (
          <g key={s.name}>
            <rect x={s.x - 54} y={s.y - 20} width="108" height="40" rx="9" fill="#fff" />
            <text x={s.x} y={s.y + 5.5} textAnchor="middle" fontSize="15.5" fontWeight="600" fill="#06293F">
              {s.name}
            </text>
          </g>
        ))}
      </svg>
    </Tile>

    <Tile slug="ai-security" className="on-dark bg-cinnabar text-white wide:col-span-4" muted="text-white">
      <PrivacyDemo />
    </Tile>

    <article className="tile on-dark grid gap-4 bg-ultramarine text-white wide:col-span-12 wide:min-h-[28rem] wide:grid-cols-[1fr_1.4fr] wide:gap-10">
      <div className="wide:self-center">
        <h3 className="display-m">
          <Link to="/services#custom-development" className="link">
            {bySlug['custom-development'].title}
          </Link>
        </h3>
        <p className="lead mt-4 max-w-[26rem] text-white/90">{bySlug['custom-development'].description}</p>
      </div>
      <FramesDemo />
    </article>
  </div>
);

export default ServiceTiles;
