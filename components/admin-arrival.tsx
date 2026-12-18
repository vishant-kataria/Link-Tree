import {useEffect, useRef, useState, type ReactNode} from 'react';
import {basePath} from '@/lib/site-path';

export default function AdminArrival({background, ready, children}: {
  background: string; ready: boolean; children: ReactNode;
}) {
  const [arrived, setArrived] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ready || arrived) return;
    let cancelled = false;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delay = reduced ? 0 : Math.max(0, 900 - performance.now());
    const images = [background, basePath + '/paper.png', basePath + '/letter.svg'].filter(Boolean);
    const preload = images.map(src => {
      const image = new Image();
      image.src = src;
      return image.decode();
    });
    let timer: number;
    const timeout = new Promise(resolve => { timer = window.setTimeout(resolve, 3800); });
    const minimum = new Promise(resolve => setTimeout(resolve, delay));
    Promise.all([minimum, Promise.race([Promise.allSettled(preload), timeout])]).then(() => {
      if (cancelled) return;
      const target = stage.current?.querySelector<HTMLElement>('.login-panel .envelope');
      const flyer = plane.current;
      if (target && flyer && !reduced && target.animate) {
        // Hand off to the real card icon so the final position follows responsive layout.
        const from = flyer.getBoundingClientRect();
        const to = target.getBoundingClientRect();
        const dx = from.left + from.width/2 - to.left - to.width/2;
        const dy = from.top + from.height/2 - to.top - to.height/2;
        target.animate([
          {transform:'translate('+dx+'px,'+dy+'px) scale(1.47)'},
          {transform:'translate('+(dx*.42+39)+'px,'+dy*.38+'px) rotate(9deg) scale(1.18)', offset:.48},
          {transform:'translate(-3px,-5px) rotate(-12deg)',offset:.85},
          {transform:'rotate(-8deg)'}
        ],{duration:880,easing:'cubic-bezier(.32,0,.2,1)'});
      }
      setArrived(true);
    });
    return () => { cancelled = true; clearTimeout(timer); };
  }, [ready, background, arrived]);

  return <>
    <div ref={stage} className={arrived?'arrival landed':'arrival'} inert={!arrived}>
      {children}
    </div>
    {!arrived && <div className="letter-screen admin-flight" role="status" aria-label="Loading admin">
      <div ref={plane} className="letter" style={{backgroundImage:'url('+basePath+'/letter.svg)'}}/>
    </div>}
  </>;
}
