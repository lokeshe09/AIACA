import type { CSSProperties } from 'react';

/** A headline whose words arrive one after another. */
const Rise = ({ children }: { children: string }) => (
  <span className="rise">
    {children.split(' ').map((word, i) => (
      <span key={i}>
        <span className="rise-word" style={{ '--i': i } as CSSProperties}>
          {word}
        </span>{' '}
      </span>
    ))}
  </span>
);

export default Rise;
