import { SKYFALL_REPO } from './skyfall.mjs';

export const projects = [
  {
    slug: 'skyfall', name: 'Skyfall', category: 'Desktop assistant', language: 'Rust', repository: SKYFALL_REPO,
    description: 'A voice bar for macOS that lets you choose the AI provider and steer actions on screen.',
    research: 'skyfall',
  },
  {
    slug: 'lastro', name: 'Lastro', category: 'AI evaluation', language: 'Python', repository: 'https://github.com/MatheusRodriguesST/Lastro',
    description: 'A benchmark for checking whether sources support AI search answers in English, Spanish and Portuguese.',
    research: 'lastro',
  },
  {
    slug: 'bedrock', name: 'Bedrock', category: 'Storage systems', language: 'Rust', repository: 'https://github.com/MatheusRodriguesST/Bedrock',
    description: 'A concurrent key-value storage engine designed to preserve writes across crashes.',
  },
];
