import { ArrowUpRight } from 'lucide-react';
import type { InquiryRole } from '../InquiryForm';
import type { MaterialValue, PageContentProps } from './types';

type TradeContactProps = Pick<PageContentProps, 'copy' | 'onInquiry'> & {
  material?: MaterialValue;
  role?: InquiryRole;
};

export function TradeContact({ copy, onInquiry, material, role }: TradeContactProps) {
  const title = role === 'sell' ? copy.design.sellerShort
    : role === 'buy' ? copy.design.buyerShort
    : copy.contact.title;
  const actions: InquiryRole[] = role ? [role] : ['sell', 'buy'];
  const description = role === 'sell' ? copy.sellers.description
    : role === 'buy' ? copy.buyers.description
    : copy.contact.description;

  return <section className="contact-section section-wrap" id="contact" aria-labelledby="contact-title">
    <div className="contact-content">
      <span className="eyebrow">{copy.design.contactShort}</span>
      <h2 id="contact-title">{title}</h2>
      <p>{description}</p>
    </div>
    <div className="contact-actions">
      {actions.map(action => <button
        className={`button ${role !== undefined || action === 'sell' ? 'button-white' : 'button-clear'}`}
        type="button"
        key={action}
        onClick={() => onInquiry(action, material)}
      >
        {action === 'sell' ? copy.sellCta : copy.buyCta}<ArrowUpRight size={19} aria-hidden="true" />
      </button>)}
    </div>
  </section>;
}
