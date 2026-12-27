import { useEffect, useState } from 'react';
import { useInView } from '../lib/useInView';

const words = [
  { text: 'నమస్తే', lang: 'te' },
  { text: 'Hello', lang: 'en' },
  { text: 'नमस्ते', lang: 'hi' },
  { text: 'வணக்கம்', lang: 'ta' },
  { text: 'السلام علیکم', lang: 'ur' },
  { text: 'ನಮಸ್ಕಾರ', lang: 'kn' },
];

/** The same greeting in six languages, one speaking at a time. */
const Greetings = () => {
  const [at, setAt] = useState(0);
  const [visible, setVisible] = useState(false);
  const box = useInView<HTMLParagraphElement>(setVisible);

  useEffect(() => {
    if (!visible || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setAt((now) => (now + 1) % words.length), 1500);
    return () => window.clearInterval(timer);
  }, [visible]);

  return (
    <p ref={box} className="greetings">
      {words.map((word, i) => (
        <span key={word.lang} lang={word.lang} className={i === at ? 'is-on' : ''}>
          {word.text}{' '}
        </span>
      ))}
    </p>
  );
};

export default Greetings;
