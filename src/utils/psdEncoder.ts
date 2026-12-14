/**
 * Pure TypeScript Adobe Photoshop (.psd) Binary Encoder
 * Generates genuine multi-layer 8-bit RGBA PSD files (8BPS v1) with PackBits RLE compression,
 * Pascal layer names + Unicode `luni` blocks, and merged composite image data.
 * Compatible with Adobe Photoshop, Photopea, and Adobe After Effects (Import As: Composition).
 */

export interface PsdLayerInput {
  name: string;
  left: number;
  top: number;
  width: number;
  height: number;
  rgba: Uint8ClampedArray; // length = width * height * 4
  opacity?: number; // 0..255 (default 255)
  visible?: boolean; // default true
}

export interface PsdDocumentInput {
  width: number;
  height: number;
  layers: PsdLayerInput[]; // Ordered bottom-to-top (index 0 = background)
}

/**
 * PackBits RLE encoder used by Adobe PSD specification (Compression = 1).
 */
export function packBitsEncode(row: Uint8Array): Uint8Array {
  const out: number[] = [];
  let i = 0;
  const len = row.length;

  while (i < len) {
    // Check for run of identical bytes (min 2, max 128)
    let runLen = 1;
    while (i + runLen < len && runLen < 128 && row[i + runLen] === row[i]) {
      runLen++;
    }

    if (runLen >= 3) {
      out.push((257 - runLen) & 0xff);
      out.push(row[i]);
      i += runLen;
    } else {
      // Literal run (max 128 bytes)
      const litStart = i;
      let litLen = 0;
      while (i < len && litLen < 128) {
        // Stop literal run if a 3+ repeat run starts right here
        if (
          i + 2 < len &&
          row[i] === row[i + 1] &&
          row[i] === row[i + 2]
        ) {
          break;
        }
        litLen++;
        i++;
      }
      out.push(litLen - 1);
      for (let k = 0; k < litLen; k++) {
        out.push(row[litStart + k]);
      }
    }
  }

  return new Uint8Array(out);
}

/**
 * PackBits RLE decoder (used by unit tests to verify lossless roundtrip).
 */
export function packBitsDecode(encoded: Uint8Array, expectedLength: number): Uint8Array {
  const out = new Uint8Array(expectedLength);
  let src = 0;
  let dst = 0;

  while (src < encoded.length && dst < expectedLength) {
    const header = encoded[src++];
    const signed = header > 127 ? header - 256 : header;
    if (signed >= 0) {
      const count = signed + 1;
      for (let k = 0; k < count && dst < expectedLength; k++) {
        out[dst++] = encoded[src++];
      }
    } else if (signed !== -128) {
      const count = 1 - signed;
      const val = encoded[src++];
      for (let k = 0; k < count && dst < expectedLength; k++) {
        out[dst++] = val;
      }
    }
  }

  return out;
}

class BinaryWriter {
  private chunks: Uint8Array[] = [];
  private totalLength = 0;

  writeBytes(bytes: Uint8Array): void {
    this.chunks.push(bytes);
    this.totalLength += bytes.length;
  }

  writeAscii(text: string): void {
    const arr = new Uint8Array(text.length);
    for (let i = 0; i < text.length; i++) {
      arr[i] = text.charCodeAt(i) & 0xff;
    }
    this.writeBytes(arr);
  }

  writeUint8(val: number): void {
    this.writeBytes(new Uint8Array([val & 0xff]));
  }

  writeInt16BE(val: number): void {
    const buf = new Uint8Array(2);
    new DataView(buf.buffer).setInt16(0, val, false);
    this.writeBytes(buf);
  }

  writeUint16BE(val: number): void {
    const buf = new Uint8Array(2);
    new DataView(buf.buffer).setUint16(0, val, false);
    this.writeBytes(buf);
  }

  writeInt32BE(val: number): void {
    const buf = new Uint8Array(2 * 2);
    new DataView(buf.buffer).setInt32(0, val, false);
    this.writeBytes(buf);
  }

  writeUint32BE(val: number): void {
    const buf = new Uint8Array(4);
    new DataView(buf.buffer).setUint32(0, val, false);
    this.writeBytes(buf);
  }

  writeZeros(count: number): void {
    if (count > 0) {
      this.writeBytes(new Uint8Array(count));
    }
  }

  get length(): number {
    return this.totalLength;
  }

