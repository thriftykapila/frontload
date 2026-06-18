import { useEffect, useRef } from 'react';

// Selector for elements that can receive keyboard focus.
const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Trap Tab focus within `ref` while `active`, move focus in on open, and
// restore focus to the previously-focused element on close. Used by dialogs.
export function useFocusTrap(ref, active, onClose) {
  const prevFocus = useRef(null);

  useEffect(() => {
    if (!active) return;
    prevFocus.current = document.activeElement;

    const container = ref.current;
    // focus the first sensible target inside the dialog
    const focusFirst = () => {
      if (!container) return;
      const auto = container.querySelector('[data-autofocus]');
      const target = auto || container.querySelector(FOCUSABLE) || container;
      if (target && target.focus) target.focus();
    };
    const raf = requestAnimationFrame(focusFirst);

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        if (onClose) onClose();
        return;
      }
      if (e.key !== 'Tab' || !container) return;
      const nodes = Array.from(container.querySelectorAll(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement
      );
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKey, true);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKey, true);
      // restore focus to where the user was before the dialog opened
      const prev = prevFocus.current;
      if (prev && prev.focus && document.body.contains(prev)) {
        prev.focus();
      }
    };
  }, [ref, active, onClose]);
}

// A single shared polite live region. Calling announce(message) updates it so
// screen readers read the message without moving focus. Used for route changes
// and other status updates that aren't tied to a focused element.
let liveNode = null;
function ensureLiveRegion() {
  if (typeof document === 'undefined') return null;
  if (liveNode && document.body.contains(liveNode)) return liveNode;
  liveNode = document.createElement('div');
  liveNode.setAttribute('aria-live', 'polite');
  liveNode.setAttribute('aria-atomic', 'true');
  liveNode.setAttribute('role', 'status');
  // visually hidden but available to assistive tech
  liveNode.style.cssText =
    'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;';
  document.body.appendChild(liveNode);
  return liveNode;
}

export function announce(message) {
  const node = ensureLiveRegion();
  if (!node) return;
  // clear then set on the next frame so repeated identical messages re-announce
  node.textContent = '';
  requestAnimationFrame(() => {
    node.textContent = message;
  });
}

// Keyboard support for an ARIA tablist (the layout/view switchers). Returns a
// ref to spread on the [role="tablist"] container plus an onKeyDown handler that
// implements the WAI-ARIA pattern: Left/Right (and Home/End) move focus between
// [role="tab"] children and activate them (automatic activation). Pair with a
// roving tabindex on the tabs (selected tab tabIndex 0, the rest -1).
export function useRovingTabs() {
  const ref = useRef(null);
  const onKeyDown = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return;
    const container = ref.current;
    if (!container) return;
    const tabs = Array.from(container.querySelectorAll('[role="tab"]')).filter((el) => !el.disabled);
    if (tabs.length === 0) return;
    const current = tabs.indexOf(document.activeElement);
    if (current < 0) return;
    e.preventDefault();
    let next;
    if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    else next = (current + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    const el = tabs[next];
    if (el) { el.focus(); el.click(); }
  };
  return { ref, onKeyDown };
}
