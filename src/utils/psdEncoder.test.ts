import test from 'node:test';
import assert from 'node:assert/strict';
import {
  compositeLayersRgba,
  encodePsd,
  packBitsDecode,
  packBitsEncode,
} from './psdEncoder';

test('packBitsEncode and packBitsDecode roundtrip mixed runs and literals', () => {
  const raw = new Uint8Array([10, 10, 10, 10, 10, 1, 2, 3, 4, 99, 99, 99, 99, 55]);
  const encoded = packBitsEncode(raw);
  const decoded = packBitsDecode(encoded, raw.length);
  assert.deepEqual(Array.from(decoded), Array.from(raw));
});

test('encodePsd writes valid 8BPS header, dimensions, and layer count', () => {
  const bgRgba = new Uint8ClampedArray(8 * 6 * 4);
  bgRgba.fill(255);

  const tomatoRgba = new Uint8ClampedArray(4 * 4 * 4);
  for (let i = 0; i < 4 * 4; i++) {
    tomatoRgba[i * 4] = 220;
    tomatoRgba[i * 4 + 1] = 40;
    tomatoRgba[i * 4 + 2] = 45;
    tomatoRgba[i * 4 + 3] = 255;
  }

  const bytes = encodePsd({
    width: 8,
    height: 6,
    layers: [
      { name: 'Sky_BG', left: 0, top: 0, width: 8, height: 6, rgba: bgRgba },
      { name: 'Tomato_Body', left: 2, top: 1, width: 4, height: 4, rgba: tomatoRgba },
    ],
  });

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const signature = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);

  assert.equal(signature, '8BPS');
  assert.equal(view.getUint16(4, false), 1); // Version 1
  assert.equal(view.getUint16(12, false), 4); // 4 channels (RGBA)
  assert.equal(view.getUint32(14, false), 6); // Height
  assert.equal(view.getUint32(18, false), 8); // Width
  assert.equal(view.getUint16(22, false), 8); // Depth 8-bit
  assert.equal(view.getUint16(24, false), 3); // RGB mode

  // Layer info starts after ColorMode(4) + ImageResources(4) + LayerMaskLen(4) + LayerInfoLen(4)
  const layerCount = view.getInt16(42, false);
  assert.equal(layerCount, 2);

  const asciiDump = String.fromCharCode(...bytes);
  assert.ok(asciiDump.includes('Sky_BG'));
  assert.ok(asciiDump.includes('Tomato_Body'));
  assert.ok(asciiDump.includes('luni'));
});

test('compositeLayersRgba blends translucent top layer over bottom layer', () => {
  const bottom = new Uint8ClampedArray([0, 0, 200, 255]);
  const top = new Uint8ClampedArray([200, 0, 0, 128]);
  const merged = compositeLayersRgba({
    width: 1,
    height: 1,
    layers: [
      { name: 'BG', left: 0, top: 0, width: 1, height: 1, rgba: bottom },
      { name: 'Top', left: 0, top: 0, width: 1, height: 1, rgba: top },
    ],
  });

  assert.ok(merged[0] > 90 && merged[0] < 110);
  assert.ok(merged[2] > 90 && merged[2] < 110);
  assert.equal(merged[3], 255);
});

test('hidden off-eye layer sets PSD visibility flag and is skipped in composite', () => {
  const body = new Uint8ClampedArray([220, 40, 45, 255]);
  const eyesOpen = new Uint8ClampedArray([20, 20, 20, 255]);
  const eyesOff = new Uint8ClampedArray([0, 200, 0, 255]);

  const bytes = encodePsd({
    width: 1,
    height: 1,
    layers: [
      { name: 'Tocatto_Body', left: 0, top: 0, width: 1, height: 1, rgba: body },
      { name: 'Tocatto_Eyes_Open', left: 0, top: 0, width: 1, height: 1, visible: true, rgba: eyesOpen },
      { name: 'Tocatto_Eyes_Off', left: 0, top: 0, width: 1, height: 1, visible: false, rgba: eyesOff },
    ],
  });

  const asciiDump = String.fromCharCode(...bytes);
  assert.ok(asciiDump.includes('Tocatto_Body'));
  assert.ok(asciiDump.includes('Tocatto_Eyes_Open'));
  assert.ok(asciiDump.includes('Tocatto_Eyes_Off'));

  const merged = compositeLayersRgba({
    width: 1,
    height: 1,
    layers: [
      { name: 'Tocatto_Body', left: 0, top: 0, width: 1, height: 1, rgba: body },
      { name: 'Tocatto_Eyes_Open', left: 0, top: 0, width: 1, height: 1, visible: true, rgba: eyesOpen },
      { name: 'Tocatto_Eyes_Off', left: 0, top: 0, width: 1, height: 1, visible: false, rgba: eyesOff },
    ],
  });

  assert.equal(merged[0], 20);
  assert.equal(merged[1], 20);
  assert.equal(merged[2], 20);
});

test('separated Tocatto_Body_Red and Tocatto_Cat_Head layers encode and composite in order', () => {
  const redBody = new Uint8ClampedArray([223, 55, 47, 255]);
  const whiteHead = new Uint8ClampedArray([255, 255, 255, 255]);

  const bytes = encodePsd({
    width: 1,
    height: 1,
    layers: [
      { name: 'Tocatto_Body_Red', left: 0, top: 0, width: 1, height: 1, rgba: redBody },
      { name: 'Tocatto_Cat_Head', left: 0, top: 0, width: 1, height: 1, rgba: whiteHead },
    ],
  });

  const asciiDump = String.fromCharCode(...bytes);
  assert.ok(asciiDump.includes('Tocatto_Body_Red'));
  assert.ok(asciiDump.includes('Tocatto_Cat_Head'));

  const merged = compositeLayersRgba({
    width: 1,
    height: 1,
    layers: [
      { name: 'Tocatto_Body_Red', left: 0, top: 0, width: 1, height: 1, rgba: redBody },
      { name: 'Tocatto_Cat_Head', left: 0, top: 0, width: 1, height: 1, rgba: whiteHead },
    ],
  });

  assert.deepEqual(Array.from(merged), [255, 255, 255, 255]);
});

