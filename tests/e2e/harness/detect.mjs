export async function detectIssues(page) {
  return page.evaluate(() => {
    const issues = [];
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (document.documentElement.scrollWidth > vw + 1) {
      issues.push({
        issue: `horizontal overflow ${document.documentElement.scrollWidth}>${vw}`,
        selector: 'documentElement',
        severity: 'high',
      });
    }

    const nodes = [...document.querySelectorAll('body *')];
    for (const el of nodes) {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      if (rect.width > vw + 1 && !['HTML', 'BODY'].includes(el.tagName)) {
        issues.push({
          issue: `element wider than viewport (${Math.round(rect.width)}px)`,
          selector: selectorFor(el),
          severity: 'high',
        });
      }
      if (el.scrollWidth > el.clientWidth + 2 && style.overflowX === 'hidden') {
        issues.push({
          issue: 'clipped text',
          selector: selectorFor(el),
          severity: 'medium',
        });
      }
      const font = Number.parseFloat(style.fontSize);
      if (font && font < 14 && el.innerText && el.children.length === 0) {
        issues.push({
          issue: `text ${font}px < 14px`,
          selector: selectorFor(el),
          severity: 'low',
        });
      }
    }

    for (const el of document.querySelectorAll('a, button, input, select, textarea')) {
      const rect = el.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) continue;
      const tag = el.tagName;
      const inline = tag === 'A' && el.closest('p');
      const required = tag === 'BUTTON' || (tag === 'A' && (el.closest('nav') || el.closest('footer')));
      const control = tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA';
      if (control) {
        const font = Number.parseFloat(getComputedStyle(el).fontSize);
        if (font && font < 16) {
          issues.push({ issue: `input font ${font}px < 16px`, selector: selectorFor(el), severity: 'medium' });
        }
      }
      if (inline || !required) continue;
      const shortSide = Math.min(rect.width, rect.height);
      if (shortSide >= 44) continue;
      if (shortSide >= 24 && spaced(el)) {
        issues.push({
          issue: `tap ${Math.round(shortSide)}px with 24px spacing (WCAG 2.5.8 exception)`,
          selector: selectorFor(el),
          severity: 'info',
          status: 'justified',
        });
        continue;
      }
      issues.push({
        issue: `tap target ${Math.round(rect.width)}x${Math.round(rect.height)} < 44px`,
        selector: selectorFor(el),
        severity: 'medium',
      });
    }

    for (const img of document.querySelectorAll('img')) {
      const style = getComputedStyle(img);
      const hasBox = img.hasAttribute('width') || img.hasAttribute('height')
        || (style.width !== 'auto' && style.height !== 'auto');
      if (!hasBox) {
        issues.push({ issue: 'image without dimensions', selector: selectorFor(img), severity: 'low' });
      }
    }

    for (const table of document.querySelectorAll('table')) {
      const wrap = table.parentElement;
      if (table.scrollWidth > vw + 1 && wrap && getComputedStyle(wrap).overflowX !== 'auto' && getComputedStyle(wrap).overflowX !== 'scroll') {
        issues.push({ issue: 'table not contained', selector: selectorFor(table), severity: 'high' });
      }
    }

    for (const dialog of document.querySelectorAll('[role="dialog"]')) {
      if (dialog.getBoundingClientRect().height > vh + 1) {
        issues.push({ issue: 'modal taller than viewport', selector: selectorFor(dialog), severity: 'medium' });
      }
    }

    const h1 = document.querySelector('main h1');
    if (h1) {
      const h = h1.getBoundingClientRect();
      for (const el of document.querySelectorAll('body *')) {
        const style = getComputedStyle(el);
        if (style.position !== 'fixed' && style.position !== 'sticky') continue;
        const r = el.getBoundingClientRect();
        if (r.height < 8 || r.width < 8) continue;
        if (el.contains(h1)) continue;
        const overlap = !(r.right < h.left || r.left > h.right || r.bottom < h.top || r.top > h.bottom);
        if (overlap && h.top < vh) {
          issues.push({ issue: 'sticky/fixed covers heading', selector: selectorFor(el), severity: 'medium' });
          break;
        }
      }
    }

    return issues.slice(0, 12);

    function selectorFor(el) {
      if (el.id) return `#${el.id}`;
      const name = el.getAttribute('name') || el.getAttribute('aria-label') || el.tagName.toLowerCase();
      return `${el.tagName.toLowerCase()}[${name}]`.slice(0, 80);
    }

    function spaced(el) {
      const next = el.nextElementSibling;
      if (!next) return true;
      const a = el.getBoundingClientRect();
      const b = next.getBoundingClientRect();
      const gap = b.top - a.bottom;
      const side = b.left - a.right;
      return gap >= 24 || side >= 24;
    }
  });
}
