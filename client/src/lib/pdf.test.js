import { describe, expect, it } from 'vitest';
import { buildPdf } from './exporters.js';

/**
 * The PDF path is easy to break silently — a jsPDF upgrade can change the API
 * long after anyone last clicked the button. This exercises the real library
 * rather than a mock of it, so a broken layout call fails the build.
 */
const jd = {
  title: 'Senior Laravel Developer',
  about: 'We are hiring a senior Laravel developer. '.repeat(20),
  responsibilities: Array.from(
    { length: 12 },
    (_, i) => `Responsibility number ${i + 1}. `.repeat(6),
  ),
  requiredSkills: ['5+ years of PHP.', 'Strong Laravel experience.'],
  preferredSkills: [],
  benefits: ['Remote work.'],
};

describe('buildPdf', () => {
  it('paginates when the content overflows one page', async () => {
    const doc = await buildPdf(jd);
    expect(doc.getNumberOfPages()).toBeGreaterThan(1);
  });

  it('keeps a short job description on a single page', async () => {
    const doc = await buildPdf({
      ...jd,
      about: 'Short summary.',
      responsibilities: ['One thing.'],
    });

    expect(doc.getNumberOfPages()).toBe(1);
  });

  it('produces a non-empty document', async () => {
    const doc = await buildPdf(jd);
    expect(doc.output('arraybuffer').byteLength).toBeGreaterThan(1000);
  });
});
