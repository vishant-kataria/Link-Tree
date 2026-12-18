import { basePath } from './site-path';

export type Scene = { name: string; source: string; chance: number };
export type Gallery = { items: Scene[]; fixed: string };

const names = {
  spring: 'Spring hills', rain: 'Rainy study', train: 'Midnight train',
  coast: 'Seaside railway', tokyo: 'Tokyo at night', snow: 'Snowy cabin',
  summer: 'Summer fields', books: 'Bookstore',
};

export const originals = Object.entries(names).map(([source, name]) => ({
  name, source, chance: 12.5,
}));

export const defaultGallery: Gallery = { items: originals, fixed: '' };

export function picture(source: string) {
  if (source.startsWith('data:')) return source;
  return source.startsWith('upload-')
    ? basePath + '/api/wallpaper?id=' + source
    : basePath + '/scenes/' + source + '.webp';
}

export function distribute(items: Scene[], index: number, chance: number) {
  if (items.length === 1) return [{ ...items[0], chance: 100 }];
  const rest = items.filter((_, i) => i !== index);
  const sum = rest.reduce((total, item) => total + item.chance, 0);
  return items.map((item, i) => ({
    ...item,
    chance: i === index ? chance : (100 - chance) * (sum ? item.chance / sum : 1 / rest.length),
  }));
}

export function choose(items: Scene[]) {
  let draw = Math.random() * items.reduce((sum, item) => sum + item.chance, 0);
  for (const item of items) {
    draw -= item.chance;
    if (draw < 0) return item;
  }
  return items[items.length - 1];
}

export const uploadId = /^upload-[a-f0-9]{64}$/;
