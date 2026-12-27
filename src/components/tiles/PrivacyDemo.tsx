import { useState, type CSSProperties } from 'react';

const Private = ({ order, children }: { order: number; children: string }) => (
  <span className="redact" style={{ '--i': order } as CSSProperties}>
    {children}
  </span>
);

const PrivacyDemo = () => {
  const [hidden, setHidden] = useState(true);

  return (
    <div className="mt-6 flex flex-1 flex-col justify-between gap-6">
      <div className={`rounded-lg bg-white p-5 text-ink ${hidden ? 'is-redacted' : ''}`}>
        <p className="mb-2 text-sm text-slate">{hidden ? 'What the model sees' : 'What the customer wrote'}</p>
        <p className="text-[1.05rem] leading-[1.75]">
          Hi, this is <Private order={0}>Sample Name</Private>. My number is <Private order={1}>90000 00000</Private> and my
          order <Private order={2}>#A-1024</Private> hasn’t arrived.
        </p>
      </div>
      <button
        type="button"
        onClick={() => setHidden(!hidden)}
        className="btn btn-glass !min-h-[2.65rem] self-start !px-4 text-[0.95rem]"
      >
        {hidden ? 'Show the original' : 'Hide private details'}
      </button>
    </div>
  );
};

export default PrivacyDemo;
