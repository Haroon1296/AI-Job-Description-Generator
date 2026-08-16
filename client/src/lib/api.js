/**
 * The only place the client talks to the API.
 *
 * In development the Vite proxy forwards /api to the server, so BASE_URL is
 * empty. In production it points at the deployed API host. Either way the
 * browser never holds an AI provider key — it only ever calls this server.
 */
const BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, { code, details, status } = {}) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.details = details;
    this.status = status;
  }
}

const GENERIC_ERROR = 'Something went wrong. Please try again.';

async function request(path, { method = 'POST', body, signal } = {}) {
  let response;

  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('Could not reach the server. Check your connection and try again.', {
      code: 'NETWORK_ERROR',
    });
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(payload?.error?.message ?? GENERIC_ERROR, {
      code: payload?.error?.code,
      details: payload?.error?.details,
      status: response.status,
    });
  }

  return payload?.data;
}

const jobDescriptionFrom = (data) => data?.jobDescription;

export const api = {
  generate: (input, signal) =>
    request('/api/jobs/generate', { body: input, signal }).then(jobDescriptionFrom),

  regenerate: (input, previous, signal) =>
    request('/api/jobs/regenerate', { body: { ...input, previous }, signal }).then(
      jobDescriptionFrom,
    ),

  /** action is one of REFINE_ACTION_IDS, which doubles as the route path. */
  refine: (action, jobDescription, template, signal) =>
    request(`/api/jobs/${action}`, { body: { jobDescription, template }, signal }).then(
      jobDescriptionFrom,
    ),

  regenerateSection: (section, jobDescription, template, signal) =>
    request('/api/jobs/regenerate-section', {
      body: { jobDescription, template, section },
      signal,
    }).then(jobDescriptionFrom),

  templates: (signal) =>
    request('/api/templates', { method: 'GET', signal }).then((data) => data?.templates ?? []),
};
