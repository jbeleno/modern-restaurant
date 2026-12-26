// Genera src/photos/generated/ (AVIF y WebP por ancho) y su índice a partir de photos/.
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SOURCE = 'photos';
const OUTPUT = 'src/photos/generated';
const WIDTHS = [320, 480, 720, 1080, 1440];
const FORMATS = {
  avif: { quality: 50, effort: 4 },
  webp: { quality: 72, effort: 6 },
};

await rm(OUTPUT, { recursive: true, force: true });
await mkdir(OUTPUT, { recursive: true });

const index = {};
for (const file of (await readdir(SOURCE)).toSorted()) {
  const name = path.parse(file).name;
  const image = sharp(path.join(SOURCE, file)).rotate();
  const { width, height } = await image.metadata();
  const widths = [...WIDTHS.filter(w => w < width * 0.9), Math.min(width, WIDTHS.at(-1))];

  for (const w of widths) {
    for (const [format, options] of Object.entries(FORMATS)) {
      await image
        .clone()
        .resize(w)
        .toFormat(format, options)
        .toFile(path.join(OUTPUT, `${name}-${w}.${format}`));
    }
  }
  index[name] = { width, height, widths };
}

await writeFile('src/photos/index.json', `${JSON.stringify(index, null, 2)}\n`);
