import { useState, useRef, useCallback } from 'react';

// Drives the mobile master-detail pattern used by the interactive practice
// modes. On mobile, the list and the detail occupy the same space: selecting
// an item shows the detail (and scrolls to the top so it starts at the problem),
// and "Back" returns to the list at the exact scroll position you left it.
//
// On desktop this is inert — the two-column grid shows both at once and the
// `showDetail` flag is simply ignored by the layout (the hide classes are all
// `max-lg:` so they never apply at ≥1024px).
export function useMobileDetail() {
  const [showDetail, setShowDetail] = useState(false);
  const listScroll = useRef(0);

  const openDetail = useCallback(() => {
    // remember where the list was scrolled so Back can restore it
    if (typeof window !== 'undefined') listScroll.current = window.scrollY || 0;
    setShowDetail(true);
    if (typeof window !== 'undefined') {
      requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'auto' }));
    }
  }, []);

  const backToList = useCallback(() => {
    setShowDetail(false);
    if (typeof window !== 'undefined') {
      const y = listScroll.current;
      requestAnimationFrame(() => window.scrollTo({ top: y, behavior: 'auto' }));
    }
  }, []);

  // Class helpers — only hide below lg, so desktop is never affected.
  const listClass = showDetail ? 'max-lg:hidden' : '';
  const detailClass = showDetail ? '' : 'max-lg:hidden';

  return { showDetail, openDetail, backToList, listClass, detailClass };
}

export default useMobileDetail;
