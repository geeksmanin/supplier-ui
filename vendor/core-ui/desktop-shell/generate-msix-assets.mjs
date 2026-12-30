#!/usr/bin/env node
/**
 * Zero-dependency MSIX Windows Store asset generator.
 * Decodes an RGBA/RGB/Indexed PNG and produces all required Microsoft Store
 * MSIX assets including unplated & light-unplated Square44x44Logo variants
 * and a properly centered (non-stretched) Wide310x150Logo.
 *
 * Usage: node generate-msix-assets.mjs <source-logo.png> [output-assets-dir]
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const PNG_SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

// Precompute CRC32 table for PNG chunk encoding
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function decodePng(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.length < 8 || !buf.subarray(0, 8).equals(PNG_SIG)) {
    throw new Error(`Not a valid PNG file: ${filePath}`);
  }

  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let interlace = 0;
  let palette = null;
  let trns = null;
  const idatChunks = [];

  while (offset + 8 <= buf.length) {
    const length = buf.readUInt32BE(offset);
    const type = buf.subarray(offset + 4, offset + 8).toString('ascii');
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    if (dataEnd + 4 > buf.length) break;
    const data = buf.subarray(dataStart, dataEnd);

    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
      interlace = data[12];
    } else if (type === 'PLTE') {
      palette = data;
    } else if (type === 'tRNS') {
      trns = data;
    } else if (type === 'IDAT') {
      idatChunks.push(data);
    } else if (type === 'IEND') {
      break;
    }
    offset = dataEnd + 4;
  }

  if (bitDepth !== 8) {
    throw new Error(`Unsupported PNG bitDepth=${bitDepth} in ${filePath} (expected 8)`);
  }
  if (interlace !== 0) {
    throw new Error(`Interlaced PNGs are not supported: ${filePath}`);
  }

  const channelsMap = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };
  const bpp = channelsMap[colorType];
  if (!bpp) {
    throw new Error(`Unsupported PNG colorType=${colorType} in ${filePath}`);
  }

  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const stride = width * bpp;
  const unfiltered = new Uint8Array(height * stride);

  for (let y = 0; y < height; y++) {
    const filterType = raw[y * (stride + 1)];
    const rowIn = y * (stride + 1) + 1;
    const rowOut = y * stride;

    for (let x = 0; x < stride; x++) {
      const val = raw[rowIn + x];
      const a = x >= bpp ? unfiltered[rowOut + x - bpp] : 0;
      const b = y > 0 ? unfiltered[rowOut - stride + x] : 0;
      const c = y > 0 && x >= bpp ? unfiltered[rowOut - stride + x - bpp] : 0;

      let recon = val;
      if (filterType === 1) recon = val + a;
      else if (filterType === 2) recon = val + b;
      else if (filterType === 3) recon = val + ((a + b) >> 1);
      else if (filterType === 4) recon = val + paethPredictor(a, b, c);
      else if (filterType !== 0) {
        throw new Error(`Unknown PNG filter type ${filterType}`);
      }
      unfiltered[rowOut + x] = recon & 0xff;
    }
  }

  const rgba = new Uint8Array(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const dst = i * 4;
    if (colorType === 6) {
      rgba[dst] = unfiltered[dst];
      rgba[dst + 1] = unfiltered[dst + 1];
      rgba[dst + 2] = unfiltered[dst + 2];
      rgba[dst + 3] = unfiltered[dst + 3];
    } else if (colorType === 2) {
      const s = i * 3;
      rgba[dst] = unfiltered[s];
      rgba[dst + 1] = unfiltered[s + 1];
      rgba[dst + 2] = unfiltered[s + 2];
      rgba[dst + 3] = 255;
    } else if (colorType === 3) {
      const idx = unfiltered[i];
      rgba[dst] = palette ? palette[idx * 3] : 0;
      rgba[dst + 1] = palette ? palette[idx * 3 + 1] : 0;
      rgba[dst + 2] = palette ? palette[idx * 3 + 2] : 0;
      rgba[dst + 3] = trns && idx < trns.length ? trns[idx] : 255;
    } else if (colorType === 4) {
      const s = i * 2;
      const g = unfiltered[s];
      rgba[dst] = g;
      rgba[dst + 1] = g;
      rgba[dst + 2] = g;
      rgba[dst + 3] = unfiltered[s + 1];
    } else if (colorType === 0) {
      const g = unfiltered[i];
      rgba[dst] = g;
      rgba[dst + 1] = g;
      rgba[dst + 2] = g;
      rgba[dst + 3] = 255;
    }
  }

  return { width, height, rgba };
}

function makeChunk(type, data) {
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc(height * (stride + 1));
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // Filter: None
    Buffer.from(rgba.buffer, rgba.byteOffset + y * stride, stride).copy(
      raw,
      y * (stride + 1) + 1
    );
  }

  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    PNG_SIG,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

/**
 * Renders the source RGBA image centered inside a transparent (dstW x dstH) canvas
 * using premultiplied-alpha area averaging so edges stay crisp at small sizes.
 */
