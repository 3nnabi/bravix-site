// يحضّر الأصول من مجلد برافيكس الأصلي (G:\Bravix) إلى المشروع:
// الخطوط woff2، اللوجو، الفافيكون، صورة المشاركة، وصور الأعمال.
// التشغيل: npm run assets   (أو: node scripts/prepare-assets.mjs "D:\path\to\Bravix")
import sharp from 'sharp';
import { compress } from 'wawoff2';
import { readFile, writeFile, mkdir, copyFile, access } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const SRC = process.argv[2] || 'G:\\Bravix';
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const out = (...p) => join(ROOT, ...p);
const src = (...p) => join(SRC, ...p);
const ensure = (f) => mkdir(dirname(f), { recursive: true });
const exists = (f) => access(f).then(() => true, () => false);

// ---------- 1) الخطوط ----------
const FONT_DIR = join(homedir(), 'AppData', 'Local', 'Microsoft', 'Windows', 'Fonts');
const fonts = [
  ['hacen-tunisia.ttf', 'hacen-tunisia.woff2'],
  ['hacen-tunisia-bd.ttf', 'hacen-tunisia-bd.woff2'],
  ['Poppins-Bold.ttf', 'poppins-bold.woff2'],
];
for (const [from, to] of fonts) {
  const f = join(FONT_DIR, from);
  if (!(await exists(f))) { console.warn('⚠ خط غير موجود:', f); continue; }
  const woff2 = await compress(await readFile(f));
  const dest = out('public', 'fonts', to);
  await ensure(dest); await writeFile(dest, woff2);
  console.log('✓ font', to);
}

// ---------- 2) اللوجو ----------
const logoNavy = src('LOGO', 'Untitled-1LOGO.png');
const logoWhite = src('LOGO', 'logo white.png');
for (const [file, name] of [[logoNavy, 'logo'], [logoWhite, 'logo-white']]) {
  const trimmed = sharp(file).trim({ threshold: 1 });
  await ensure(out('public', 'x'));
  await trimmed.clone().resize({ height: 240 }).webp({ quality: 92, alphaQuality: 100 }).toFile(out('public', `${name}.webp`));
  await trimmed.clone().resize({ height: 240 }).png({ compressionLevel: 9 }).toFile(out('public', `${name}.png`));
  console.log('✓ logo', name);
}

// أيقونة اللوجو فقط (بدون الكلمة) للفافيكون: الجزء العلوي من الملف الأصلي
const iconCrop = await sharp(logoNavy).extract({ left: 300, top: 180, width: 500, height: 470 }).png().toBuffer();
const iconBuf = await sharp(iconCrop).trim({ threshold: 1 }).png().toBuffer();
const iconSquare = async (size, bg) => {
  const pad = Math.round(size * 0.12);
  const inner = await sharp(iconBuf).resize(size - pad * 2, size - pad * 2, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: bg } })
    .composite([{ input: inner, gravity: 'center' }]).png();
};
const WHITE = { r: 255, g: 255, b: 255, alpha: 1 };
const CLEAR = { r: 0, g: 0, b: 0, alpha: 0 };
await (await iconSquare(32, CLEAR)).toFile(out('public', 'favicon-32.png'));
await (await iconSquare(180, WHITE)).toFile(out('public', 'apple-touch-icon.png'));
await (await iconSquare(192, WHITE)).toFile(out('public', 'icon-192.png'));
await (await iconSquare(512, WHITE)).toFile(out('public', 'icon-512.png'));
await ensure(out('src', 'assets', 'brand', 'mark.webp'));
await sharp(iconBuf).resize(200, 200, { fit: 'contain', background: CLEAR }).webp({ quality: 90 }).toFile(out('src', 'assets', 'brand', 'mark.webp'));
console.log('✓ favicons');

