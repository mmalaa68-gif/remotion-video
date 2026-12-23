import { chromium } from 'playwright';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const DUR = 13.0;
const FPS = 60;
const SUBFRAMES = 3;
const TOTAL_SUB = Math.round(DUR * FPS * SUBFRAMES);
const htmlPath = path.resolve('experiments/raqam-showreel/index.html');

fs.mkdirSync('out/subframes', { recursive: true });
fs.mkdirSync('out/beats', { recursive: true });

const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await page.goto('file://' + htmlPath, { waitUntil: 'networkidle' });
await page.evaluate(() => {
  document.body.classList.add('render-mode');
  if (document.fonts && document.fonts.ready) return document.fonts.ready;
});

// 1) One frame per beat (for quick inspection contact sheet)
for (let b = 0; b < 26; b++) {
  const t = b * 0.5;
  await page.evaluate((sec) => window.seek(sec), t);
  await page.screenshot({ path: `out/beats/beat_${String(b).padStart(2, '0')}.png` });
}

// 2) Full 60fps x 3 subframes capture
for (let i = 0; i < TOTAL_SUB; i++) {
  const t = i / (FPS * SUBFRAMES);
  await page.evaluate((sec) => window.seek(sec), t);
  await page.screenshot({ path: `out/subframes/f_${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 });
  if (i % 180 === 0) console.log(`Rendered ${i}/${TOTAL_SUB}`);
}
await browser.close();

// 3) Contact sheet + tmix motion blur + audio mux
execSync('ffmpeg -y -pattern_type glob -i "out/beats/beat_*.png" -vf "scale=480:-1,tile=6x5" out/beats-sheet.png', { stdio: 'inherit' });
execSync(
  'ffmpeg -y -framerate 180 -i "out/subframes/f_%05d.jpg" -i out/raqam-soundtrack.wav ' +
  '-vf "tmix=frames=3:weights=\\"1 1 1\\",fps=60" ' +
  '-c:v libx264 -crf 20 -preset fast -pix_fmt yuv420p -c:a aac -b:a 160k -shortest -movflags +faststart ' +
  'out/raqam-showreel.mp4',
  { stdio: 'inherit' }
);
console.log('✅ Done: out/raqam-showreel.mp4');
