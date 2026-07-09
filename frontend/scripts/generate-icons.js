const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const publicDir = path.join(__dirname, '..', 'public');

async function generateIcon(size) {
  const svg = `
    <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#FF0080"/>
          <stop offset="50%" style="stop-color:#7928CA"/>
          <stop offset="100%" style="stop-color:#050005"/>
        </linearGradient>
      </defs>
      <rect width="${size}" height="${size}" rx="${size * 0.2}" fill="url(#bg)"/>
      <text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle"
            font-family="system-ui, sans-serif" font-weight="bold"
            font-size="${size * 0.45}" fill="white">N</text>
    </svg>
  `;

  await sharp(Buffer.from(svg))
    .resize(size, size)
    .png()
    .toFile(path.join(publicDir, `icon-${size}.png`));

  console.log(`Generated icon-${size}.png`);
}

async function main() {
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }
  await generateIcon(192);
  await generateIcon(512);
  console.log('Done.');
}

main().catch(console.error);
