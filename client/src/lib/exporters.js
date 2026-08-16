import { JD_SECTIONS } from '@jd/shared';

/**
 * Export helpers.
 *
 * All four outputs render the same job description object, which is why the
 * TXT file, the PDF and the clipboard never disagree with what is on screen.
 */

const sectionsOf = (jd) =>
  JD_SECTIONS.map(({ id, label }) => ({ id, label, value: jd[id] })).filter(({ value }) =>
    Array.isArray(value) ? value.length > 0 : Boolean(value),
  );

export function toPlainText(jd) {
  const blocks = sectionsOf(jd).map(({ label, value }) =>
    Array.isArray(value)
      ? `${label.toUpperCase()}\n${value.map((item) => `- ${item}`).join('\n')}`
      : `${label.toUpperCase()}\n${value}`,
  );

  return [jd.title.toUpperCase(), '='.repeat(jd.title.length), '', ...blocks].join('\n\n').trim();
}

export const slugify = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60) || 'job-description';

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function downloadTxt(jd) {
  saveBlob(new Blob([toPlainText(jd)], { type: 'text/plain;charset=utf-8' }), `${slugify(jd.title)}.txt`);
}

/**
 * Lays out the job description as a PDF and returns the document.
 *
 * Building is kept separate from saving so the layout can be tested against the
 * real library without a download side effect.
 *
 * PDF is generated in the browser. Doing it server-side would mean shipping a
 * headless browser in the API image for the sake of one button. jsPDF is
 * imported lazily so its weight stays out of the initial bundle.
 */
export async function buildPdf(jd) {
  const { jsPDF } = await import('jspdf');

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 56;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const maxWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (needed) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const writeLines = (text, { size, style, indent = 0, gap }) => {
    doc.setFont('helvetica', style);
    doc.setFontSize(size);
    const lines = doc.splitTextToSize(text, maxWidth - indent);
    for (const line of lines) {
      ensureSpace(size + 4);
      doc.text(line, margin + indent, y);
      y += size + 4;
    }
    y += gap;
  };

  writeLines(jd.title, { size: 20, style: 'bold', gap: 6 });

  doc.setDrawColor(200);
  ensureSpace(12);
  doc.line(margin, y, pageWidth - margin, y);
  y += 18;

  for (const { label, value } of sectionsOf(jd)) {
    ensureSpace(40);
    writeLines(label, { size: 13, style: 'bold', gap: 4 });

    if (Array.isArray(value)) {
      for (const item of value) {
        writeLines(`•  ${item}`, { size: 11, style: 'normal', indent: 10, gap: 2 });
      }
      y += 8;
    } else {
      writeLines(value, { size: 11, style: 'normal', gap: 12 });
    }
  }

  return doc;
}

export async function downloadPdf(jd) {
  const doc = await buildPdf(jd);
  doc.save(`${slugify(jd.title)}.pdf`);
}

export async function copyToClipboard(jd) {
  const text = toPlainText(jd);

  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  // Fallback for browsers that gate the async clipboard API on http origins.
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  textarea.remove();
}

export const printJobDescription = () => window.print();
