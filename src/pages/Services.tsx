import { Link } from 'react-router-dom';
import MatterStop from '../matter/MatterStop';
import CallToAction from '../components/CallToAction';
import { services } from '../data/content';
import { usePageMeta } from '../lib/usePageMeta';

const wide = { x: 0.25, y: -0.02, size: 0.315 };
const narrow = { x: 0.05, y: 0.17, size: 0.34 };

const Services = () => {
  usePageMeta(
    'Services | AICRAFTALCHEMY',
    'Machine learning, conversational AI, AI infrastructure, integration, custom development and AI security from AICRAFTALCHEMY.',
  );

  return (
    <>
      <MatterStop shape="stack" group="services" wide={wide} narrow={{ x: 0, y: -0.24, size: 0.37 }} className="hero">
        <div className="wrap hero-text">
          <h1 className="display-xl max-w-[6.6em]">Every layer of AI, from one team.</h1>
          <p className="lead mt-6 max-w-[29rem] text-slate wide:mt-8">
            Six services that work on their own or stack into a complete solution. Scroll to take them apart.
          </p>
        </div>
      </MatterStop>

      {services.map((service, i) => (
        <MatterStop
          key={service.slug}
          id={service.slug}
          shape="stack"
          group="services"
          focus={i}
          wide={wide}
          narrow={narrow}
          className="panel"
        >
          <div className="panel-inner">
            <div className="wrap">
              <div className="max-w-[33rem]">
                <h2 className="display-l">{service.title}</h2>
                <p className="lead mt-4 text-slate wide:mt-6">{service.description}</p>
                <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-1.5 text-[0.98rem] font-medium wide:mt-7">
                  {service.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
                <p className="mt-5 wide:mt-8">
                  <Link to={`/contact?service=${service.slug}`} className="link font-semibold">
                    Ask about {service.title.replace(/^(?!AI)./, (c) => c.toLowerCase())}
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </MatterStop>
      ))}

      <CallToAction />
    </>
  );
};

export default Services;
