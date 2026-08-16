/**
 * The four writing styles, expressed as prompt fragments.
 *
 * Templates are data, not four copies of a prompt builder — adding a fifth
 * style means adding an entry here and one to TEMPLATES in @jd/shared.
 */
export const TEMPLATE_GUIDANCE = {
  professional: {
    voice: 'Formal, polished and detailed. Third person plural ("we"), no slang.',
    rules: [
      'Write a substantial "about" paragraph of 3-5 sentences.',
      'Produce 6-8 responsibilities and 5-7 required skills.',
      'Favour precise, industry-standard phrasing over marketing language.',
    ],
  },
  startup: {
    voice: 'Warm, conversational and energetic, while still being concrete.',
    rules: [
      'Write an "about" paragraph of 2-4 sentences that sells the mission.',
      'Produce 5-7 responsibilities and 4-6 required skills.',
      'Speak directly to the reader as "you". Avoid corporate cliches.',
    ],
  },
  simple: {
    voice: 'Plain, short and direct. Easy to scan in under a minute.',
    rules: [
      'Write an "about" paragraph of no more than 2 sentences.',
      'Produce 4-5 responsibilities and 3-5 required skills.',
      'Keep every bullet under 15 words. No filler.',
    ],
  },
  corporate: {
    voice: 'Highly structured, formal and precise. Suited to banks and enterprises.',
    rules: [
      'Write an "about" paragraph of 3-5 sentences including the reporting context.',
      'Produce 7-9 responsibilities and 6-8 required skills.',
      'Use consistent bullet structure, each starting with an action verb.',
    ],
  },
};

export function templateBrief(templateId) {
  const guidance = TEMPLATE_GUIDANCE[templateId] ?? TEMPLATE_GUIDANCE.professional;
  return [`Voice: ${guidance.voice}`, ...guidance.rules.map((rule) => `- ${rule}`)].join('\n');
}
