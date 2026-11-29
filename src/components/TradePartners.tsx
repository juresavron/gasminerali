import { ArrowUpRight } from 'lucide-react';
import type { InquiryRole } from '../InquiryForm';
import type { PageContentProps } from './types';
import './partners.css';

type PartnerCardProps = Pick<PageContentProps, 'copy' | 'onInquiry'> & {
  role: InquiryRole;
};

function PartnerCard({ role, copy, onInquiry }: PartnerCardProps) {
  const selling = role === 'sell';
  const audience = selling ? copy.sellers : copy.buyers;
  const action = selling ? copy.sellCta : copy.buyCta;
  const id = selling ? 'sellers' : 'buyers';

  return <article className="partner-card" id={id} aria-labelledby={`${id}-title`}>
    <span className="eyebrow">{audience.eyebrow}</span>
    <h3 id={`${id}-title`}>{audience.title}</h3>
    <p>{audience.description}</p>
    <div className="partner-actions">
      <button className={`button ${selling ? 'button-primary' : 'button-ink'}`} type="button" onClick={() => onInquiry(role)}>
        {action}<ArrowUpRight size={18} aria-hidden="true" />
      </button>
    </div>
  </article>;
}

export function TradePartners({ copy, onInquiry }: PageContentProps) {
  return <section className="partners-section section-wrap" id="contact" aria-labelledby="partners-title">
    <div className="partners-heading">
      <h2 id="partners-title">{copy.heroNote}</h2>
    </div>
    <div className="partner-grid">
      <PartnerCard role="sell" copy={copy} onInquiry={onInquiry} />
      <PartnerCard role="buy" copy={copy} onInquiry={onInquiry} />
    </div>
  </section>;
}
