import OpenAI from 'openai';
import { ZodError } from 'zod';
import { jobDescriptionSchema } from '@jd/shared';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { jobDescriptionResponseFormat } from '../prompts/responseSchema.js';
import {
  REPAIR_INSTRUCTION,
  SYSTEM_PROMPT,
  buildGeneratePrompt,
  buildRefinePrompt,
  buildRegeneratePrompt,
  buildSectionPrompt,
} from '../prompts/jobDescriptionPrompt.js';

/**
 * The only module that talks to the AI provider.
 *
 * Everything else in the server deals in validated job description objects, so
 * swapping providers means rewriting this file and nothing else.
 */

let client;

function getClient() {
  if (!client) {
    client = new OpenAI({
      apiKey: env.OPENAI_API_KEY,
      timeout: 60_000,
      maxRetries: 1,
    });
  }
  return client;
}

/** Exposed for tests, which swap in a stub client. */
export function setClient(stub) {
  client = stub;
}

async function callModel(messages) {
  const completion = await getClient().chat.completions.create({
    model: env.OPENAI_MODEL,
    messages,
    response_format: jobDescriptionResponseFormat,
    temperature: 0.7,
  });

  const choice = completion.choices?.[0];

  if (choice?.finish_reason === 'length') {
    throw new Error('Model response was truncated before it completed.');
  }
  if (choice?.message?.refusal) {
    throw new AppError(
      'That request could not be completed. Please revise the job details and try again.',
      { statusCode: 422, code: 'AI_REFUSED' },
    );
  }

  return choice?.message?.content ?? '';
}

function parseAndValidate(raw) {
  const parsed = JSON.parse(raw);
  return jobDescriptionSchema.parse(parsed);
}

/**
 * Only a bad *response* is worth a second attempt.
 *
 * A repair prompt can fix malformed JSON or a missing field. It cannot fix an
 * expired key, a network failure or a 429 — retrying those just spends another
 * call to receive the same error.
 */
const isRepairable = (error) => error instanceof SyntaxError || error instanceof ZodError;

/**
 * Runs a prompt and returns a validated job description.
 *
 * Structured outputs make malformed responses rare but not impossible, so a
 * failed parse gets exactly one repair attempt before the request is failed.
 * A partially-parsed JD is never returned.
 */
async function requestJobDescription(userPrompt) {
  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: userPrompt },
  ];

  let firstAttemptRaw;

  try {
    firstAttemptRaw = await callModel(messages);
    return parseAndValidate(firstAttemptRaw);
  } catch (error) {
    if (error instanceof AppError) throw error;

    if (!isRepairable(error)) {
      if (!env.isTest) {
        console.error('[ai] provider call failed:', error.message);
      }
      throw AppError.aiUnavailable();
    }

    if (!env.isTest) {
      console.warn('[ai] malformed response, retrying with repair prompt:', error.message);
    }

    try {
      const repaired = await callModel([
        ...messages,
        { role: 'assistant', content: firstAttemptRaw ?? '' },
        { role: 'user', content: REPAIR_INSTRUCTION },
      ]);
      return parseAndValidate(repaired);
    } catch (retryError) {
      if (retryError instanceof AppError) throw retryError;
      if (!env.isTest) {
        console.error('[ai] repair attempt failed:', retryError.message);
      }
      throw AppError.aiUnavailable();
    }
  }
}

export function generateJobDescription(input) {
  return requestJobDescription(buildGeneratePrompt(input));
}

export function regenerateJobDescription(input) {
  return requestJobDescription(buildRegeneratePrompt(input));
}

export function refineJobDescription(action, jobDescription, template) {
  return requestJobDescription(buildRefinePrompt(action, jobDescription, template));
}

/**
 * Regenerates one section.
 *
 * The model is asked for the whole object but only the requested field is kept
 * — the rest is taken from the JD the client sent. That makes "regenerate
 * responsibilities" incapable of quietly rewriting the benefits.
 */
export async function regenerateSection(section, jobDescription, template) {
  const result = await requestJobDescription(buildSectionPrompt(section, jobDescription, template));
  return { ...jobDescription, [section]: result[section] };
}
