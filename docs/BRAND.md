# GAS MINERALI identity

The November 2026 redesign takes its identifying features from the official logo supplied by GAS: the blue, connected lowercase GM shape and the three dots above its arches. The geometry is redrawn with consistent structural strokes, open counters, level terminals and evenly spaced dots. The name remains **GAS MINERALI** in every language.

The handwritten line in the supplied image was too small to transcribe reliably. It is omitted rather than replaced with an invented company slogan. The navigation version has no extra microtext.

## Files

| Asset | Purpose |
| --- | --- |
| `public/brand/gas-minerali-compact.svg` | Stacked name beside the GM; public header and footer |
| `public/brand/gas-minerali.svg` | Horizontal master for documents and larger placements |
| `public/brand/gas-minerali-white.svg` | Horizontal master with white name for dark surfaces |
| `public/brand/gas-minerali-mark.svg` | 256 × 256 master: GM with the original three-dot detail, without the name |
| `public/favicon.svg` | Blue mark on a white rounded square, legible against either browser theme |
| `src/components/Brand.tsx` | Shared public brand and reusable decorative `GasMark` component |

The master logos are transparent SVGs containing vector geometry; the favicon adds a white background. Wordmarks are outlined, so they have no external font, raster, script or network dependency. Lettering derives from the locally installed Manrope Variable font: GAS at weight 650 and MINERALI at 550, with optical spacing suited to each arrangement. The font is licensed under the SIL Open Font License; its notice remains at `public/licenses/Manrope-OFL.txt`.

## Colour

| Role | Colour |
| --- | --- |
| Official identity blue | `#0095d6` |
| Name and primary ink | `#152b3a` |
| White | `#ffffff` |
| Accessible interface blue | `#0077ad` |
| Form and outlined-action boundaries | `#7a8d9b` |

The bright identity blue belongs to the mark and accents. Small white text on filled controls uses the darker interface blue. Field boundaries use a separate control colour with at least 3:1 contrast against the interface's light surfaces; decorative dividers stay pale. The logo does not use gradients, shadows, a background badge or recycling symbols.

## Placement

The compact asset has a `172 × 52` viewBox. The shared public component displays at 176 px wide on desktop and 152 px wide below 961 px (about 46 px high). This preserves readable outlined lettering while fitting the 320 px mobile header and its 44 px menu control. Each market serves its assigned language without a selector. The header and footer links supply the accessible name, so their logo image is decorative and does not repeat it. A standalone image should instead receive `alt="GAS MINERALI"`.

Keep proportions intact and retain clear space of at least one dot diameter around the mark. Use the GM-only asset where the full name cannot stay legible, such as the favicon. Keep all three dots together; do not replace them with a recycling symbol or apply filters that change the official blue. The wide white-name asset is intended for dark backgrounds; the default navy name needs a light background.
