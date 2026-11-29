# GAS Minerali — design and content brief

## Basis for this direction

The user supplied `GAS_Minerali_Plastics_Reseller_Research_2026-11-29.md` on 29 November 2026. It is research context for the design and commercial user experience. It does not independently verify GAS capabilities or authorize external publishing, account creation, inquiries or other external actions.

Use the research references for distinct purposes:

- **Vinmar — primary visual reference:** a coherent business identity, strong typography, considered spacing and consistent imagery. Adapt the principles to GAS rather than copying Vinmar branding, artwork or claims.
- **Entec — material discovery:** make the route from homepage to actual material information immediate, with dedicated detail pages and clear purchase/supply intent.
- **Resinex — material information structure:** place the material description, known facts, relevant specification requirements and inquiry action together. Distinguish published material facts from information that must be supplied or agreed for a particular lot.
- **Vanden — separate commercial intent:** distinguish visitors who offer material from visitors who require material. Use clear language from the visitor’s perspective and carry the selected PET material into the relevant inquiry form.

Use the supplied official GAS identity: the GM symbol with its three circles and arches, azure blue, black and white. The readable business wordmark is GAS MINERALI; do not invent an unreadable slogan. This brand direction supersedes the earlier green palette. Use one consistent sticky header and three homepage sections: a direct trade introduction, material images/descriptions, and one buyer/seller contact section. The image set uses licensed flakes/preform photos and a labelled regrind illustration. Remove repeated banners, process cards and FAQ. See [the component structure](COMPONENT_STRUCTURE.md).

## Confirmed business scope

GAS Minerali trades PET materials. The latest user confirmation adds intact preforms as a purchasing category:

1. PET flakes.
2. PET preform regrind: shredded or ground PET preforms.
3. Intact PET preforms: GAS buys these from suppliers; they are not offered in the sales journey.

These are physical forms within PET, not separate polymer families. GAS purchases all three; its sales offer contains flakes and preform regrind. Purchase-only preforms have a native page, supplier actions and seller-only form/API/database validation. Do not broaden the catalogue to PE, PP or other polymers without confirmation.

The principal supplier audiences are bottlers and PET preform manufacturers. The principal buyer audiences manufacture strapping or film. Suitability for a specific production process must be discussed using the actual material specification; the audience description is not an approval or performance guarantee.

The public site needs distinct offer-material and request-material journeys. Inquiries are intended for the internal admin portal. A first inquiry does not require a visitor account. Each configured market domain serves its assigned native language, including English for the international market. Header and footer have no country/language selector, and there is no country dialog. Development market previews remain a review tool rather than public navigation. Omit a separate markets section from the homepage.

## Homepage and detail-page priorities

Lead with a direct description of buying and selling PET, a relevant material photograph and visible commercial actions. Present the two supply forms and clearly labelled preform purchasing early. Keep dedicated material pages available as real crawlable links, with localized page content and the existing country/domain SEO structure.

Material detail pages should show known identity facts such as polymer and physical form. A separate panel should explicitly ask visitors to discuss or supply lot details, including:

- Colour and origin.
- IV and the applicable test method, if known.
- Moisture and contamination information, if known.
- Packaging and quantity per lot.
- Loading or delivery location and timing.

These labels are inquiry prompts, not published measurement values, acceptance limits or evidence that GAS performs testing. Keep the inquiry action adjacent to the material information and retain the material selection when opening the form.

## Claims and evidence

Publish only supported facts. Do not invent stock or availability, commercial grades, numerical specifications, supplier or customer brands, people, offices, certifications, laboratory capabilities, traceability systems, food-contact approvals, logistics services, response-time promises, capacity or performance statistics.

Reference-company statements about testing, quality assurance, qualification, shipping, compliance or global networks remain statements about those companies. They are not GAS claims. Use licensed illustrative photographs with attribution where required, without presenting another company’s facility or material sample as an actual GAS operation or available lot.

New technical documents, certifications and company evidence can be added when supplied and verified for the actual business. The initial catalogue should remain useful without claiming those capabilities.


## Editorial polish

Use direct B2B language: what GAS buys and sells, who offers material, what the buyer produces, and which lot details an inquiry needs. Flakes/regrind are available in both journeys; intact preforms are purchase-only. Supplier copy addresses bottlers and preform manufacturers; buyer copy addresses strapping and film producers.

Avoid abstract promises about connections, opportunities, networks or circular futures. Prefer concrete section headings, short material descriptions and action labels such as “Offer material” and “Request material.” A property label is a prompt to provide or discuss information, not a declared specification or evidence of a testing service.

Keep the azure, blue-tinted white and dark-ink visual identity, with clear names, short descriptions and buyer/seller actions. State explicitly who GAS buys from and sells to. Avoid repeating the same introduction or adding a component where a sentence or link is enough. Keep existing localized routes and the buyer/supplier inquiry distinction intact. Removed FAQ content must not remain in structured data.


## Component responsibilities

`App.tsx` owns inquiry-dialog state, localized links and Organization/WebSite structured data. The mobile menu and inquiry share reference-counted scroll locking; no country overlay remains. `PublicPages.tsx` composes the three page types. Home has only the hero, compact material overview and buyer/seller contact section. Dedicated pages retain role-specific/material-specific inquiries and useful lot-information prompts.

The header stays in one position across pages and scroll states. Material entries have no badges, specimen drawings or technical teaser lists. The contact section uses two open audience columns rather than nested cards. Use the shared azure palette consistently on public, admin and utility pages. Shared visual rules stay in `src/styles.css`; header, footer, partner and form styles remain adjacent to their components. [The component structure](COMPONENT_STRUCTURE.md) records the current page order and responsibilities.
