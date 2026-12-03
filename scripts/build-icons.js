// Regenerates src/icons.js from assets/*.svg. Run: npm run icons
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'assets');
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.svg')).sort();
let out = '// Generated from assets/*.svg (Figma exports). Rendered with SvgXml from react-native-svg.\n'
  + '// Regenerate after changing an SVG: npm run icons\nexport const ICONS = {\n';
for (const f of files) {
  const xml = fs.readFileSync(path.join(dir, f), 'utf8')
    .replace(/ style="[^"]*"/g, '')
    .replace(/ overflow="visible"/g, '')
    .trim();
  out += `  '${f.slice(0, -4)}': \`${xml}\`,\n`;
}
fs.writeFileSync(path.join(__dirname, '..', 'src', 'icons.js'), `${out}};\n`);
console.log(`src/icons.js: ${files.length} icons`);
