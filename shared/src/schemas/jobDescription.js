import { z } from 'zod';

/**
 * The generated job description.
 *
 * This object is the contract between the AI, the API and the UI. Everything
 * downstream leans on it: section regeneration swaps a single field, the editor
 * renders one control per field, and the TXT/PDF exporters are just two
 * renderers over the same shape. Prose blobs would make all three awkward.
 *
 * `server/src/prompts/responseSchema.js` mirrors this as a JSON Schema so the
 * model is constrained during generation; this Zod schema is what actually
 * decides whether a response is acceptable. A test keeps the two in step.
 */

const bullet = z.string().trim().min(1).max(400);

export const jobDescriptionSchema = z.object({
  title: z.string().trim().min(1).max(200),
  about: z.string().trim().min(1).max(4000),
  responsibilities: z.array(bullet).min(1).max(20),
  requiredSkills: z.array(bullet).min(1).max(20),
  preferredSkills: z.array(bullet).max(20),
  benefits: z.array(bullet).max(20),
});

/** Field order used when rendering and exporting, so every output matches the UI. */
export const JD_FIELD_ORDER = [
  'about',
  'responsibilities',
  'requiredSkills',
  'preferredSkills',
  'benefits',
];
