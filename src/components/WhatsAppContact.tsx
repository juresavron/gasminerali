import { MessageCircle, ArrowUpRight } from 'lucide-react';
import { WHATSAPP_URL, WHATSAPP_DISPLAY } from '../lib/contact';
import './whatsapp.css';

export function WhatsAppContact({ floating = false }: { floating?: boolean }) {
  return <a className={floating ? 'whatsapp-contact whatsapp-floating' : 'whatsapp-contact'} href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp: ${WHATSAPP_DISPLAY}`}>
    <MessageCircle size={floating ? 23 : 18} aria-hidden="true" />
    <span>WhatsApp{!floating && <span className="whatsapp-number">{WHATSAPP_DISPLAY}</span>}</span>
    {!floating && <ArrowUpRight size={14} aria-hidden="true" />}
  </a>;
}
