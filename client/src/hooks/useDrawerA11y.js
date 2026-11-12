import { useEffect } from 'react';

/** Escape, Tab wrap, focus move, inert background, and scroll lock for off-canvas menus. */

const FOCUSABLE = 'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

function inertOutside(panel) {
  const marked = [];
  const visit = (el) => {
    if (!el || el === panel || panel.contains(el)) return;
    if (el.hasAttribute?.('data-drawer-backdrop')) return;
    if (el.contains(panel)) {
      [...el.children].forEach(visit);
      return;
    }
    if (!el.hasAttribute('inert')) {
      el.setAttribute('data-drawer-inert', '1');
      el.setAttribute('inert', '');
      marked.push(el);
    }
  };
  visit(document.body);
  return marked;
}

export function useDrawerA11y({ open, onClose, containerRef, triggerRef }) {
  useEffect(() => {
    if (!open) return undefined;
    const trigger = triggerRef?.current;
    const node = containerRef?.current;
    document.body.style.overflow = 'hidden';
    const marked = node ? inertOutside(node) : [];
    const first = node?.querySelector(FOCUSABLE);
    first?.focus();

    const onKey = (event) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !node) return;
      const items = [...node.querySelectorAll(FOCUSABLE)].filter((el) => !el.hasAttribute('disabled'));
      if (!items.length) return;
      const start = items[0];
      const end = items[items.length - 1];
      if (event.shiftKey && document.activeElement === start) {
        event.preventDefault();
        end.focus();
      } else if (!event.shiftKey && document.activeElement === end) {
        event.preventDefault();
        start.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      marked.forEach((el) => {
        el.removeAttribute('inert');
        el.removeAttribute('data-drawer-inert');
      });
      trigger?.focus();
    };
  }, [open, onClose, containerRef, triggerRef]);
}
