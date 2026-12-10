import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import { PNG } from 'pngjs';
import { unzipSync, zipSync, strToU8 } from 'fflate';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const packPath = path.join(root, 'grief/pack.zip');
const entries = unzipSync(fs.readFileSync(packPath));
const vanillaOverrides = [
  'assets/minecraft/textures/gui/sprites/dialog/warning_button.png',
  'assets/minecraft/textures/gui/sprites/dialog/warning_button_disabled.png',
  'assets/minecraft/textures/gui/sprites/dialog/warning_button_highlighted.png',
  ...['button', 'button_highlighted', 'text_field', 'text_field_highlighted'].flatMap(name => [
    `assets/minecraft/textures/gui/sprites/widget/${name}.png`,
    `assets/minecraft/textures/gui/sprites/widget/${name}.png.mcmeta`
  ]),
  ...[63, 69, 75, 84, 88, 97].map(version => `compat_${version}/assets/minecraft/shaders/core/gui.fsh`)
];
for (const name of vanillaOverrides) delete entries[name];
const sourceDir = path.join(root, 'tools/sunconsole/svg');
fs.mkdirSync(sourceDir, { recursive: true });
const atlas = PNG.sync.read(Buffer.from(entries['assets/sunconsole/textures/font/text.png']));
const textProvider = JSON.parse(Buffer.from(entries['assets/sunconsole/font/text.json']).toString()).providers[1];
const glyphs = new Map();
for (const [row, chars] of textProvider.chars.entries()) {
  for (const [column, char] of [...chars].entries()) {
    if (char === '\0') continue;
    const pixels = [];
    let right = 0;
    for (let y = 0; y < 12; y++) {
      for (let x = 0; x < 9; x++) {
        const alpha = atlas.data[((row * 12 + y) * atlas.width + column * 9 + x) * 4 + 3];
        if (!alpha) continue;
        right = Math.max(right, x + 1);
        pixels.push(`M${x} ${y}h1v1h-1z`);
      }
    }
    glyphs.set(char, { path: pixels.join(''), right });
  }
}

function pixelText(text, x, y, height = 10, centered = false, color = '#f2f6ff') {
  const scale = height / 12;
  const advance = char => char === ' ' ? 4 : Math.floor((glyphs.get(char)?.right ?? 5) * scale + 0.5) + 1;
  const width = [...text].reduce((sum, char) => sum + advance(char), 0);
  let cursor = centered ? x - width / 2 : x;
  return [...text].map(char => {
    const glyph = glyphs.get(char);
    const shape = glyph ? `<path d="${glyph.path}" transform="translate(${cursor},${y}) scale(${scale})" fill="${color}"/>` : '';
    cursor += advance(char);
    return shape;
  }).join('');
}

const defs = `<defs>
  <linearGradient id="glass" x1="0" y1="0" x2="0.2" y2="1" gradientUnits="objectBoundingBox">
    <stop stop-color="#dce7ff" stop-opacity=".22"/><stop offset=".13" stop-color="#151b2a" stop-opacity=".51"/>
    <stop offset=".66" stop-color="#080c18" stop-opacity=".43"/><stop offset="1" stop-color="#becbdf" stop-opacity=".12"/>
  </linearGradient>
  <linearGradient id="edge" x1="0" y1="0" x2=".75" y2="1">
    <stop stop-color="#f5f8ff" stop-opacity=".88"/><stop offset=".18" stop-color="#e1eaff" stop-opacity=".4"/>
    <stop offset=".5" stop-color="#b9c9e6" stop-opacity=".13"/><stop offset=".8" stop-color="#eff5ff" stop-opacity=".38"/>
    <stop offset="1" stop-color="#f1f5ff" stop-opacity=".65"/>
  </linearGradient>
  <linearGradient id="well" x1="0" y1="0" x2=".1" y2="1">
    <stop stop-color="#dce9ff" stop-opacity=".14"/><stop offset=".2" stop-color="#0a0f1b" stop-opacity=".2"/>
    <stop offset="1" stop-color="#060b15" stop-opacity=".3"/>
  </linearGradient>
  <linearGradient id="active" x1="0" y1="0" x2="0" y2="1">
    <stop stop-color="#d9f3ff" stop-opacity=".3"/><stop offset=".5" stop-color="#4f7695" stop-opacity=".2"/>
    <stop offset="1" stop-color="#b7d7e8" stop-opacity=".14"/>
  </linearGradient>
  <linearGradient id="green" x1="0" y1="0" x2=".2" y2="1">
    <stop stop-color="#baffcf" stop-opacity=".75"/><stop offset=".16" stop-color="#53e47a" stop-opacity=".68"/>
    <stop offset=".7" stop-color="#2bb850" stop-opacity=".6"/><stop offset="1" stop-color="#9df8b3" stop-opacity=".65"/>
  </linearGradient>
</defs>`;

function saveSvg(name, width, height, content, scale = 2) {
  const marker = name === 'bg_sheet' ? '' : `<rect x="${width - .5}" y="${height - .5}" width=".5" height=".5" fill="white" fill-opacity=".01"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${defs}${content}${marker}</svg>`;
  fs.writeFileSync(path.join(sourceDir, `${name}.svg`), svg);
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: width * scale } }).render().asPng();
  entries[`assets/sunconsole/textures/gui/${name}.png`] = png;
}

