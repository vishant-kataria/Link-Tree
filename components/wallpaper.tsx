'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { basePath } from '@/lib/site-path';

import { choose, picture, type Gallery } from '@/lib/gallery';

const storageKey = 'link-tree-last-scene';

export default function Wallpaper({ ready, gallery, children }: {
  ready: boolean;
  gallery: Gallery;
  children: (shuffle: () => void) => ReactNode;
}) {
  const [scene, setScene] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [selection, setSelection] = useState(0);
  const current = useRef('');

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    const active = gallery.items.filter(item => gallery.fixed ? item.source === gallery.fixed : item.chance > 0);
    let previous = current.current;
    if (!selection && active.every(item => item.chance === active[0].chance)) {
      try { previous = sessionStorage.getItem(storageKey) || ''; } catch { /* Private browsing */ }
    }
    const choices = active.filter(item => item.source !== previous);
    async function load() {
      while (choices.length && !cancelled) {
        const item = choose(choices);
        choices.splice(choices.indexOf(item), 1);
        const image = new Image();
        image.src = picture(item.source);
        try { await image.decode(); } catch { continue; }
        if (cancelled) return;
        current.current = item.source;
        setScene(image.src);
        try { sessionStorage.setItem(storageKey, item.source); } catch { /* Private browsing */ }
        return;
      }
      if (!cancelled) setLoaded(true);
    }
    if (!choices.length) choices.push(...active);
    void load();
    return () => { cancelled = true; };
  }, [selection, gallery, ready]);

  useEffect(() => {
    const timeout = setTimeout(() => setLoaded(true), 4200);
    return () => {
      clearTimeout(timeout);
    };
  }, []);

  useEffect(() => {
    if (!scene || !ready || loaded) return;
    const timer = setTimeout(() => setLoaded(true),
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : Math.max(0, 850 - performance.now()));
    return () => clearTimeout(timer);
  }, [scene, ready, loaded]);

  return (
    <main className={loaded ? 'landscape revealed' : 'landscape'}>
      {scene && <div className="wallpaper" key={scene} style={{ backgroundImage: 'url("' + scene + '")' }}/>}
      <div className="letter-screen" aria-hidden="true">
        <div className="letter" style={{ backgroundImage: 'url(' + basePath + '/letter.svg)' }}/>
      </div>
      <div className="paper-stack" inert={!loaded}>
        {children(() => setSelection(count => count + 1))}
        {!ready && loaded && <p role="status">Loading links…</p>}
      </div>
    </main>
  );
}
