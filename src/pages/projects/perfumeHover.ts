export function enablePerfumeHover() {
  const controller = new AbortController();
  // The node surrounding each image carries its original crop, tint and rotation.
  const frameOf = (element: EventTarget | null) => element instanceof Element ? element.closest<HTMLElement>('[data-node-id]') : null;
  const finePointer = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let active: HTMLElement | null = null;
  let layer: HTMLElement | null = null;

  function dismiss(immediate = false) {
    const previous = layer;
    active = null;
    if (!previous) return;
    if (immediate || reducedMotion.matches) previous.remove();
    else {
      previous.style.transform = 'none';
      setTimeout(() => previous.remove(), 180);
    }
    layer = null;
  }

  function offset(center: number, size: number, viewport: number) {
    const half = size * 0.6;
    if (half * 2 > viewport) return viewport / 2 - center;
    return Math.max(half, Math.min(viewport - half, center)) - center;
  }

  function show(frame: HTMLElement) {
    document.querySelectorAll('.scent-hover-preview').forEach(el => el.remove());
    active = frame;
    const box = frame.getBoundingClientRect();
    const copy = frame.cloneNode(true) as HTMLElement;
    const scale = box.width / frame.offsetWidth;
    Object.assign(copy.style, {
      position: 'absolute', left: '0', top: '0', margin: '0',
      width: frame.offsetWidth + 'px', height: frame.offsetHeight + 'px',
      transformOrigin: 'top left', transform: 'scale(' + scale + ')'
    });
    layer = document.createElement('div');
    layer.className = 'scent-hover-preview';
    layer.inert = true;
    layer.setAttribute('aria-hidden', 'true');
    Object.assign(layer.style, {
      position: 'fixed', left: box.left + 'px', top: box.top + 'px',
      width: box.width + 'px', height: box.height + 'px',
      pointerEvents: 'none', zIndex: '2147483647',
      transition: reducedMotion.matches ? 'none' : 'transform 180ms ease'
    });
    layer.append(copy);
    document.body.append(layer);
    layer.getBoundingClientRect();
    const dx = offset(box.left + box.width / 2, box.width, document.documentElement.clientWidth);
    const dy = offset(box.top + box.height / 2, box.height, innerHeight);
    layer.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(1.2)';
  }

  const { signal } = controller;
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !finePointer.matches) return dismiss(true);
    const frame = frameOf(event.target);
    if (active === frame) return;
    const img = frame?.querySelector('img');
    if (!frame || !img || frameOf(img) !== frame || frame.dataset.nodeId === '535:1059'
        || !frame.closest('[data-node-id="58:2"]')) return dismiss();
    show(frame);
  }, {signal});
  window.addEventListener('scroll', () => dismiss(true), {passive: true, capture: true, signal});
  window.addEventListener('resize', () => dismiss(true), {signal});
  window.addEventListener('blur', () => dismiss(true), {signal});
  document.addEventListener('pointerout', event => { if (!event.relatedTarget) dismiss(); }, {signal});
  return () => { controller.abort(); dismiss(true); };
}
