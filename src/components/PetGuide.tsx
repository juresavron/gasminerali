import { getPetGuide } from '../i18n/pet-guide';
import type { PageContentProps } from './types';
import './pet-guide.css';

export function PetGuide({ language, page, href }: Pick<PageContentProps, 'href'> & { language: string; page: 'home' | 'buy' }) {
  const guide = getPetGuide(language);
  return <section className="pet-guide section-wrap" aria-labelledby="pet-guide-heading">
    <h2 id="pet-guide-heading">{page === 'home' ? guide.title : guide.buyingTitle}</h2>
    <div className="pet-guide-content">
      {page === 'home' ? <>
        <p>{guide.definition}</p>
        <p>{guide.forms}</p>
        <div className="pet-guide-links">
          <a href={href('/buy-pet')}>{guide.buyLink}</a>
          <a href={href('/sell-pet')}>{guide.sellLink}</a>
        </div>
      </> : <dl className="pet-guide-questions">{guide.questions.map(question => <div key={question.q}>
        <dt>{question.q}</dt><dd>{question.a}</dd>
      </div>)}</dl>}
    </div>
  </section>;
}
