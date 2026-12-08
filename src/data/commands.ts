import { CITY, DISPLAY_NAME, NAME, ROLE } from './site';

export type CommandCategory = 'navigation' | 'theme' | 'terminal' | 'social';

export interface CommandItem {
  id: string;
  label: string;
  description: string;
  category: CommandCategory;
  shortcut?: string;
  keywords: string[];
  action:
    | { type: 'navigate'; to: string }
    | { type: 'toggle-theme' }
    | { type: 'toggle-audio' }
    | { type: 'trigger-confetti' }
    | { type: 'terminal-reply'; output: string[] }
    | { type: 'external-link'; url: string };
}

export const COMMAND_ITEMS: CommandItem[] = [
  // Quick Navigation
  {
    id: 'nav-projects',
    label: 'Go to Projects',
    description: 'Explore selected web & system case studies',
    category: 'navigation',
    shortcut: 'G P',
    keywords: ['projects', 'work', 'portfolio', 'case study'],
    action: { type: 'navigate', to: '/projects' },
  },
  {
    id: 'nav-tools',
    label: 'Open Tech Stack & Skills',
    description: 'Interactive physics arena of tools & languages',
    category: 'navigation',
    shortcut: 'G T',
    keywords: ['tools', 'skills', 'stack', 'physics'],
    action: { type: 'navigate', to: '/skills' },
  },
  {
    id: 'nav-contact',
    label: 'Jump to Contact',
    description: 'Send a message or leave a high-five',
    category: 'navigation',
    shortcut: 'G C',
    keywords: ['contact', 'email', 'hire', 'message'],
    action: { type: 'navigate', to: '/contact' },
  },

  // System Controls
  {
    id: 'sys-theme',
    label: 'Toggle Color Theme',
    description: 'Switch between matte light and dark surfaces',
    category: 'theme',
    shortcut: 'T',
    keywords: ['theme', 'dark', 'light', 'mode'],
    action: { type: 'toggle-theme' },
  },
  {
    id: 'sys-cassette',
    label: 'Play / Pause Cassette Deck',
    description: 'Toggle background lo-fi coding tape',
    category: 'theme',
    shortcut: 'M',
    keywords: ['music', 'audio', 'cassette', 'lofi', 'sound'],
    action: { type: 'toggle-audio' },
  },

  // Interactive Terminal Easter Eggs
  {
    id: 'cmd-whoami',
    label: '> whoami',
    description: 'Display developer profile & current focus',
    category: 'terminal',
    keywords: ['whoami', 'about', 'farrell', 'bio'],
    action: {
      type: 'terminal-reply',
      output: [
        `user: ${NAME} (${DISPLAY_NAME})`,
        `role: ${ROLE}`,
        `base: ${CITY}`,
        'focus: Clean UI/UX, React/TypeScript, & scalable web systems',
      ],
    },
  },
  {
    id: 'cmd-party',
    label: '> party --confetti',
    description: 'Celebrate visiting the portfolio',
    category: 'terminal',
    keywords: ['party', 'confetti', 'celebrate', 'fun'],
    action: { type: 'trigger-confetti' },
  },
];