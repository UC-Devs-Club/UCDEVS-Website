import { navItems, site } from './site';

/**
 * The command set shared by the header prompt and the hero console.
 * `run` is pure: it returns what to print and, optionally, where to go.
 */
export type ShellResult = { output: string[]; navigate?: string; clear?: boolean };

export const HELP = [
  'cd <page>  go to a page',
  'ls         list pages',
  'whoami     about the club',
  'join       become a member',
  'clear      clear screen',
];

export function run(raw: string): ShellResult {
  const [cmd = '', ...args] = raw.trim().split(/\s+/);
  const target = args.join(' ').replace(/^\/+|\/+$/g, '').replace(/^~\/?/, '').toLowerCase();

  switch (cmd.toLowerCase()) {
    case '':
      return { output: [] };
    case 'cd': {
      if (!target || target === '..' || args[0] === '~' || args[0] === '/') return { output: [], navigate: '/' };
      const match = navItems.find((item) => item.command === target);
      if (match) return { output: [`→ ${match.href}`], navigate: match.href };
      return { output: [`cd: no such page: ${target}. try 'ls'`] };
    }
    case 'ls':
      return { output: [navItems.map((p) => `${p.command}/`).join('   ')] };
    case 'help':
      return { output: HELP };
    case 'whoami':
      return { output: [site.description] };
    case 'join':
      return { output: ['membership is open to every UC student. opening /join'], navigate: '/join' };
    case 'clear':
      return { output: [], clear: true };
    case 'sudo':
      return { output: ['nice try.'] };
    default:
      return { output: [`command not found: ${cmd}. try 'help'`] };
  }
}
