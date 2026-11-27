// Fit each original desktop composition below the fixed navigation.
const desktop = matchMedia('(min-width: 1000px)');
const chapters = ['58:3','64:2','58:29','66:2','502:570','502:597','166:2','166:3','166:4','197:2','66:101'];
const anchors = ['overview','insight',null,'competitive-gap','target-users','product-value','core-mechanism',null,null,'final-output','ux-visual'];

export function prepareReadingLayout(board: HTMLElement) {
  const canvas = board.parentElement!;
  const host = canvas.parentElement!;
  const sections = chapters.map(id => board.querySelector<HTMLElement>('[data-node-id="'+id+'"]')!);
  const nodes = [...board.querySelectorAll<HTMLElement>('[class*="text-"]')].filter(el =>
    [...el.childNodes].some(n => n.nodeType === 3 && n.textContent?.trim()) || el.querySelector(':scope > p'));
  const type = nodes.map(el => [el, parseFloat(getComputedStyle(el).fontSize)] as const);
  // Measure original board coordinates once, before applying desktop layout.
  const originalHeights = sections.map(section => section.offsetHeight);
  const rows = sections.map(section => [...section.querySelectorAll<HTMLElement>('.absolute')].filter(el =>
    el.offsetParent === section && getComputedStyle(el).display !== 'contents'
  ).map(el => ({
    el, top: el.offsetTop, height: el.offsetHeight,
    artwork: !!el.querySelector('img'),
    surface: !el.textContent?.trim() && !el.querySelector('img')
  })));
  const originalScale = new Set(['58:3','166:4','66:101']);
  const button = canvas.querySelector('button');
  function layout() {
    if (!desktop.matches) {
      host.removeAttribute('data-reading'); board.removeAttribute('style');
      for (const el of [...sections,...nodes,button].filter((el): el is HTMLElement => !!el)) {
        for (const prop of ['--read-top','--read-left','--read-scale','--read-size']) el.style.removeProperty(prop);
      }
      return;
    }
    host.dataset.reading = '';
    const outerScale = Math.min(1, host.clientWidth / canvas.offsetWidth);
    const available = Math.max(480,innerHeight - 74);
    let y = 0;
    const bands: string[] = [];
    sections.forEach((el,i) => {
      const scale = originalScale.has(chapters[i]) ? 1 : Math.min(1,available / (originalHeights[i] * outerScale));
      const left = 0;
      el.style.setProperty('--chapter-height', originalHeights[i]*scale+'px');
      for (const row of rows[i]) {
        let top = row.top;
        const id = row.el.dataset.nodeId;
        if (id === '58:31') top = 201;
        if (id === '62:7' || id === '62:2') top = 140;
        if (id === '66:5') top += 30 / (scale * outerScale);
        if (id === '66:6') top += 17 / (scale * outerScale);
        if (id === '58:52') top += 23;
        if (id === '166:37') top -= 12;
        if (id === '166:31') top += 5;
        if (id === '166:52') top -= 16;
        if (id === '197:4') top -= 10;
        if (id === '197:5') top += 6;
        if (chapters[i] === '66:2' && top >= 424 && top <= 856) top = 408 + (top-424)*.78;
        if (row.el.dataset.nodeId === '64:11') top += 28;
        if (row.el.dataset.nodeId === '166:21') top += 12;
        row.el.style.setProperty('--row-y', top*scale+'px');
        if (row.artwork) row.el.style.setProperty('--art-scale',String(scale));
        else if (row.surface) row.el.style.setProperty('--surface-height', Math.max(1,row.height*scale)+'px');
      }
      el.style.setProperty('--read-top', y+'px');
      el.style.setProperty('--read-left', left+'px');
      el.style.setProperty('--read-scale', String(scale));
      if (anchors[i]) {
        const a = document.getElementById(anchors[i]);
        if(a) a.style.setProperty('--read-top',y+'px');
      }
      if(i===0 && button) {
        button.style.setProperty('--read-left',74+'px');
        button.style.setProperty('--read-top',641*scale+'px');
        button.style.setProperty('--read-scale',String(scale));
      }
      const color = getComputedStyle(el).backgroundColor;
      el.style.setProperty('--section-color',color);
      bands.push(color+' '+y*outerScale+'px');
      y += originalHeights[i]*scale;
      bands.push(color+' '+y*outerScale+'px');
    });
    host.style.setProperty('--reading-height',y*outerScale+'px');
    host.style.setProperty('--bands','linear-gradient(to bottom,'+bands.join(',')+')');
    for (const [el,size] of type) {
      if(size >= 28 && !el.closest('[data-node-id="58:3"], [data-node-id="166:4"]')) el.style.setProperty('--read-size',Math.round(size*(size>=48?.82:.90))+'px');
    }
  }
  layout(); const observer = new ResizeObserver(layout); observer.observe(document.documentElement);
  window.addEventListener('resize',layout);
  return () => { observer.disconnect(); window.removeEventListener('resize',layout); host.removeAttribute('data-reading'); };
}
