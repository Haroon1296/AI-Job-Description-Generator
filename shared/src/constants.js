/**
 * Vocabulary shared by the form, the validators and the prompts.
 * Adding an option here makes it available everywhere at once.
 */

export const EXPERIENCE_LEVELS = [
  'Entry Level',
  'Junior',
  'Mid Level',
  'Senior',
  'Lead',
  'Manager',
];

export const EMPLOYMENT_TYPES = [
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
  'Freelance',
];

export const WORK_ARRANGEMENTS = ['On-site', 'Remote', 'Hybrid'];

export const TEMPLATES = [
  {
    id: 'professional',
    name: 'Professional',
    description: 'Formal and detailed. Suits corporate roles and LinkedIn postings.',
  },
  {
    id: 'startup',
    name: 'Startup',
    description: 'Conversational and energetic. Suits startups and small tech teams.',
  },
  {
    id: 'simple',
    name: 'Simple',
    description: 'Short and straightforward. Suits quick hiring and general roles.',
  },
  {
    id: 'corporate',
    name: 'Corporate',
    description: 'Highly structured and formal. Suits banks and large enterprises.',
  },
];

export const TEMPLATE_IDS = TEMPLATES.map((template) => template.id);

/** Sections of a generated job description that can be regenerated on their own. */
export const JD_SECTIONS = [
  { id: 'about', label: 'About the Role' },
  { id: 'responsibilities', label: 'Responsibilities' },
  { id: 'requiredSkills', label: 'Required Skills' },
  { id: 'preferredSkills', label: 'Preferred Skills' },
  { id: 'benefits', label: 'What We Offer' },
];

export const JD_SECTION_IDS = JD_SECTIONS.map((section) => section.id);

/** Sections stored as an array of bullet points rather than a paragraph. */
export const JD_LIST_SECTION_IDS = JD_SECTION_IDS.filter((id) => id !== 'about');

/**
 * Refine actions that take an existing JD and return a rewritten one.
 * The id doubles as the route path, so `improve` is POST /api/jobs/improve.
 */
export const REFINE_ACTIONS = [
  { id: 'improve', label: 'Improve', description: 'Tighten the writing and add missing detail.' },
  { id: 'shorten', label: 'Shorten', description: 'Cut it down to the essentials.' },
  { id: 'expand', label: 'Expand', description: 'Add more depth and specifics.' },
  {
    id: 'make-professional',
    label: 'Make Professional',
    description: 'Rewrite in formal corporate language.',
  },
  {
    id: 'make-friendly',
    label: 'Make Friendly',
    description: 'Rewrite in a warmer, more inviting voice.',
  },
];

export const REFINE_ACTION_IDS = REFINE_ACTIONS.map((action) => action.id);

/** Input ceilings. Enforced by Zod on both sides so the UI and the API agree. */
export const LIMITS = {
  title: 120,
  department: 80,
  yearsOfExperience: 40,
  location: 120,
  companyName: 120,
  companyDescription: 2000,
  skill: 60,
  skills: 30,
  responsibility: 300,
  responsibilities: 20,
};