saveSvg('bg_sheet', 480, 216, `
  <rect x=".5" y=".5" width="479" height="215" rx="12" fill="url(#glass)" stroke="url(#edge)"/>
  <rect x="1.7" y="1.7" width="476.6" height="212.6" rx="10.8" fill="none" stroke="#e9efff" stroke-opacity=".09" stroke-width=".65"/>
  <path d="M10 30.5H470" fill="none" stroke="#d4dded" stroke-opacity=".34" stroke-width=".65"/>
  <path d="M10 31.3H470" fill="none" stroke="#080d19" stroke-opacity=".25" stroke-width=".65"/>
  <rect x="9.5" y="65.5" width="461" height="140" rx="10" fill="url(#well)" stroke="url(#edge)" stroke-width=".8"/>
  <rect x="10.7" y="66.7" width="458.6" height="137.6" rx="8.8" fill="none" stroke="#e5edff" stroke-opacity=".07" stroke-width=".65"/>
`);

saveSvg('title', 88, 16, `
  <path d="m1.5 3.5 5 4.5-5 4.5M9.5 12.5h6" fill="none" stroke="#eaf3ff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  ${pixelText('Консоль', 22, 0, 14)}
`);
saveSvg('close_x', 19, 18, `
  <circle cx="9" cy="8.5" r="6.4" fill="url(#glass)" stroke="url(#edge)" stroke-width=".7"/>
  <path d="m6.8 6.3 4.4 4.4m0-4.4-4.4 4.4" stroke="#e4ecfa" stroke-width=".9" stroke-linecap="round"/>
`);
saveSvg('minimize', 19, 18, `
  <rect x="2.6" y="2.1" width="12.8" height="12.8" rx="6.4" fill="url(#glass)" stroke="url(#edge)" stroke-width=".7"/>
  <path d="M6 9h6" stroke="#e4ecfa" stroke-width=".9" stroke-linecap="round"/>
`);

const tabs = [['all', 'Все', 48], ['chat', 'Чат', 48], ['console', 'Консоль', 64], ['commands', 'Команды', 68]];
for (const [name, caption, advance] of tabs) {
  for (const active of [false, true]) {
    const width = advance - 1;
    saveSvg(`tab_${name}_${active ? 'on' : 'off'}`, width, 18, `
      <rect x=".5" y=".5" width="${width - 1}" height="17" rx="8.5" fill="url(#${active ? 'active' : 'glass'})" stroke="url(#edge)" stroke-width=".8"/>
      ${pixelText(caption, width / 2, 4, 10, true, active ? '#f5fbff' : '#d4ddea')}
    `);
  }
}
saveSvg('btn_send_green', 124, 24, `
  <rect width="124" height="24" rx="12" fill="#1b2737"/>
  <rect x=".5" y=".5" width="123" height="23" rx="11.5" fill="url(#active)" stroke="url(#edge)" stroke-width=".8"/>
  ${pixelText('Отправить', 62, 7, 10, true, '#f2f8ff')}
`);
saveSvg('field_sheet', 480, 64, `
  <defs><mask id="input_aperture"><rect width="480" height="28" fill="white"/><rect x="12" y="6" width="456" height="16" fill="black"/></mask></defs>
  <g mask="url(#input_aperture)">
    <rect x=".5" y=".5" width="479" height="27" rx="13.5" fill="#1b2737"/>
    <rect x=".5" y=".5" width="479" height="27" rx="13.5" fill="url(#glass)" stroke="url(#edge)" stroke-width=".8"/>
  </g>
  <rect x="12" y="6" width="456" height="16" fill="#87c3ff" fill-opacity=".2"/>
`);

const uiPath = 'assets/sunconsole/font/ui.json';
const ui = JSON.parse(Buffer.from(entries[uiPath]).toString());
for (const provider of ui.providers) {
  if (provider.type !== 'bitmap' || provider.file.endsWith('bg_sheet.png')) continue;
  provider.ascent = provider.file.includes('field_sheet') ? 47 : provider.file.includes('send') ? 17 : provider.file.includes('tab_') || provider.file.includes('close_') || provider.file.includes('minimize') ? 7 : 12;
  provider.height = provider.file.includes('field_sheet') ? 64 : provider.file.includes('tab_') ? 18 : provider.file.includes('title') ? 16 : provider.file.includes('send') ? 24 : 18;
}
ui.providers.push({ type: 'bitmap', file: 'sunconsole:gui/minimize.png', height: 18, ascent: 7, chars: ['\uE111'] });
ui.providers.push({ type: 'bitmap', file: 'sunconsole:gui/field_sheet.png', height: 64, ascent: 47, chars: ['\uE160\uE161\uE162\uE163'] });
ui.providers = ui.providers.filter((p, index, list) => !p.file || index === list.findIndex(q => q.file === p.file));
entries[uiPath] = strToU8(JSON.stringify(ui, null, 2));

const fixture = { canvas_width: 480, canvas_height: 216, row_height: 9, log_top: 72, log_rows: 14, tab_advances: [48, 48, 64, 68] };
entries['assets/sunconsole/layout.json'] = strToU8(JSON.stringify(fixture, null, 2));
const archive = Object.fromEntries(Object.keys(entries).sort().map(name => [name, [entries[name], { mtime: new Date('2026-01-01T00:00:00Z') }]]));
fs.writeFileSync(packPath, zipSync(archive, { level: 6 }));
console.log(`Built ${packPath}`);
