import { z } from 'zod';
import {
  EMPLOYMENT_TYPES,
  EXPERIENCE_LEVELS,
  JD_SECTION_IDS,
  LIMITS,
  REFINE_ACTION_IDS,
  TEMPLATE_IDS,
  WORK_ARRANGEMENTS,
} from '../constants.js';
import { jobDescriptionSchema } from './jobDescription.js';

/** Optional free text: trims, treats "" as absent, and caps length. */
const optionalText = (max) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => value || undefined);

const optionalEnum = (values) =>
  z
    .enum(values)
    .optional()
    .or(z.literal('').transform(() => undefined));

export const templateIdSchema = z.enum(TEMPLATE_IDS);

/** The job information form. Only the title and the template are required. */
export const generateInputSchema = z.object({
  title: z.string().trim().min(2, 'Job title is required.').max(LIMITS.title),
  department: optionalText(LIMITS.department),
  experienceLevel: optionalEnum(EXPERIENCE_LEVELS),
  yearsOfExperience: optionalText(LIMITS.yearsOfExperience),
  employmentType: optionalEnum(EMPLOYMENT_TYPES),
  workArrangement: optionalEnum(WORK_ARRANGEMENTS),
  location: optionalText(LIMITS.location),
  skills: z
    .array(z.string().trim().min(1).max(LIMITS.skill))
    .max(LIMITS.skills, `Skills cannot contain more than ${LIMITS.skills} items.`)
    .default([]),
  responsibilities: z
    .array(z.string().trim().min(1).max(LIMITS.responsibility))
    .max(LIMITS.responsibilities)
    .default([]),
  companyName: optionalText(LIMITS.companyName),
  companyDescription: optionalText(LIMITS.companyDescription),
  template: templateIdSchema,
});

/**
 * Refine actions carry the whole JD back to the server. There is no database in
 * V1, so the client is the only thing holding this state.
 */
export const refineInputSchema = z.object({
  jobDescription: jobDescriptionSchema,
  template: templateIdSchema,
});

export const refineActionSchema = z.enum(REFINE_ACTION_IDS);

export const regenerateSectionInputSchema = refineInputSchema.extend({
  section: z.enum(JD_SECTION_IDS),
});

/** Regenerate re-runs the form, optionally avoiding the version already shown. */
export const regenerateInputSchema = generateInputSchema.extend({
  previous: jobDescriptionSchema.optional(),
});

/** Empty form used to seed React Hook Form. */
export const emptyJobInput = {
  title: '',
  department: '',
  experienceLevel: '',
  yearsOfExperience: '',
  employmentType: '',
  workArrangement: '',
  location: '',
  skills: [],
  responsibilities: [],
  companyName: '',
  companyDescription: '',
  template: TEMPLATE_IDS[0],
};