  toUint8Array(): Uint8Array {
    const result = new Uint8Array(this.totalLength);
    let offset = 0;
    for (const chunk of this.chunks) {
      result.set(chunk, offset);
      offset += chunk.length;
    }
    return result;
  }
}

function encodeRleChannelPlane(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  channelOffset: number // 0=R, 1=G, 2=B, 3=A
): { rowByteCounts: number[]; compressedRows: Uint8Array[] } {
  const rowByteCounts: number[] = [];
  const compressedRows: Uint8Array[] = [];
  const rowBuf = new Uint8Array(width);

  for (let y = 0; y < height; y++) {
    const rowStart = y * width * 4;
    for (let x = 0; x < width; x++) {
      rowBuf[x] = rgba[rowStart + x * 4 + channelOffset];
    }
    const rle = packBitsEncode(rowBuf);
    rowByteCounts.push(rle.length);
    compressedRows.push(rle);
  }

  return { rowByteCounts, compressedRows };
}

function buildLayerExtraData(layer: PsdLayerInput): Uint8Array {
  const extra = new BinaryWriter();

  // 1. Layer mask data (4 bytes = 0)
  extra.writeUint32BE(0);
  // 2. Layer blending ranges (4 bytes = 0)
  extra.writeUint32BE(0);

  // 3. Layer name: Pascal string padded to a multiple of 4 bytes
  const asciiName = layer.name.slice(0, 255);
  extra.writeUint8(asciiName.length);
  extra.writeAscii(asciiName);
  const pascalTotal = 1 + asciiName.length;
  const padBytes = (4 - (pascalTotal % 4)) % 4;
  extra.writeZeros(padBytes);

  // 4. Unicode Layer Name ('8BIM' + 'luni') for After Effects & Photoshop fidelity
  const utf16Count = layer.name.length;
  const luniDataLen = 4 + utf16Count * 2;
  const luniPad = luniDataLen % 2 === 0 ? 0 : 1;
  extra.writeAscii('8BIM');
  extra.writeAscii('luni');
  extra.writeUint32BE(luniDataLen + luniPad);
  extra.writeUint32BE(utf16Count);
  for (let i = 0; i < utf16Count; i++) {
    extra.writeUint16BE(layer.name.charCodeAt(i));
  }
  extra.writeZeros(luniPad);

  return extra.toUint8Array();
}

/**
 * Composites layers bottom-to-top using standard Porter-Duff source-over alpha blending
 * so the PSD's merged preview image renders properly in Finder/Explorer/Preview/AE thumbnails.
 */
export function compositeLayersRgba(doc: PsdDocumentInput): Uint8ClampedArray {
  const out = new Uint8ClampedArray(doc.width * doc.height * 4);

  for (const layer of doc.layers) {
    if (layer.visible === false) continue;
    const layerOpacity = (layer.opacity ?? 255) / 255;

    for (let ly = 0; ly < layer.height; ly++) {
      const dy = layer.top + ly;
      if (dy < 0 || dy >= doc.height) continue;

      for (let lx = 0; lx < layer.width; lx++) {
        const dx = layer.left + lx;
        if (dx < 0 || dx >= doc.width) continue;

        const srcIdx = (ly * layer.width + lx) * 4;
        const dstIdx = (dy * doc.width + dx) * 4;

        const sa = (layer.rgba[srcIdx + 3] / 255) * layerOpacity;
        if (sa <= 0) continue;

        const da = out[dstIdx + 3] / 255;
        const outA = sa + da * (1 - sa);
        if (outA <= 0) continue;

        out[dstIdx] = Math.round(
          (layer.rgba[srcIdx] * sa + out[dstIdx] * da * (1 - sa)) / outA
        );
        out[dstIdx + 1] = Math.round(
          (layer.rgba[srcIdx + 1] * sa + out[dstIdx + 1] * da * (1 - sa)) / outA
        );
        out[dstIdx + 2] = Math.round(
          (layer.rgba[srcIdx + 2] * sa + out[dstIdx + 2] * da * (1 - sa)) / outA
        );
        out[dstIdx + 3] = Math.round(outA * 255);
      }
    }
  }

  return out;
}

