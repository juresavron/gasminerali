import type { SVGProps } from 'react';
import './brand.css';

/** Decorative mark; the enclosing link or adjacent name supplies its accessible label. */
export function GasMark(props: SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 90 72" fill="none" aria-hidden="true" focusable="false" {...props}>
    <g stroke="#0095d6" strokeWidth="6.4" strokeLinecap="butt" strokeLinejoin="round">
      <path d="M39 48H22C12.6 48 6 41.8 6 33S12.6 18 22 18H28C35 18 39 23 39 30V54C39 61 34 66 27 66H11" />
      <path d="M39 48V30C39 23 43 18 50 18S61 23 61 30V48M61 30C61 23 66 18 72 18S84 23 84 30V48" />
    </g>
    <g fill="#0095d6">
      <circle cx="50" cy="5" r="3.2" />
      <circle cx="61" cy="5" r="3.2" />
      <circle cx="72" cy="5" r="3.2" />
    </g>
  </svg>;
}

/** Both public uses sit inside an explicitly named home link. */
export function Brand({ inverse = false }: { inverse?: boolean }) {
  return <img className="gas-brand" src={inverse ? '/brand/gas-minerali-white.svg' : '/brand/gas-minerali-compact.svg'} width={inverse ? 356 : 172} height={inverse ? 72 : 52} alt="" aria-hidden="true" />;
}

export default Brand;
