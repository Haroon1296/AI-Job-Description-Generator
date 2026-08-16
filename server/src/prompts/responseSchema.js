/**
 * JSON Schema handed to OpenAI structured outputs.
 *
 * This constrains generation; `jobDescriptionSchema` in @jd/shared is what
 * decides whether a response is acceptable. Two representations of one shape is
 * a real duplication, so `responseSchema.test.js` fails if they drift apart.
 *
 * Structured outputs run in strict mode, which requires every property to be
 * listed in `required` and `additionalProperties` to be false. Bounds like
 * "at least one responsibility" cannot be expressed here — Zod enforces those
 * after the fact.
 */

const bulletList = (description) => ({
  type: 'array',
  description,
  items: { type: 'string' },
});

export const jobDescriptionJsonSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    title: { type: 'string', description: 'The job title.' },
    about: {
      type: 'string',
      description: 'A paragraph introducing the role. Plain prose, no markdown, no heading.',
    },
    responsibilities: bulletList('What the person will do day to day.'),
    requiredSkills: bulletList('Must-have skills and experience.'),
    preferredSkills: bulletList('Nice-to-have skills. May be empty.'),
    benefits: bulletList('What the company offers. May be empty.'),
  },
  required: ['title', 'about', 'responsibilities', 'requiredSkills', 'preferredSkills', 'benefits'],
};

export const jobDescriptionResponseFormat = {
  type: 'json_schema',
  json_schema: {
    name: 'job_description',
    strict: true,
    schema: jobDescriptionJsonSchema,
  },
};
