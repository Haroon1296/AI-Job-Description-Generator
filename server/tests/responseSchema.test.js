import { describe, expect, it } from 'vitest';
import { jobDescriptionSchema } from '@jd/shared';
import { jobDescriptionJsonSchema } from '../src/prompts/responseSchema.js';

/**
 * The JD shape exists twice: as Zod (validation) and as JSON Schema (generation
 * constraint). That duplication is deliberate, but it has to stay in step —
 * these tests fail the moment one gains or loses a field.
 */
describe('response schema', () => {
  const zodKeys = Object.keys(jobDescriptionSchema.shape).sort();

  it('declares the same fields as the Zod schema', () => {
    expect(Object.keys(jobDescriptionJsonSchema.properties).sort()).toEqual(zodKeys);
  });

  it('marks every field required, as strict mode demands', () => {
    expect([...jobDescriptionJsonSchema.required].sort()).toEqual(zodKeys);
  });

  it('forbids additional properties', () => {
    expect(jobDescriptionJsonSchema.additionalProperties).toBe(false);
  });

  it('accepts a response shaped like the JSON schema', () => {
    const response = {
      title: 'Backend Engineer',
      about: 'We are hiring a backend engineer.',
      responsibilities: ['Build APIs.'],
      requiredSkills: ['Node.js.'],
      preferredSkills: [],
      benefits: [],
    };

    expect(() => jobDescriptionSchema.parse(response)).not.toThrow();
  });

  it('rejects a response missing a section', () => {
    expect(() =>
      jobDescriptionSchema.parse({
        title: 'Backend Engineer',
        about: 'We are hiring.',
        responsibilities: ['Build APIs.'],
        requiredSkills: ['Node.js.'],
      }),
    ).toThrow();
  });

  it('rejects a response with no responsibilities at all', () => {
    expect(() =>
      jobDescriptionSchema.parse({
        title: 'Backend Engineer',
        about: 'We are hiring.',
        responsibilities: [],
        requiredSkills: ['Node.js.'],
        preferredSkills: [],
        benefits: [],
      }),
    ).toThrow();
  });
});
