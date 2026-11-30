type SavedStyle = { element: HTMLElement; property: string; value: string; priority: string };
type OverlayLock = { owners: Set<symbol>; styles: SavedStyle[] };

const locks = new WeakMap<Document, OverlayLock>();

/** Share one document scroll lock across menu/dialog transitions and cleanup order. */
export function acquireOverlayLock(): () => void {
  if (typeof document === 'undefined' || !document.body || !document.documentElement) return () => {};
  const doc = document;
  let lock = locks.get(doc);
  if (!lock) {
    lock = { owners: new Set(), styles: [] };
    const set = (element: HTMLElement, property: string, value: string) => {
      lock!.styles.push({ element, property, value: element.style.getPropertyValue(property), priority: element.style.getPropertyPriority(property) });
      element.style.setProperty(property, value, 'important');
    };
    const view = doc.defaultView;
    const gutter = view ? Math.max(0, view.innerWidth - doc.documentElement.clientWidth) : 0;
    const padding = view ? Number.parseFloat(view.getComputedStyle(doc.body).paddingRight) || 0 : 0;
    // Leave body positioning and scroll position alone so native anchor navigation works.
    // Longhands preserve existing mixed priorities and unrelated inline styles.
    set(doc.documentElement, 'overflow-x', 'hidden');
    set(doc.documentElement, 'overflow-y', 'hidden');
    set(doc.documentElement, 'overscroll-behavior-y', 'none');
    // `hidden` on body creates a new scroll ancestor and moves a scrolled
    // sticky header offscreen. Clip keeps the root as the scroll container.
    if (typeof CSS !== 'undefined' && CSS.supports('overflow', 'clip')) {
      set(doc.body, 'overflow-x', 'clip');
      set(doc.body, 'overflow-y', 'clip');
    }
    set(doc.body, 'overscroll-behavior-y', 'none');
    if (gutter > 0) set(doc.body, 'padding-right', `${padding + gutter}px`);
    locks.set(doc, lock);
  }
  const owner = Symbol('overlay');
  lock.owners.add(owner);
  return () => {
    if (!lock.owners.delete(owner) || lock.owners.size) return;
    for (const { element, property, value, priority } of lock.styles) {
      if (value) element.style.setProperty(property, value, priority);
      else element.style.removeProperty(property);
    }
    locks.delete(doc);
  };
}
