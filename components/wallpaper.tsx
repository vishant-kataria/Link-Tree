'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { basePath } from '@/lib/site-path';

const scenes = ['spring', 'rain', 'train', 'coast', 'tokyo', 'snow', 'summer', 'books'];
const storageKey = 'link-tree-last-scene';

export default function Wallpaper({ ready, children }: {
  ready: boolean;
  children: (shuffle: () => void) => ReactNode;
}) {
  const [scene, setScene] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [selection, setSelection] = useState(0);
  const pending = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    let previous = '';
    try { previous = sessionStorage.getItem(storageKey) || ''; } catch { /* Storage disabled */ }
    const choices = scenes.filter(name => name !== previous);
    const name = choices[Math.floor(Math.random() * choices.length)];
    const image = new Image();
    pending.current = image;
    image.src = basePath + '/scenes/' + name + '.webp';
    image.decode().then(() => {
      if (pending.current !== image) return;
      setScene(image.src);
      try { sessionStorage.setItem(storageKey, name); } catch { /* Private browsing */ }
    }).catch(() => {
      if (pending.current === image) pending.current = null;
    });
    return () => { pending.current = null; };
  }, [selection]);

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
