import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const kit = readFileSync(join(root, 'drive-world/src/build-vallejo-estate-kit.ts'), 'utf8');

const need = [
  'HERO_VALLEJO_ESTATE',
  'vallejo-estate-string-',
  'vallejo-hero-sign',
  'registerShopSignEmissive',
  'registerWindowEmissive',
  'vallejo-harbor-hero-light'
];

for (const token of need) {
  if (!kit.includes(token)) {
    console.error(`check-hero-district-vallejo: missing ${token}`);
    process.exit(1);
  }
}

const taco = readFileSync(join(root, 'drive-world/src/build-taco-trucks.ts'), 'utf8');
if (!taco.includes('registerShopSignEmissive')) {
  console.error('check-hero-district-vallejo: taco trucks not on night emissive');
  process.exit(1);
}

console.log('check-hero-district-vallejo: ok');