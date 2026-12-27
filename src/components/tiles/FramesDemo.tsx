import type { PointerEvent } from 'react';

const bars = [38, 62, 48, 80, 58, 92, 74];

/** A web app and a phone app that lean towards the pointer. */
const FramesDemo = () => {
  const lean = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--rx', String(((event.clientX - box.left) / box.width) * 2 - 1));
    event.currentTarget.style.setProperty('--ry', String(((event.clientY - box.top) / box.height) * 2 - 1));
  };
  const rest = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty('--rx', '0');
    event.currentTarget.style.setProperty('--ry', '0');
  };

  return (
    <div className="frames flex flex-1 items-center justify-center py-6" onPointerMove={lean} onPointerLeave={rest} aria-hidden="true">
      <div className="frames-body relative w-full max-w-[32rem]">
        <div className="rounded-xl bg-white p-3 shadow-[0_30px_60px_-25px_rgb(0_20_60/0.6)]">
          <div className="mb-3 flex gap-1.5">
            <i className="h-2.5 w-2.5 rounded-full bg-cinnabar" />
            <i className="h-2.5 w-2.5 rounded-full bg-orpiment" />
            <i className="h-2.5 w-2.5 rounded-full bg-malachite" />
          </div>
          <div className="grid grid-cols-[5.5rem_1fr] gap-3">
            <div className="space-y-2.5 rounded-md bg-chalk p-3">
              {[70, 90, 60, 80, 50].map((width, i) => (
                <i key={i} className={`block h-2 rounded ${i === 1 ? 'bg-ultramarine' : 'bg-line'}`} style={{ width: `${width}%` }} />
              ))}
            </div>
            <div>
              <i className="mb-2 block h-3 w-2/5 rounded bg-ink" />
              <i className="mb-4 block h-2 w-3/5 rounded bg-line" />
              <div className="flex h-32 items-end gap-2 rounded-md bg-chalk p-3">
                {bars.map((height, i) => (
                  <i key={i} className={`block flex-1 rounded-sm ${i === 5 ? 'bg-madder' : 'bg-ultramarine'}`} style={{ height: `${height}%` }} />
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="absolute -bottom-8 -right-2 w-[7.5rem] rounded-[1.25rem] bg-ink p-1.5 shadow-[0_24px_40px_-16px_rgb(0_20_60/0.7)] [transform:translateZ(70px)] wide:-right-8">
          <div className="space-y-2 rounded-[1rem] bg-white p-2.5">
            <i className="mx-auto block h-1.5 w-8 rounded bg-ink" />
            <i className="block h-14 rounded-md bg-malachite" />
            <i className="block h-2 w-4/5 rounded bg-ink" />
            <i className="block h-2 w-3/5 rounded bg-line" />
            <i className="block h-6 rounded-md bg-orpiment" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default FramesDemo;
