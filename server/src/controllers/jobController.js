import { TEMPLATES } from '@jd/shared';
import * as aiService from '../services/aiService.js';

/**
 * Controllers stay thin: they read validated input, call the service, and shape
 * the response. Prompt construction and provider details live in the service.
 */

const ok = (res, jobDescription) => res.json({ data: { jobDescription } });

export async function generate(req, res) {
  const jobDescription = await aiService.generateJobDescription(req.validated);
  return ok(res, jobDescription);
}

export async function regenerate(req, res) {
  const jobDescription = await aiService.regenerateJobDescription(req.validated);
  return ok(res, jobDescription);
}

/** One handler serves every refine action; the action comes from the route. */
export function refine(action) {
  return async (req, res) => {
    const { jobDescription, template } = req.validated;
    const result = await aiService.refineJobDescription(action, jobDescription, template);
    return ok(res, result);
  };
}

export async function regenerateSection(req, res) {
  const { jobDescription, template, section } = req.validated;
  const result = await aiService.regenerateSection(section, jobDescription, template);
  return ok(res, result);
}

export function listTemplates(req, res) {
  return res.json({ data: { templates: TEMPLATES } });
}
