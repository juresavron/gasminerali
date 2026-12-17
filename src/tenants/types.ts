export type Market = {
  id: string;
  country: string;
  locale: string;
  language: string;
  /** Verified deployment hostname, or null while the market is a draft. */
  domain: string | null;
  flag: string;
};

export type CoreRouteKey =
  | "/"
  | "/sell-pet"
  | "/buy-pet"
  | "/materials/pet-flakes"
  | "/materials/preform-regrind"
  | "/materials/pet-preforms";

export type InternalRouteKey = CoreRouteKey | import('../blog/routes').BlogRouteKey | import('../offers/routes').OfferRouteKey;