function renderCentered(src, dstW, dstH, paddingRatio = 0.06) {
  const maxW = Math.max(1, Math.round(dstW * (1 - 2 * paddingRatio)));
  const maxH = Math.max(1, Math.round(dstH * (1 - 2 * paddingRatio)));
  const scale = Math.min(maxW / src.width, maxH / src.height);
  const drawW = Math.max(1, Math.round(src.width * scale));
  const drawH = Math.max(1, Math.round(src.height * scale));
  const offsetX = Math.floor((dstW - drawW) / 2);
  const offsetY = Math.floor((dstH - drawH) / 2);

  const out = new Uint8Array(dstW * dstH * 4);
  const scaleX = src.width / drawW;
  const scaleY = src.height / drawH;

  for (let dy = 0; dy < drawH; dy++) {
    const sy0 = dy * scaleY;
    const sy1 = (dy + 1) * scaleY;
    const iy0 = Math.floor(sy0);
    const iy1 = Math.min(src.height - 1, Math.floor(sy1));

    for (let dx = 0; dx < drawW; dx++) {
      const sx0 = dx * scaleX;
      const sx1 = (dx + 1) * scaleX;
      const ix0 = Math.floor(sx0);
      const ix1 = Math.min(src.width - 1, Math.floor(sx1));

      let pr = 0;
      let pg = 0;
      let pb = 0;
      let pa = 0;
      let totalWeight = 0;

      for (let sy = iy0; sy <= iy1; sy++) {
        const wy = Math.min(sy + 1, sy1) - Math.max(sy, sy0);
        if (wy <= 0) continue;
        for (let sx = ix0; sx <= ix1; sx++) {
          const wx = Math.min(sx + 1, sx1) - Math.max(sx, sx0);
          if (wx <= 0) continue;
          const w = wx * wy;
          const sIdx = (sy * src.width + sx) * 4;
          const a = src.rgba[sIdx + 3] / 255;
          pr += src.rgba[sIdx] * a * w;
          pg += src.rgba[sIdx + 1] * a * w;
          pb += src.rgba[sIdx + 2] * a * w;
          pa += a * w;
          totalWeight += w;
        }
      }

      const dIdx = ((offsetY + dy) * dstW + (offsetX + dx)) * 4;
      if (totalWeight > 0 && pa > 0) {
        const alpha = pa / totalWeight;
        out[dIdx] = Math.min(255, Math.round(pr / pa));
        out[dIdx + 1] = Math.min(255, Math.round(pg / pa));
        out[dIdx + 2] = Math.min(255, Math.round(pb / pa));
        out[dIdx + 3] = Math.min(255, Math.round(alpha * 255));
      }
    }
  }

  return encodePng(dstW, dstH, out);
}

const [, , srcArg, outArg] = process.argv;
if (!srcArg) {
  console.error('Usage: node generate-msix-assets.mjs <source-logo.png> [output-assets-dir]');
  process.exit(1);
}

const srcPath = path.resolve(process.cwd(), srcArg);
const outDir = path.resolve(process.cwd(), outArg || 'src-tauri/msix/Assets');
fs.mkdirSync(outDir, { recursive: true });

const src = decodePng(srcPath);

const targets = [
  // Base manifest icons
  { name: 'StoreLogo.png', w: 50, h: 50, pad: 0.06 },
  { name: 'StoreLogo.scale-100.png', w: 50, h: 50, pad: 0.06 },
  { name: 'StoreLogo.scale-200.png', w: 100, h: 100, pad: 0.06 },
  { name: 'StoreLogo.scale-400.png', w: 200, h: 200, pad: 0.06 },

  { name: 'Square150x150Logo.png', w: 150, h: 150, pad: 0.12 },
  { name: 'Square150x150Logo.scale-100.png', w: 150, h: 150, pad: 0.12 },
  { name: 'Square150x150Logo.scale-200.png', w: 300, h: 300, pad: 0.12 },

  { name: 'Wide310x150Logo.png', w: 310, h: 150, pad: 0.12 },
  { name: 'Wide310x150Logo.scale-100.png', w: 310, h: 150, pad: 0.12 },
  { name: 'Wide310x150Logo.scale-200.png', w: 620, h: 300, pad: 0.12 },

  { name: 'Square44x44Logo.png', w: 44, h: 44, pad: 0.04 },
  { name: 'Square44x44Logo.scale-100.png', w: 44, h: 44, pad: 0.04 },
  { name: 'Square44x44Logo.scale-200.png', w: 88, h: 88, pad: 0.04 },
];

// Unplated + light-unplated target sizes prevent Windows 10/11 from drawing a solid tile plate
for (const size of [16, 24, 32, 48, 256]) {
  targets.push({ name: `Square44x44Logo.targetsize-${size}.png`, w: size, h: size, pad: 0.04 });
  targets.push({
    name: `Square44x44Logo.targetsize-${size}_altform-unplated.png`,
    w: size,
    h: size,
    pad: 0.04,
  });
  targets.push({
    name: `Square44x44Logo.targetsize-${size}_altform-lightunplated.png`,
    w: size,
    h: size,
    pad: 0.04,
  });
}

for (const t of targets) {
  const pngBuf = renderCentered(src, t.w, t.h, t.pad);
  fs.writeFileSync(path.join(outDir, t.name), pngBuf);
}

console.log(`Generated ${targets.length} MSIX assets from ${path.basename(srcPath)} -> ${outDir}`);
