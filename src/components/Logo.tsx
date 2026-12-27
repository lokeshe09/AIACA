/** The alchemists' sign for gold, a circle with a point, next to the name. */
const Logo = () => (
  <span className="flex items-center gap-2.5">
    <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" aria-hidden="true">
      <circle cx="16" cy="16" r="12.5" fill="none" stroke="#F6B01E" strokeWidth="5" />
      <circle cx="16" cy="16" r="4.6" fill="#F6B01E" />
    </svg>
    <span className="text-[1.05rem] font-bold tracking-[-0.01em] [font-stretch:118%]">AICRAFTALCHEMY</span>
  </span>
);

export default Logo;
