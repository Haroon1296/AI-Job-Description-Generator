import { describe, expect, it } from 'vitest';
import { LIMITS } from '../constants.js';
import { generateInputSchema } from './jobInput.js';

const base = { title: 'Senior Laravel Developer', template: 'professional' };

describe('generateInputSchema', () => {
  it('accepts the minimum viable input', () => {
    const result = generateInputSchema.parse(base);
    expect(result.title).toBe('Senior Laravel Developer');
    expect(result.skills).toEqual([]);
  });

  it('requires a job title', () => {
    expect(() => generateInputSchema.parse({ ...base, title: '' })).toThrow();
    expect(() => generateInputSchema.parse({ ...base, title: '  ' })).toThrow();
  });

  it('requires a template', () => {
    expect(() => generateInputSchema.parse({ title: base.title })).toThrow();
  });

  it('treats empty optional selects as not specified', () => {
    const result = generateInputSchema.parse({ ...base, experienceLevel: '', location: '' });
    expect(result.experienceLevel).toBeUndefined();
    expect(result.location).toBeUndefined();
  });

  it(`caps skills at ${LIMITS.skills}`, () => {
    const skills = (count) => Array.from({ length: count }, (_, i) => `Skill ${i}`);

    expect(() => generateInputSchema.parse({ ...base, skills: skills(LIMITS.skills) })).not.toThrow();
    expect(() => generateInputSchema.parse({ ...base, skills: skills(LIMITS.skills + 1) })).toThrow();
  });

  it(`caps the company description at ${LIMITS.companyDescription} characters`, () => {
    const description = (length) => 'a'.repeat(length);

    expect(() =>
      generateInputSchema.parse({ ...base, companyDescription: description(LIMITS.companyDescription) }),
    ).not.toThrow();
    expect(() =>
      generateInputSchema.parse({
        ...base,
        companyDescription: description(LIMITS.companyDescription + 1),
      }),
    ).toThrow();
  });

  it('trims surrounding whitespace', () => {
    expect(generateInputSchema.parse({ ...base, title: '  Backend Engineer  ' }).title).toBe(
      'Backend Engineer',
    );
  });
});
