import { FINISHES, FinishKey, HANDLES, HandleKey, STYLES, StyleKey } from './options.js';

type Params = {
  style: StyleKey;
  finish: FinishKey;
  handle: HandleKey;
  notes?: string | null;
  hasReference: boolean;
};

export function buildPrompt(p: Params) {
  const style = STYLES[p.style].prompt;
  const finish = FINISHES[p.finish].prompt;
  const handle = HANDLES[p.handle].prompt;

  const lines = [
    'You are a photorealistic interior visualizer for a custom cabinet maker.',
    'The first image is a photo of the customer\'s real kitchen.',
    p.hasReference
      ? 'The second image is a reference of the cabinet design the customer likes. Match its door style, colour, and handle details.'
      : '',
    `Redesign ONLY the kitchen cabinetry: ${style}, finished in ${finish}, with ${handle}.`,
    'Strict rules:',
    '- Keep the room exactly as photographed: same camera angle, perspective, lighting, walls, floor, ceiling, windows, doors, appliances, sink, countertop position and layout.',
    '- Cabinets must sit where the existing cabinets are, with the same overall run lengths and heights. Do not add or remove appliances or windows.',
    '- Keep realistic proportions, shadows, reflections and material texture. No text, logos, watermarks, or people.',
    '- Output a single photorealistic image at the same aspect ratio as the first image.',
    p.notes ? `Additional customer note (apply only if it does not break the rules above): ${p.notes}` : '',
  ];
  return lines.filter(Boolean).join('\n');
}
