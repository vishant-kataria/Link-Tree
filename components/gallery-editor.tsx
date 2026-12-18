import { useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { distribute, originals, picture, type Gallery, type Scene } from '@/lib/gallery';

async function compress(file: File) {
  const image = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1920 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
    const result = canvas.toDataURL('image/webp', 0.84);
    if (!result.startsWith('data:image/webp;base64,')) throw Error('Use a browser with WebP export support.');
    return result;
  } finally {
    image.close();
  }
}

export default function GalleryEditor({ gallery, update, busy }: {
  gallery: Gallery; update: (value: Gallery) => void; busy: boolean;
}) {
  const { items, fixed } = gallery;
  const [message, setMessage] = useState('');
  const [processing, setProcessing] = useState(false);
  const [restore, setRestore] = useState('');
  const available = originals.filter(item => !items.some(row => row.source === item.source));

  function replace(next: Scene[]) {
    update({ items: next, fixed: next.some(item => item.source === fixed) ? fixed : '' });
  }

  function add(item: Scene) {
    replace(distribute([...items, item], items.length, 100 / (items.length + 1)));
  }

  async function upload(file: File, index?: number) {
    setProcessing(true);
    setMessage('');
    try {
      const source = await compress(file);
      const pending = items.reduce((size, item, i) =>
        size + (index !== i && item.source.startsWith('data:') ? item.source.length : 0), 0);
      if (pending + source.length > 3900000) throw Error('Save pending uploads first or choose a smaller image.');
      if (items.some(item => item.source === source)) throw Error('This image is already selected.');
      if (index === undefined) add({ name: file.name.replace(/\.[^.]+$/, '').slice(0, 60) || 'New scene', source, chance: 0 });
      else update({
        items: items.map((item, i) => i === index ? { ...item, source } : item),
        fixed: fixed === items[index].source ? source : fixed,
      });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to read this photo.');
    } finally {
      setProcessing(false);
    }
  }

  function picker(index?: number) {
    return <label className="photo-picker"><Upload size={15}/>{index === undefined ? 'Add image' : 'Replace'}
      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (file) void upload(file, index);
      }}/>
    </label>;
  }

  function remove(index: number) {
    if (!confirm('Remove ' + items[index].name + ' on save? Uploaded images will be deleted.')) return;
    const remaining = items.filter((_, i) => i !== index);
    const total = remaining.reduce((sum, item) => sum + item.chance, 0);
    replace(remaining.map(item => ({ ...item, chance: total ? 100 * item.chance / total : 100 / remaining.length })));
  }

  return <fieldset className="gallery" disabled={busy || processing}>
    <legend>Wallpapers</legend>
    <label className="field">Display
      <select value={fixed ? items.findIndex(item => item.source === fixed) : -1}
        onChange={event => update({ items, fixed: items[Number(event.target.value)]?.source || '' })}>
        <option value={-1}>Rotate on refresh</option>
        {items.map((item, i) => <option key={i} value={i}>Always show {item.name}</option>)}
      </select>
    </label>
    <p className="helper">{fixed ? 'Visitors see only the selected wallpaper.' : 'Set a percentage per visit. Other active images adjust automatically. Set 0% to hide an image.'}</p>
    <div className="gallery-actions">
      {items.length < 24 && picker()}
      {!fixed && <button onClick={() => replace(items.map(item => ({ ...item, chance: 100 / items.length })))}>Equal chances</button>}
      {available.length > 0 && items.length < 24 && <select aria-label="Restore original" value={restore} onChange={event => {
        const original = available.find(item => item.source === event.target.value);
        if (original) add(original);
        setRestore('');
      }}><option value="">Restore original…</option>{available.map(item => <option key={item.source} value={item.source}>{item.name}</option>)}</select>}
    </div>
    {processing && <p role="status">Preparing image…</p>}
    {message && <p role="alert">{message}</p>}
    {items.map((item, i) => <section className="scene-row" key={i}>
      <a href={picture(item.source)} target="_blank" rel="noreferrer" aria-label={'Preview ' + item.name}
        style={{ backgroundImage: 'url("' + picture(item.source) + '")' }}/>
      <div>
        <input className="scene-name" aria-label={'Wallpaper name ' + (i + 1)} maxLength={60} value={item.name}
          onChange={event => replace(items.map((row, j) => i === j ? { ...row, name: event.target.value } : row))}/>
        {!fixed && <label className="chance">
          <input type="range" min="0" max="100" step="0.1" disabled={items.length === 1}
            aria-label={item.name + ' probability'} value={item.chance}
            onChange={event => replace(distribute(items, i, Number(event.target.value)))}/>
          <output>{Number(item.chance.toFixed(1))}%</output>
        </label>}
        <div className="gallery-actions">{picker(i)}
          <button disabled={items.length === 1} aria-label={'Delete ' + item.name} onClick={() => remove(i)}><Trash2 size={15}/>Delete</button>
        </div>
      </div>
    </section>)}
  </fieldset>;
}
