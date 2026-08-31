import puppeteer from 'puppeteer';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const htmlPath = resolve(__dirname, '../public/hvac-revenue-leak-audit.html');
const pdfPath  = resolve(__dirname, '../public/hvac-revenue-leak-audit.pdf');

const html = readFileSync(htmlPath, 'utf8');

const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
const page    = await browser.newPage();

await page.setContent(html, { waitUntil: 'networkidle0' });

await page.emulateMediaType('print');

await page.pdf({
  path: pdfPath,
  format: 'Letter',
  printBackground: true,
  margin: { top: 0, right: 0, bottom: 0, left: 0 },
});

await browser.close();

console.log(`PDF generated: ${pdfPath}`);
