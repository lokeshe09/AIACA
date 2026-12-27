import type { Question } from '../data/servicePages';

/** Questions people ask before they start, answered in full on the page. */
const Questions = ({ items }: { items: Question[] }) => (
  <dl className="questions">
    {items.map((item) => (
      <div key={item.question}>
        <dt className="title">{item.question}</dt>
        <dd className="soft">{item.answer}</dd>
      </div>
    ))}
  </dl>
);

export default Questions;
