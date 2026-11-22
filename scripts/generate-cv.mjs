import PDFDocument from 'pdfkit';
import { createWriteStream } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { translations } from '../public/i18n.js';

const outputRoot = resolve(process.argv[2] || 'public');

for (const language of ['en', 'es']) {
  const content = translations[language].cv;
  const output = resolve(outputRoot, `.${content.pdfPath}`);
  await mkdir(dirname(output), { recursive: true });

  const doc = new PDFDocument({
    size: 'LETTER',
    margins: { top: 38, right: 44, bottom: 38, left: 44 },
    info: {
      Title: content.documentTitle,
      Author: 'Luis Tena',
      Subject: content.role,
      Keywords: 'Senior Software Engineer, Backend Engineer, Python, Django, TypeScript, Applied AI',
      Creator: 'Luis Tena portfolio CV generator',
    },
  });

  const outputStream = createWriteStream(output);
  doc.pipe(outputStream);

  const colors = { ink: '#252821', muted: '#5d6057', accent: '#2f6864', line: '#c9c4b8' };
  const width = doc.page.width - doc.page.margins.left - doc.page.margins.right;
  const bottom = () => doc.page.height - doc.page.margins.bottom;

  function space(height) {
    if (doc.y + height > bottom()) doc.addPage();
  }

  function text(value, options = {}) {
    doc.font('Helvetica').fontSize(options.size ?? 8.7).fillColor(options.color ?? colors.ink);
    doc.text(value, { width, lineGap: 1.5, ...options });
  }

  function heading(value) {
    space(46);
    doc.moveDown(0.65);
    doc.font('Helvetica-Bold').fontSize(9.5).fillColor(colors.accent).text(value.toUpperCase(), { width, characterSpacing: 0.7 });
    doc.moveDown(0.25);
    doc.moveTo(doc.page.margins.left, doc.y).lineTo(doc.page.margins.left + width, doc.y).lineWidth(0.6).strokeColor(colors.line).stroke();
    doc.moveDown(0.55);
  }

  function role(title, date, summary, bullets = [], stack = '') {
    space(74);
    doc.moveDown(0.45);
    doc.font('Helvetica-Bold').fontSize(10).fillColor(colors.ink).text(title, { width });
    if (date) doc.font('Helvetica-Oblique').fontSize(7.8).fillColor(colors.muted).text(date, { width, lineGap: 1 });
    doc.moveDown(0.2);
    text(summary);
    for (const bullet of bullets) {
      space(24);
      text(`- ${bullet}`, { indent: 8, paragraphIndent: -8 });
    }
    if (stack) text(`${content.technologies}: ${stack}`, { size: 7.7, color: colors.muted });
    doc.moveDown(0.2);
  }

  function compactRole(title, date, summary) {
    space(38);
    doc.moveDown(0.25);
    doc.font('Helvetica-Bold').fontSize(8.8).fillColor(colors.ink).text(title, { width, lineGap: 1 });
    if (date) doc.font('Helvetica-Oblique').fontSize(7.2).fillColor(colors.muted).text(date, { width, lineGap: 1 });
    text(summary, { size: 8.25 });
  }

  doc.font('Helvetica-Bold').fontSize(28).fillColor(colors.ink).text('LUIS TENA', { width, lineGap: 0 });
  doc.moveDown(0.2);
  doc.font('Helvetica-Bold').fontSize(11).fillColor(colors.accent).text(content.role, { width });
  doc.moveDown(0.45);
  text(content.location, { size: 8.2 });
  doc.moveDown(0.1);
  doc.font('Helvetica').fontSize(8.2).fillColor(colors.ink).text('des.luistena@gmail.com', { link: 'mailto:des.luistena@gmail.com', continued: true });
  doc.fillColor(colors.muted).text('   |   ', { continued: true, link: null });
  doc.fillColor(colors.ink).text('linkedin.com/in/luistena', { link: 'https://www.linkedin.com/in/luistena', continued: true });
  doc.fillColor(colors.muted).text('   |   ', { continued: true, link: null });
  doc.fillColor(colors.ink).text('github.com/devluist', { link: 'https://github.com/devluist', continued: true });
  doc.fillColor(colors.muted).text('   |   ', { link: null });
  doc.fillColor(colors.ink).text('luistena.is-a.dev', { link: 'https://luistena.is-a.dev/' });
  doc.moveDown(0.55);
  doc.moveTo(doc.page.margins.left, doc.y).lineTo(doc.page.margins.left + width, doc.y).lineWidth(2).strokeColor(colors.accent).stroke();

  heading(content.summaryTitle);
  text(content.summary, { size: 9 });
  heading(content.experienceTitle);
  for (const job of content.jobs) role(job.title, job.date, job.summary, job.bullets, job.stack);
  heading(content.productsTitle);
  for (const product of content.products) role(product.title, product.date, product.summary, product.bullets);
  heading(content.earlierTitle);
  for (const item of content.earlier) compactRole(item.title, item.date, item.summary);
  text(content.additional, { size: 8.25 });
  heading(content.skillsTitle);
  for (const [label, value] of content.skills) {
    space(26);
    doc.font('Helvetica-Bold').fontSize(8.4).fillColor(colors.ink).text(`${label}: `, { continued: true });
    doc.font('Helvetica').fontSize(8.4).text(value, { lineGap: 1.4 });
    doc.moveDown(0.2);
  }

  doc.end();
  await new Promise((resolveStream, reject) => {
    outputStream.on('finish', resolveStream);
    outputStream.on('error', reject);
  });
  console.log(`Generated ${output}`);
}
