import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  generateJobDescription,
  regenerateSection,
  setClient,
} from '../src/services/aiService.js';

const validJd = {
  title: 'Backend Engineer',
  about: 'We are hiring a backend engineer for the payments team.',
  responsibilities: ['Build APIs.', 'Review code.'],
  requiredSkills: ['Node.js.', 'PostgreSQL.'],
  preferredSkills: ['Docker.'],
  benefits: ['Remote work.'],
};

const input = { title: 'Backend Engineer', template: 'professional', skills: ['Node.js'] };

/** Builds a stub OpenAI client that returns the given contents in order. */
function stubClient(...responses) {
  const create = vi.fn();
  responses.forEach((content) => {
    create.mockResolvedValueOnce({
      choices: [{ message: { content }, finish_reason: 'stop' }],
    });
  });
  setClient({ chat: { completions: { create } } });
  return create;
}

beforeEach(() => vi.clearAllMocks());

describe('generateJobDescription', () => {
  it('returns a validated job description', async () => {
    const create = stubClient(JSON.stringify(validJd));

    await expect(generateJobDescription(input)).resolves.toEqual(validJd);
    expect(create).toHaveBeenCalledTimes(1);
  });

  it('requests structured output rather than free text', async () => {
    const create = stubClient(JSON.stringify(validJd));

    await generateJobDescription(input);

    const [request] = create.mock.calls[0];
    expect(request.response_format.type).toBe('json_schema');
    expect(request.response_format.json_schema.strict).toBe(true);
  });

  it('fences user input inside the prompt', async () => {
    const create = stubClient(JSON.stringify(validJd));

    await generateJobDescription(input);

    const userMessage = create.mock.calls[0][0].messages.at(-1).content;
    expect(userMessage).toContain('<job_input>');
    expect(userMessage).toContain('</job_input>');
  });

  it('retries once with a repair prompt when the response is not valid JSON', async () => {
    const create = stubClient('not json at all', JSON.stringify(validJd));

    await expect(generateJobDescription(input)).resolves.toEqual(validJd);
    expect(create).toHaveBeenCalledTimes(2);

    const repairMessages = create.mock.calls[1][0].messages;
    expect(repairMessages.at(-1).content).toMatch(/did not match the required schema/i);
  });

  it('retries when the response is valid JSON but the wrong shape', async () => {
    const create = stubClient(JSON.stringify({ title: 'Only a title' }), JSON.stringify(validJd));

    await expect(generateJobDescription(input)).resolves.toEqual(validJd);
    expect(create).toHaveBeenCalledTimes(2);
  });

  it('fails with a safe message when the repair attempt also fails', async () => {
    stubClient('still not json', 'also not json');

    await expect(generateJobDescription(input)).rejects.toMatchObject({
      code: 'AI_UNAVAILABLE',
      message: 'Unable to generate the job description. Please try again.',
      statusCode: 502,
    });
  });

  it('does not waste a second call on a provider error', async () => {
    // A repair prompt cannot fix a bad key, a network drop or a 429.
    const create = vi.fn().mockRejectedValue(new Error('401 Incorrect API key provided'));
    setClient({ chat: { completions: { create } } });

    await expect(generateJobDescription(input)).rejects.toMatchObject({ code: 'AI_UNAVAILABLE' });
    expect(create).toHaveBeenCalledTimes(1);
  });

  it('does not retry a refusal', async () => {
    const create = vi.fn().mockResolvedValue({
      choices: [{ message: { refusal: 'I cannot help with that.' }, finish_reason: 'stop' }],
    });
    setClient({ chat: { completions: { create } } });

    await expect(generateJobDescription(input)).rejects.toMatchObject({ code: 'AI_REFUSED' });
    expect(create).toHaveBeenCalledTimes(1);
  });
});

describe('regenerateSection', () => {
  it('keeps every section except the one being regenerated', async () => {
    const rewritten = {
      ...validJd,
      responsibilities: ['A completely new responsibility.'],
      // The model also drifted on a section it was told to leave alone.
      benefits: ['Something the user never asked to change.'],
    };
    stubClient(JSON.stringify(rewritten));

    const result = await regenerateSection('responsibilities', validJd, 'professional');

    expect(result.responsibilities).toEqual(['A completely new responsibility.']);
    expect(result.benefits).toEqual(validJd.benefits);
    expect(result.about).toBe(validJd.about);
    expect(result.requiredSkills).toEqual(validJd.requiredSkills);
  });
});
