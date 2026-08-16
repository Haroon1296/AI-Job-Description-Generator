import { describe, expect, it } from 'vitest';
import { slugify, toPlainText } from './exporters.js';

const jd = {
  title: 'Senior Laravel Developer',
  about: 'We are hiring a senior Laravel developer.',
  responsibilities: ['Build APIs.', 'Review code.'],
  requiredSkills: ['5+ years of PHP.'],
  preferredSkills: [],
  benefits: ['Remote work.'],
};

describe('toPlainText', () => {
  const text = toPlainText(jd);

  it('leads with the job title', () => {
    expect(text.startsWith('SENIOR LARAVEL DEVELOPER')).toBe(true);
  });

  it('renders list sections as bullets', () => {
    expect(text).toContain('RESPONSIBILITIES\n- Build APIs.\n- Review code.');
  });

  it('omits sections that are empty', () => {
    expect(text).not.toContain('PREFERRED SKILLS');
    expect(text).toContain('WHAT WE OFFER');
  });

  it('includes edits made after generation', () => {
    const edited = { ...jd, about: 'An edited summary.' };
    expect(toPlainText(edited)).toContain('An edited summary.');
  });
});

describe('slugify', () => {
  it('builds a safe filename', () => {
    expect(slugify('Senior Laravel Developer')).toBe('senior-laravel-developer');
  });

  it('strips punctuation and collapses separators', () => {
    expect(slugify('C++ / .NET Engineer (Remote)')).toBe('c-net-engineer-remote');
  });

  it('falls back when nothing usable is left', () => {
    expect(slugify('!!!')).toBe('job-description');
  });
});
