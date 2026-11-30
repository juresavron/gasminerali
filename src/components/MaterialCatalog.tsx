import { ArrowUpRight } from 'lucide-react';
import type { InquiryRole } from '../InquiryForm';
import type { MaterialInfo, MaterialSlug } from '../i18n/copy';
import { materialValue, type PageContentProps } from './types';
import { MaterialPhoto } from './MaterialPhoto';

type MaterialCardProps = PageContentProps & {
  material: MaterialInfo;
  inquiryRole: InquiryRole;
  enableInquiry: boolean;
};

type MaterialCatalogProps = PageContentProps & {
  excludeSlug?: MaterialSlug;
  inquiryRole?: InquiryRole;
  enableInquiry?: boolean;
  excludePurchaseOnly?: boolean;
};

function MaterialCard({
  material,
  copy,
  href,
  onInquiry,
  inquiryRole,
  enableInquiry,
}: MaterialCardProps) {
  const headingId = `material-heading-${material.slug}`;
  const detailHref = href(`/materials/${material.slug}`);
  const role = material.purchaseOnly ? 'sell' : inquiryRole;

  return (
    <article className="material-panel material-entry" aria-labelledby={headingId}>
      <MaterialPhoto material={material} illustrationLabel={copy.design.illustrationLabel} />
      <h3 id={headingId}>
        <a href={detailHref}>{material.name}</a>
      </h3>
      <p>{material.description}</p>
      <div className="material-card-actions">
        <a className="material-card-link" href={detailHref} aria-describedby={headingId}>
          {copy.detailLabel}<ArrowUpRight size={18} aria-hidden="true" />
        </a>
        {enableInquiry && (
          <button
            type="button"
            className="material-inquiry"
            aria-describedby={headingId}
            onClick={() => onInquiry(role, materialValue(material.slug))}
          >
            {role === 'sell' ? copy.sellCta : copy.buyCta}
            <ArrowUpRight size={18} aria-hidden="true" />
          </button>
        )}
      </div>
    </article>
  );
}

export function MaterialCatalog({
  copy,
  href,
  onInquiry,
  excludeSlug,
  inquiryRole = 'buy',
  enableInquiry = false,
  excludePurchaseOnly = false,
}: MaterialCatalogProps) {
  const materials = copy.materials.filter(material => material.slug !== excludeSlug
    && !(excludePurchaseOnly && material.purchaseOnly));

  return (
    <section
      className={'materials-section section-wrap' + (excludeSlug ? ' materials-related' : '')}
      id="materials"
      aria-labelledby="materials-heading"
    >
      <div className="section-heading">
        <div>
          <h2 id="materials-heading">
            {excludeSlug ? copy.relatedMaterialTitle : copy.materialTitle}
          </h2>
        </div>
      </div>
      <div className={'material-index' + (materials.length === 3 ? ' material-index-three' : '')}>
        {materials.map(material => (
          <MaterialCard
            key={material.slug}
            material={material}
            copy={copy}
            href={href}
            onInquiry={onInquiry}
            inquiryRole={inquiryRole}
            enableInquiry={enableInquiry}
          />
        ))}
      </div>
    </section>
  );
}

export function MaterialSpecifications({ copy, material }: Pick<PageContentProps, 'copy'> & { material?: MaterialInfo }) {
  const parameters = material?.requirements ?? copy.spec.parameters;
  return (
    <section
      className="specification-section section-wrap"
      aria-labelledby="specifications-heading"
    >
      <div className="specification-heading">
        <span className="eyebrow">{copy.spec.heading}</span>
        <h2 id="specifications-heading">{copy.spec.lotTitle}</h2>
        <p>{copy.spec.lotDescription}</p>
      </div>
      <ul className="specification-prompts">
        {parameters.map((parameter, index) => (
          <li key={parameter}>
            <span>{String(index + 1).padStart(2, '0')}</span>
            {parameter}
          </li>
        ))}
      </ul>
    </section>
  );
}
