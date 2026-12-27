import { useState } from 'react';

const chats = [
  {
    code: 'te',
    name: 'తెలుగు',
    label: 'Telugu',
    question: 'మీరు ఎక్కడ ఉన్నారు? శనివారం తెరిచి ఉంటారా?',
    answer: 'మేము హైదరాబాద్‌లో ఉన్నాము. అవును, శనివారం ఉదయం 10 నుండి సాయంత్రం 4 వరకు తెరిచి ఉంటాము.',
  },
  {
    code: 'hi',
    name: 'हिन्दी',
    label: 'Hindi',
    question: 'आप कहाँ हैं? क्या शनिवार को खुले रहते हैं?',
    answer: 'हम हैदराबाद में हैं। हाँ, शनिवार को सुबह 10 बजे से शाम 4 बजे तक खुले रहते हैं।',
  },
  {
    code: 'en',
    name: 'English',
    label: 'English',
    question: 'Where are you based? Are you open on Saturdays?',
    answer: 'We’re in Hyderabad. Yes, on Saturdays we’re open from 10 AM to 4 PM.',
  },
];

const ChatDemo = () => {
  const [active, setActive] = useState(0);
  const chat = chats[active];

  return (
    <div className="mt-6 flex flex-1 flex-col justify-between gap-6">
      <div key={chat.code} lang={chat.code} className="flex flex-1 flex-col justify-center gap-3 text-[1.05rem] leading-relaxed">
        <p className="bubble-in max-w-[85%] self-end rounded-2xl rounded-br-sm bg-ink px-5 py-3.5 text-white">
          {chat.question}
        </p>
        <p
          className="bubble-in max-w-[90%] self-start rounded-2xl rounded-bl-sm bg-white px-5 py-3.5 text-ink"
          style={{ animationDelay: '0.35s' }}
        >
          {chat.answer}
        </p>
      </div>
      <div role="group" aria-label="Language of the example" className="flex flex-wrap gap-2">
        {chats.map((option, index) => (
          <button
            key={option.code}
            type="button"
            lang={option.code}
            aria-pressed={index === active}
            aria-label={option.label}
            onClick={() => setActive(index)}
            className={`min-h-[2.65rem] rounded-lg px-4 font-semibold transition-colors ${
              index === active ? 'bg-ink text-white' : 'bg-ink/10 text-ink hover:bg-ink/20'
            }`}
          >
            {option.name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default ChatDemo;
