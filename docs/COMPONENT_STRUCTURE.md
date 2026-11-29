# GAS Minerali — simple page structure

The homepage has three content sections, with one consistent header and footer. The official GM symbol and GAS MINERALI wordmark use an azure-blue, black and white identity. Each market domain serves its own assigned language without a country/language switcher.

1. **What GAS trades.** GAS buys PET flakes, preform regrind and intact PET preforms; it sells flakes and regrind. The introduction states that GAS buys from bottlers/preform manufacturers and sells to strapping/film producers. Two direct actions: sell to GAS or buy from GAS.
2. **PET materials.** Images and short descriptions for flakes, preform regrind and purchase-only intact preforms, with dedicated detail links. The generated regrind illustration is labelled; photos do not imply GAS inventory. No specification teasers or extra home inquiry buttons.
3. **Buy or sell.** One section explaining the supplier and buyer audiences, with one form action for each.

There is no separate markets section, process section, FAQ, product badge, quick index or repeated contact banner on the homepage.

## Shared components

| Component | Responsibility |
| --- | --- |
| `SiteHeader` | One sticky bar on every page: materials, sellers, buyers and contact, in the current domain’s language. No repositioning while scrolling. |
| `HomeHero` | Two material names, a direct description of buying/selling, a material photograph and two inquiry actions. |
| `MaterialCatalog` | Plain material entries. Home and related entries link to details; trade pages opt into role-specific material inquiry actions. |
| `TradePartners` | Final homepage section at `#contact`, with open seller/buyer columns and explicit “we buy from / we sell to” labels. |
| `InnerHero` / `MaterialSpecifications` | Focused trade briefs or known material identity followed by lot information to discuss. No invented values, samples or approvals. |
| `TradeContact` | A closing inquiry action on dedicated trade/material pages, preserving their role and material. Not repeated on home. |
| `InquiryForm` | Contact, material and delivery groups; validated API submission, preserved input on error, reference only after confirmed receipt. |
| `SiteFooter` | Secondary navigation and business utilities in the current domain’s language; no market selector. |

## Dedicated pages

- **Sell PET / Buy PET:** relevant brief → three purchasing categories or two supply categories with role-specific inquiries → one matching closing action.
- **Material detail:** identity/image and role-appropriate inquiries → five lot-information prompts → other materials' detail links → material-specific closing actions. Intact preforms have supplier actions only and prompts appropriate to whole preforms.

`PublicPages.tsx` defines these compositions. `App.tsx` owns inquiry-dialog state, localized links and Organization/WebSite structured data. Removed FAQ content has no FAQ structured data. Country/domain routing, purchase-only permissions and inquiry validation remain separate from presentation.

## Mobile layout

Below 700px, the hero uses a shorter introduction and stacked actions. Each material has a consistent image, name, description and full-width detail link. Reading text is 16px; primary actions have consistent 52px targets. Short landscape layouts use a compact hero rather than a desktop minimum height. The closing buyer/seller section uses one pale blue background, a divider between the two roles and full-width form buttons. The footer keeps its links in two readable columns.

The mobile menu and inquiry support keyboard focus, Escape and shared reference-counted scroll locking. Body clipping avoids breaking sticky navigation when opening an overlay after scrolling. Inquiry fields/title scroll between a compact toolbar and a persistent submit/privacy footer; initial heading focus avoids automatically opening a mobile keyboard. The skip link moves focus to the main content. Review 320px, 360px, 390px, 430px and short landscape layouts, including longer translations and material/trade pages.

The final azure palette and removal of country navigation were verified across Chromium and WebKit mobile phases on the same frozen application build: 600 public layouts, 80 utility/error pages, 240 material/role checks and 10 menu/inquiry journeys. These were separate successful engine phases, not one combined invocation. See [the mobile review](MOBILE_REVIEW.md) for artifacts and emulation limits.
