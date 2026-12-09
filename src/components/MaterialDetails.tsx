import type { MaterialInfo, SiteCopy } from '../i18n/copy';
import { getMaterialDetailsCopy } from './material-details-copy';
import './material-details.css';

/** Practical lot guidance; none of these prompts assert measured product values. */
export function MaterialDetails({ locale, material, copy }: {
  locale: string;
  material: MaterialInfo;
  copy: SiteCopy;
}) {
  const t = getMaterialDetailsCopy(locale);
  const headingId = `material-details-${material.slug}`;
  const sections = [
    { title: t.technical, body: t.materials[material.slug] },
    { title: t.evidence, body: t.documents },
    { title: t.logistics, body: material.purchaseOnly ? t.collection : t.delivery },
  ];

  return <section className="material-details section-wrap" aria-labelledby={headingId}>
    <div className="material-details-heading">
      <p className="eyebrow">{copy.spec.heading}</p>
      <h2 id={headingId}>{t.heading}</h2>
      <p>{t.intro}</p>
    </div>
    <div className="material-details-grid">
      {sections.map((section, index) => <div className="material-detail" key={section.title}>
        <span className="material-detail-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        <h3>{section.title}</h3>
        <p>{section.body}</p>
      </div>)}
    </div>
    {material.purchaseOnly && <p className="material-purchase-note">{t.purchaseOnly}</p>}
  </section>;
}