// ---------- 3) صورة المشاركة og-image 1200×630 ----------
{
  const W = 1200, H = 630;
  const lines = Array.from({ length: 6 }, (_, i) =>
    `<rect x="${760 - i * 40}" y="${70 + i * 22}" width="${440 + i * 40}" height="8" rx="4" fill="#DE834D"/>`).join('');
  const grid = Array.from({ length: 13 }, (_, i) => `<line x1="${i * 100}" y1="${H}" x2="${600 + (i * 100 - 600) * 0.35}" y2="330" stroke="#4A5169" stroke-width="1.5" opacity=".55"/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <rect width="100%" height="100%" fill="#2D3243"/>
    ${grid}
    ${[0, 1, 2, 3].map(i => `<line x1="0" x2="${W}" y1="${360 + i * i * 28}" y2="${360 + i * i * 28}" stroke="#4A5169" stroke-width="1.5" opacity=".5"/>`).join('')}
    <circle cx="70" cy="560" r="150" fill="#DE834D"/>
    <circle cx="1130" cy="40" r="26" fill="none" stroke="#DE834D" stroke-width="6"/>
    ${lines}
  </svg>`;
  const logo = await sharp(logoWhite).trim({ threshold: 1 }).resize({ height: 400 }).toBuffer();
  await sharp(Buffer.from(svg)).composite([{ input: logo, gravity: 'center' }]).png().toFile(out('public', 'og-image.png'));
  console.log('✓ og-image');
}

// ---------- 4) صور الأعمال ----------
// [المصدر, الاسم الجديد, أقصى عرض]
const works = [
  ['هوية/New folder/25.png', 'identity-mug', 1800],
  ['هوية/New folder/27.png', 'identity-box', 1800],
  ['هوية/Mockup12.png', 'identity-cap', 1800],
  ['هوية/Mockup.png', 'identity-emboss', 1800],
  ['هوية/New folder/Cover.png', 'identity-guide-cover', 1800],
  ['هوية/New folder/13.png', 'identity-guide-colors', 1800],
  ['هوية/New folder/23.png', 'identity-guide-elements', 1800],
  ['هوية/New folder/28.png', 'print-letterhead', 1800],
  ['هوية/Mini Tag Mockup.png', 'print-tag', 1800],
  ['ديزاينز/zord.jpg', 'product-pc-ad', 1080],
  ['ديزاينز/الانطلاقة!!!!.jpg', 'social-launch', 1080],
  ['ديزاينز/خليها علينا copy.jpg', 'social-content', 1080],
  ['ديزاينز/مصمم copy.jpg', 'social-designer', 1080],
  ['ديزاينز/222.png', 'social-social-media', 1080],
  ['ديزاينز/Artboard 1.png', 'social-professional', 1080],
  ['ديزاينز/خدماتنا.jpg', 'social-services', 1080],
  ['ديزاينز/باقات1.jpg', 'social-packages', 1080],
  ['ديزاينز/جمعة 1.jpg', 'social-friday', 1080],
  ['ديزاينز/عام هجري copy.jpg', 'social-hijri', 1080],
  ['هوية/1.png', 'social-identity-howto', 1080],
];
for (const [from, name, w] of works) {
  const f = src(...from.split('/'));
  if (!(await exists(f))) { console.warn('⚠ صورة غير موجودة:', f); continue; }
  const dest = out('src', 'assets', 'portfolio', `${name}.jpg`);
  await ensure(dest);
  await sharp(f).flatten({ background: '#ffffff' }).resize({ width: w, withoutEnlargement: true }).jpeg({ quality: 86, mozjpeg: true }).toFile(dest);
  console.log('✓ work', name);
}

// فيديو العرض
{
  const v = src('عرض برافيكس1.mp4');
  if (await exists(v)) {
    const dest = out('public', 'media', 'bravix-reel.mp4');
    await ensure(dest); await copyFile(v, dest);
    console.log('✓ video');
  }
}

// صورتا قبل/بعد مؤقتتان (placeholder) حتى تتوفر صور منتج حقيقية
for (const [name, label, bg, fg] of [['before', 'قبل', '#cfd2da', '#545B70'], ['after', 'بعد', '#2D3243', '#DE834D']]) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900">
    <rect width="100%" height="100%" fill="${bg}"/>
    <rect x="40" y="40" width="1120" height="820" rx="24" fill="none" stroke="${fg}" stroke-width="4" stroke-dasharray="18 14"/>
    <text x="600" y="430" font-family="Arial" font-size="64" font-weight="700" fill="${fg}" text-anchor="middle">${name.toUpperCase()}</text>
    <text x="600" y="510" font-family="Arial" font-size="30" fill="${fg}" text-anchor="middle">placeholder — 1200 x 900</text>
  </svg>`;
  const dest = out('src', 'assets', 'portfolio', `ba-${name}.jpg`);
  await sharp(Buffer.from(svg)).jpeg({ quality: 80 }).toFile(dest);
}
console.log('✓ before/after placeholders');
