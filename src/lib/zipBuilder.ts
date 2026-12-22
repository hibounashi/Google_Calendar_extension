// Minimal zero-dependency ZIP builder (STORE method + CRC32) & PNG icon generator
// Works identically in both browser and Node.js test environments.

const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i += 1) {
  let c = i;
  for (let k = 0; k < 8; k += 1) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  CRC_TABLE[i] = c >>> 0;
}

export function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i += 1) {
    crc = CRC_TABLE[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function adler32(data: Uint8Array): number {
  let s1 = 1;
  let s2 = 0;
  for (let i = 0; i < data.length; i += 1) {
    s1 = (s1 + data[i]) % 65521;
    s2 = (s2 + s1) % 65521;
  }
  return ((s2 << 16) | s1) >>> 0;
}

function writeU16(arr: Uint8Array, offset: number, val: number): void {
  arr[offset] = val & 0xff;
  arr[offset + 1] = (val >>> 8) & 0xff;
}

function writeU32(arr: Uint8Array, offset: number, val: number): void {
  arr[offset] = val & 0xff;
  arr[offset + 1] = (val >>> 8) & 0xff;
  arr[offset + 2] = (val >>> 16) & 0xff;
  arr[offset + 3] = (val >>> 24) & 0xff;
}

function writeU32BE(arr: Uint8Array, offset: number, val: number): void {
  arr[offset] = (val >>> 24) & 0xff;
  arr[offset + 1] = (val >>> 16) & 0xff;
  arr[offset + 2] = (val >>> 8) & 0xff;
  arr[offset + 3] = val & 0xff;
}

export interface ZipEntry {
  name: string;
  content: string | Uint8Array;
}

export function buildZip(entries: ZipEntry[]): Uint8Array {
  const encoder = new TextEncoder();
  const localChunks: Uint8Array[] = [];
  const centralChunks: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const dataBytes = typeof entry.content === 'string' ? encoder.encode(entry.content) : entry.content;
    const crc = crc32(dataBytes);
    const size = dataBytes.length;

    const localHeader = new Uint8Array(30 + nameBytes.length);
    writeU32(localHeader, 0, 0x04034b50); // Local file header signature
    writeU16(localHeader, 4, 20); // Version needed
    writeU16(localHeader, 6, 0x0800); // UTF-8 filename flag
    writeU16(localHeader, 8, 0); // Compression: STORE
    writeU16(localHeader, 10, 0); // Mod time
    writeU16(localHeader, 12, 0x5421); // Mod date
    writeU32(localHeader, 14, crc);
    writeU32(localHeader, 18, size);
    writeU32(localHeader, 22, size);
    writeU16(localHeader, 26, nameBytes.length);
    writeU16(localHeader, 28, 0); // Extra length
    localHeader.set(nameBytes, 30);

    localChunks.push(localHeader, dataBytes);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    writeU32(centralHeader, 0, 0x02014b50); // Central directory signature
    writeU16(centralHeader, 4, 20); // Version made by
    writeU16(centralHeader, 6, 20); // Version needed
    writeU16(centralHeader, 8, 0x0800); // UTF-8
    writeU16(centralHeader, 10, 0); // STORE
    writeU16(centralHeader, 12, 0);
    writeU16(centralHeader, 14, 0x5421);
    writeU32(centralHeader, 16, crc);
    writeU32(centralHeader, 20, size);
    writeU32(centralHeader, 24, size);
    writeU16(centralHeader, 28, nameBytes.length);
    writeU16(centralHeader, 30, 0);
    writeU16(centralHeader, 32, 0);
    writeU16(centralHeader, 34, 0);
    writeU16(centralHeader, 36, 0);
    writeU32(centralHeader, 38, 0);
    writeU32(centralHeader, 42, offset);
    centralHeader.set(nameBytes, 46);

    centralChunks.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  const centralSize = centralChunks.reduce((sum, c) => sum + c.length, 0);
  const eocd = new Uint8Array(22);
  writeU32(eocd, 0, 0x06054b50); // End of central directory
  writeU16(eocd, 4, 0);
  writeU16(eocd, 6, 0);
  writeU16(eocd, 8, entries.length);
  writeU16(eocd, 10, entries.length);
  writeU32(eocd, 12, centralSize);
  writeU32(eocd, 16, offset);
  writeU16(eocd, 20, 0);

  const totalLength = offset + centralSize + eocd.length;
  const out = new Uint8Array(totalLength);
  let pos = 0;
  for (const c of localChunks) {
    out.set(c, pos);
    pos += c.length;
  }
  for (const c of centralChunks) {
    out.set(c, pos);
    pos += c.length;
  }
  out.set(eocd, pos);
  return out;
}

function makePngChunk(type: string, data: Uint8Array): Uint8Array {
  const chunk = new Uint8Array(12 + data.length);
  writeU32BE(chunk, 0, data.length);
  for (let i = 0; i < 4; i += 1) {
    chunk[4 + i] = type.charCodeAt(i);
  }
  chunk.set(data, 8);
  const crcInput = chunk.subarray(4, 8 + data.length);
  writeU32BE(chunk, 8 + data.length, crc32(crcInput));
  return chunk;
}

/**
 * Generates a crisp RGBA PNG icon with rounded teal background and minimalist white "C" ring.
 */
export function generateChronaIconPng(size: number): Uint8Array {
  const raw = new Uint8Array(size * (1 + size * 4));
  const cx = (size - 1) / 2;
  const cy = (size - 1) / 2;
  const cornerR = size * 0.24;
  const half = size / 2;
  const outerR = size * 0.28;
  const innerR = size * 0.16;

  for (let y = 0; y < size; y += 1) {
    const rowOffset = y * (1 + size * 4);
    raw[rowOffset] = 0; // PNG filter type 0 (None)
    for (let x = 0; x < size; x += 1) {
      const px = rowOffset + 1 + x * 4;
      const dxBox = Math.max(0, Math.abs(x - cx) - (half - cornerR));
      const dyBox = Math.max(0, Math.abs(y - cy) - (half - cornerR));
      const distBox = Math.sqrt(dxBox * dxBox + dyBox * dyBox);
      if (distBox > cornerR) {
        raw[px] = 0;
        raw[px + 1] = 0;
        raw[px + 2] = 0;
        raw[px + 3] = 0;
        continue;
      }

      const alphaEdge = Math.max(0, Math.min(1, cornerR - distBox + 0.5));
      // Subtle vertical teal gradient (#0F766E -> #115E59)
      const gradT = y / Math.max(1, size - 1);
      let r = Math.round(15 + (17 - 15) * gradT);
      let g = Math.round(118 + (94 - 118) * gradT);
      let b = Math.round(110 + (89 - 110) * gradT);

      // Draw crisp white "C" ring
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dy, dx); // radians -pi..pi
      const inGap = angle > -0.58 && angle < 0.58 && dx > 0;
      if (!inGap && dist >= innerR && dist <= outerR) {
        r = 255;
        g = 255;
        b = 255;
      }

      raw[px] = r;
      raw[px + 1] = g;
      raw[px + 2] = b;
      raw[px + 3] = Math.round(alphaEdge * 255);
    }
  }

  // Wrap raw scanlines in an uncompressed zlib stream (stored deflate blocks, max 65535 bytes each)
  const blocks: Uint8Array[] = [];
  let pos = 0;
  while (pos < raw.length) {
    const chunkLen = Math.min(65535, raw.length - pos);
    const isFinal = pos + chunkLen >= raw.length ? 1 : 0;
    const block = new Uint8Array(5 + chunkLen);
    block[0] = isFinal;
    block[1] = chunkLen & 0xff;
    block[2] = (chunkLen >>> 8) & 0xff;
    const nlen = (~chunkLen) & 0xffff;
    block[3] = nlen & 0xff;
    block[4] = (nlen >>> 8) & 0xff;
    block.set(raw.subarray(pos, pos + chunkLen), 5);
    blocks.push(block);
    pos += chunkLen;
  }

  const zlibLen = 2 + blocks.reduce((s, b) => s + b.length, 0) + 4;
  const zlib = new Uint8Array(zlibLen);
  zlib[0] = 0x78;
  zlib[1] = 0x01;
  let zPos = 2;
  for (const b of blocks) {
    zlib.set(b, zPos);
    zPos += b.length;
  }
  writeU32BE(zlib, zPos, adler32(raw));

  const sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = new Uint8Array(13);
  writeU32BE(ihdr, 0, size);
  writeU32BE(ihdr, 4, size);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const ihdrChunk = makePngChunk('IHDR', ihdr);
  const idatChunk = makePngChunk('IDAT', zlib);
  const iendChunk = makePngChunk('IEND', new Uint8Array(0));

  const png = new Uint8Array(sig.length + ihdrChunk.length + idatChunk.length + iendChunk.length);
  let p = 0;
  png.set(sig, p); p += sig.length;
  png.set(ihdrChunk, p); p += ihdrChunk.length;
  png.set(idatChunk, p); p += idatChunk.length;
  png.set(iendChunk, p);
  return png;
}
