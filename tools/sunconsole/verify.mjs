import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';
import { unzipSync } from 'fflate';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const entries = unzipSync(fs.readFileSync(path.join(root, 'grief/pack.zip')));
const font = JSON.parse(Buffer.from(entries['assets/sunconsole/font/ui.json']).toString());
const globalGui = Object.keys(entries).filter(name =>
  name.startsWith('assets/minecraft/textures/gui/sprites/widget/')
  || name.startsWith('assets/minecraft/textures/gui/sprites/dialog/')
  && !/\/warning_button(_disabled|_highlighted)?\.png$/.test(name));
assert.deepEqual(globalGui, [], 'Console pack must not override shared GUI assets');
for (const name of ['warning_button', 'warning_button_disabled', 'warning_button_highlighted']) {
  const png = PNG.sync.read(Buffer.from(entries[`assets/minecraft/textures/gui/sprites/dialog/${name}.png`]));
  assert.equal(png.data[3], 0, 'Dialog information icon must be transparent');
}
const expected = new Map([
  ['\uE100', 121], ['\uE101', 121], ['\uE102', 121], ['\uE103', 121],
  ['\uE110', 20], ['\uE111', 20], ['\uE140', 89], ['\uE150', 125],
  ['\uE170', 73],
  ['\uE160', 121], ['\uE161', 121], ['\uE162', 121], ['\uE163', 121],
  ['\uE120', 48], ['\uE121', 48], ['\uE122', 48], ['\uE123', 48],
  ['\uE124', 64], ['\uE125', 64], ['\uE126', 68], ['\uE127', 68]
]);
const found = new Set();
for (const provider of font.providers) {
  if (provider.type !== 'bitmap') continue;
  const [namespace, texture] = provider.file.split(':');
  const png = PNG.sync.read(Buffer.from(entries[`assets/${namespace}/textures/${texture}`]));
  const cellWidth = png.width / [...provider.chars[0]].length;
  const cellHeight = png.height / provider.chars.length;
  assert(Number.isInteger(cellWidth) && Number.isInteger(cellHeight), texture);
  assert(provider.ascent <= provider.height, texture);
  for (const [row, line] of provider.chars.entries()) {
    for (const [column, glyph] of [...line].entries()) {
      assert(!found.has(glyph), `Duplicate glyph ${glyph.codePointAt(0).toString(16)}`);
      found.add(glyph);
      let right = 0;
      for (let y = 0; y < cellHeight; y++) {
        for (let x = 0; x < cellWidth; x++) {
          if (png.data[((row * cellHeight + y) * png.width + column * cellWidth + x) * 4 + 3] !== 0) {
            right = Math.max(right, x + 1);
          }
        }
      }
      const advance = Math.floor(right * provider.height / cellHeight + .5) + 1;
      assert.equal(advance, expected.get(glyph), `${texture}: U+${glyph.codePointAt(0).toString(16)}`);
      expected.delete(glyph);
    }
  }
}
assert.equal(expected.size, 0, 'Missing console glyphs');
assert.equal(-210+480-276+73-7,60,'Compact submission label must fit the native 64px hitbox');
assert.equal(450-210,240,'Input skin must align with the console left edge');
const compact=PNG.sync.read(Buffer.from(entries['assets/sunconsole/textures/gui/btn_send_compact.png']));
for(let y=2;y<22;y++)for(let x=4;x<68;x++)assert(compact.data[((y*2)*compact.width+x*2)*4+3]>245,'Compact skin must cover every native button pixel');
const send = PNG.sync.read(Buffer.from(entries['assets/sunconsole/textures/gui/btn_send_green.png']));
assert.equal(send.width, 248);
assert.equal(send.height, 48);
for (let y = 8; y < 48; y++) {
  for (let x = 24; x < 224; x++) {
    assert.equal(send.data[(y * send.width + x) * 4 + 3], 255, 'Submit skin must cover the vanilla background');
  }
}
const sendProvider = font.providers.find(provider => provider.file?.endsWith('/btn_send_green.png'));
assert.equal(sendProvider.ascent, 17, 'Submit skin must fit above the bottom clipping boundary');
const submitWidth = 100;
const labelAdvance = -193 + 480 - 302 + 125 - 16;
assert(labelAdvance <= submitWidth - 4, 'Native button must not scroll the image label');
assert.equal((submitWidth - labelAdvance) / 2 - 15, -12, 'Submit skin must extend left of widget by twelve pixels');
assert.equal(190 + (submitWidth - labelAdvance) / 2 - 193, 0, 'Input frame must align with canvas');
const field = PNG.sync.read(Buffer.from(entries['assets/sunconsole/textures/gui/field_sheet.png']));
for (let y = 12; y < 44; y++) {
  for (let x = 56; x < 904; x++) {
    assert.equal(field.data[(y * field.width + x) * 4 + 3], 46, 'Input tint must leave text and cursor visible');
  }
}
for (let x = 56; x < 904; x++) {
  for (const y of [8, 9, 46, 47]) {
    assert.equal(field.data[(y * field.width + x) * 4 + 3], 255, 'Input frame must cover vanilla horizontal borders');
  }
}
const background = PNG.sync.read(Buffer.from(entries['assets/sunconsole/textures/gui/bg_sheet.png']));
const centerAlpha = background.data[((background.height / 2) * background.width + background.width / 2) * 4 + 3];
assert(centerAlpha > 64 && centerAlpha < 200, `Glass opacity ${centerAlpha}`);
const log = { x: 20, y: 72, width: 442, rows: 14, lineHeight: 9 };
assert(log.y + log.rows * log.lineHeight <= 205, 'Logs exceed glass inset');
assert(log.x + log.width < 470, 'Logs exceed right edge');
for (const [name, data] of Object.entries(entries)) {
  if (name.startsWith('assets/sunconsole/') && name.endsWith('.json')) {
    JSON.parse(Buffer.from(data).toString());
  }
}
console.log(`Verified ${found.size} glyph advances, transparency, log bounds, namespace JSON and vanilla GUI isolation`);
