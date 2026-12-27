import { Link } from 'react-router-dom';
import CallToAction from '../components/CallToAction';
import Questions from '../components/Questions';
import Split from '../components/Split';
import { studentHelp } from '../data/content';
import { studentQuestions } from '../data/servicePages';
import Rise from '../components/Rise';

const Students = () => {
  return (
    <>
      <Split
        tone="black"
        media={
          <img src="/photos/hall.webp" width={960} height={640} decoding="async" alt="A grand old library, its walls lined with books from floor to ceiling" />
        }
      >
        <h1 className="display-xl"><Rise>Learn AI by building it.</Rise></h1>
        <p className="lead soft mt-6 max-w-[30rem]">
          Projects, research papers, assignments and training for students, from the people who do this work every day.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/contact?service=students" className="btn btn-gold">
            Ask for help
          </Link>
        </div>
      </Split>

      <section data-tone="light" className="tone above page-full" aria-labelledby="help">
        <div className="wrap">
          <h2 id="help" className="display-xl max-w-[9em]">What we can help you with.</h2>
          <ul className="help">
            {studentHelp.map((item) => (
              <li key={item.title}>
                <h3 className="display-m">{item.title}</h3>
                <div>
                  <p className="lead soft">{item.description}</p>
                  <ul className="features">
                    {item.features.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Split
        tone="paper"
        flip
        media={
          <img src="/photos/notes.webp" width={960} height={640} loading="lazy" decoding="async" alt="A laptop with an open notebook and pen beside it" />
        }
      >
        <h2 className="display-l">It stays your work.</h2>
        <p className="lead soft mt-6 max-w-[30rem]">
          We teach, review and unblock. You write it, you submit it and you can defend it in the viva, because you
          understand it. Tell us your college’s rules and we’ll keep to them.
        </p>
      </Split>

      <section data-tone="light" className="tone above section" aria-labelledby="questions">
        <div className="wrap grid gap-10 wide:grid-cols-[1fr_1.5fr] wide:gap-16">
          <h2 id="questions" className="display-l">
            Good questions.
          </h2>
          <Questions items={studentQuestions} />
        </div>
      </section>

      <CallToAction
        title="Stuck? Show us."
        text="Send your topic, your deadline and where you’ve got to. We’ll tell you what the next step is."
        service="students"
      />
    </>
  );
};

export default Students;