export function encodePsd(doc: PsdDocumentInput): Uint8Array {
  const writer = new BinaryWriter();

  // 1. File Header (26 bytes)
  writer.writeAscii('8BPS');
  writer.writeUint16BE(1); // Version 1 (PSD)
  writer.writeZeros(6); // Reserved
  writer.writeUint16BE(4); // Channels: R, G, B, A
  writer.writeUint32BE(doc.height);
  writer.writeUint32BE(doc.width);
  writer.writeUint16BE(8); // 8 bits per channel
  writer.writeUint16BE(3); // Color mode: RGB

  // 2. Color Mode Data Section (empty)
  writer.writeUint32BE(0);

  // 3. Image Resources Section (empty)
  writer.writeUint32BE(0);

  // 4. Layer and Mask Information Section
  // PSD channel order in layer records: -1 (Alpha), 0 (Red), 1 (Green), 2 (Blue)
  const channelOrder: Array<{ id: number; offset: number }> = [
    { id: -1, offset: 3 },
    { id: 0, offset: 0 },
    { id: 1, offset: 1 },
    { id: 2, offset: 2 },
  ];

  const encodedLayers = doc.layers.map((layer) => {
    const planes = channelOrder.map(({ id, offset }) => {
      const encoded = encodeRleChannelPlane(layer.rgba, layer.width, layer.height, offset);
      const dataLength =
        2 + // compression type (uint16)
        layer.height * 2 + // row byte counts
        encoded.compressedRows.reduce((sum, r) => sum + r.length, 0);
      return { id, encoded, dataLength };
    });
    const extraData = buildLayerExtraData(layer);
    return { layer, planes, extraData };
  });

  const layerInfoWriter = new BinaryWriter();
  layerInfoWriter.writeInt16BE(doc.layers.length);

  // Layer records
  for (const item of encodedLayers) {
    const { layer, planes, extraData } = item;
    layerInfoWriter.writeInt32BE(layer.top);
    layerInfoWriter.writeInt32BE(layer.left);
    layerInfoWriter.writeInt32BE(layer.top + layer.height);
    layerInfoWriter.writeInt32BE(layer.left + layer.width);
    layerInfoWriter.writeUint16BE(4); // 4 channels

    for (const p of planes) {
      layerInfoWriter.writeInt16BE(p.id);
      layerInfoWriter.writeUint32BE(p.dataLength);
    }

    layerInfoWriter.writeAscii('8BIM');
    layerInfoWriter.writeAscii('norm');
    layerInfoWriter.writeUint8(layer.opacity ?? 255);
    layerInfoWriter.writeUint8(0); // clipping: base
    layerInfoWriter.writeUint8(layer.visible === false ? 2 : 0); // flags: bit 1 = hidden
    layerInfoWriter.writeUint8(0); // filler
    layerInfoWriter.writeUint32BE(extraData.length);
    layerInfoWriter.writeBytes(extraData);
  }

  // Channel image data for each layer
  for (const item of encodedLayers) {
    for (const p of item.planes) {
      layerInfoWriter.writeUint16BE(1); // Compression = 1 (PackBits RLE)
      for (const count of p.encoded.rowByteCounts) {
        layerInfoWriter.writeUint16BE(count);
      }
      for (const rowBytes of p.encoded.compressedRows) {
        layerInfoWriter.writeBytes(rowBytes);
      }
    }
  }

  // Pad layer info to even byte count per PSD spec
  if (layerInfoWriter.length % 2 !== 0) {
    layerInfoWriter.writeUint8(0);
  }

  const layerInfoBytes = layerInfoWriter.toUint8Array();
  const layerAndMaskLength =
    4 + // layerInfo length field
    layerInfoBytes.length +
    4; // global layer mask info length (0)

  writer.writeUint32BE(layerAndMaskLength);
  writer.writeUint32BE(layerInfoBytes.length);
  writer.writeBytes(layerInfoBytes);
  writer.writeUint32BE(0); // Global layer mask info

  // 5. Image Data Section (Merged Composite Image, channels in order: R, G, B, A)
  const compositeRgba = compositeLayersRgba(doc);
  writer.writeUint16BE(1); // Compression = 1 (PackBits RLE)

  const compositePlanes = [0, 1, 2, 3].map((offset) =>
    encodeRleChannelPlane(compositeRgba, doc.width, doc.height, offset)
  );

  for (const plane of compositePlanes) {
    for (const count of plane.rowByteCounts) {
      writer.writeUint16BE(count);
    }
  }
  for (const plane of compositePlanes) {
    for (const rowBytes of plane.compressedRows) {
      writer.writeBytes(rowBytes);
    }
  }

  return writer.toUint8Array();
}
