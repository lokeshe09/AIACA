import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { company, officeHours, services, socialLinks } from '../data/content';
import { useOfficeClock } from '../lib/hours';
import Rise from '../components/Rise';

const options = [...services.map(({ slug, title }) => ({ slug, title })), { slug: 'students', title: 'Students and research' }];

const Contact = () => {
  const [params] = useSearchParams();
  const asked = options.find((service) => service.slug === params.get('service'));
  const [name, setName] = useState('');
  const [service, setService] = useState('');
  const [message, setMessage] = useState('');
  const clock = useOfficeClock();
  const form = useRef<HTMLFormElement>(null);

  // The page is written before anybody asks for a service, so the choice is made here.
  useEffect(() => {
    if (asked) setService(asked.title);
  }, [asked]);

  const send = (channel: 'whatsapp' | 'email') => {
    if (!form.current?.reportValidity()) return;
    const text = [
      `Hello, I’m ${name.trim()}.`,
      service && `I’d like to talk about: ${service}`,
      message.trim(),
    ]
      .filter(Boolean)
      .join('\n\n');
    if (channel === 'whatsapp') {
      window.open(`${company.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    } else {
      const subject = `Project enquiry from ${name.trim()}`;
      window.location.href = `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    }
  };

  const details = [
    { label: 'Email', text: company.email, link: `mailto:${company.email}` },
    { label: 'Phone', text: company.phone, link: company.phoneLink },
    { label: 'Office', text: company.city, link: company.map },
  ];

  return (
    <>
      <section data-tone="light" className="tone above pb-6 pt-32 wide:pt-44">
        <div className="wrap">
          <h1 className="display-hero max-w-[8em]"><Rise>Tell us what you want to build.</Rise></h1>
          <p className="lead soft mt-6 max-w-[31rem] wide:mt-8">
            A few lines are enough to start, and we’ll reply with questions, ideas or a plan.
          </p>
        </div>
      </section>

      <section data-tone="light" className="tone above pb-24 pt-14 wide:pb-36 wide:pt-10">
        <div className="wrap grid gap-14 wide:grid-cols-[1.25fr_1fr] wide:gap-20">
          <form
            ref={form}
            onSubmit={(event) => {
              event.preventDefault();
              send('whatsapp');
            }}
            className="rounded-2xl bg-chalk p-6 wide:p-10"
          >
            <div className="grid gap-6 sm:grid-cols-2">
              <label className="block font-semibold">
                Your name
                <input
                  required
                  name="name"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="field mt-2 font-normal"
                />
              </label>
              <label className="block font-semibold">
                What you need
                <select
                  name="service"
                  value={service}
                  onChange={(event) => setService(event.target.value)}
                  className="field mt-2 h-[3rem] font-normal"
                >
                  <option value="">I’m not sure yet</option>
                  {options.map((option) => (
                    <option key={option.slug}>{option.title}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="mt-6 block font-semibold">
              Your idea
              <textarea
                required
                name="message"
                rows={6}
                maxLength={1500}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                className="field mt-2 resize-y font-normal"
              />
            </label>
            <div className="mt-7 flex flex-wrap gap-3">
              <button type="submit" className="btn btn-solid">
                Send on WhatsApp
              </button>
              <button type="button" onClick={() => send('email')} className="btn btn-outline bg-white">
                Send by email
              </button>
            </div>
            <p className="mt-5 max-w-[34rem] text-[0.95rem] text-slate">
              This opens WhatsApp or your email app with the message filled in, ready for you to send. Nothing is stored on
              this website.
            </p>
          </form>

          <div className="space-y-12">
            <dl className="space-y-6">
              {details.map((detail) => (
                <div key={detail.label}>
                  <dt className="text-slate">{detail.label}</dt>
                  <dd className="title mt-0.5 break-words">
                    <a
                      href={detail.link}
                      className="link"
                      {...(detail.link.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}
                    >
                      {detail.text}
                    </a>
                  </dd>
                </div>
              ))}
            </dl>
            <div>
              <h2 className="title">{clock ? (clock.open ? 'We’re open now' : 'We’re closed right now') : 'Opening hours'}</h2>
              <dl className="mt-3">
                {officeHours.map((row) => (
                  <div key={row.day} className="flex justify-between gap-4 border-b border-line py-2.5">
                    <dt>{row.day}</dt>
                    <dd className="text-slate">{row.time}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-[0.95rem] text-slate">{clock ? `It’s ${clock.time} in Hyderabad.` : 'Hyderabad time.'}</p>
            </div>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {socialLinks.map((social) => (
                <li key={social.name}>
                  <a href={social.link} target="_blank" rel="noopener noreferrer" className="link font-semibold">
                    {social.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
};

export default Contact;
