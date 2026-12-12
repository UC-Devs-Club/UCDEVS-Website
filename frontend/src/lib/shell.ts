import { navItems, site } from './site';

/**
 * The command set behind the header prompt.
 * `run` and `complete` are pure: they return what to print, what the input
 * should become, and optionally where to go.
 */
export type ShellResult = { output: string[]; navigate?: string; clear?: boolean };

export const HELP = [
  'cd <page>  go to a page',
  'ls         list pages',
  'whoami     about the club',
  'join       become a member',
  'clear      clear screen',
];

/** Commands offered by tab completion (hidden easter eggs are left out). */
export const COMMANDS = ['cd', 'clear', 'help', 'join', 'ls', 'whoami'];

/** Arguments `cd` completes to: each page as a directory, like bash. */
const DIRECTORIES = navItems.map((item) => `${item.command}/`);

export type Completion = { value: string; candidates?: string[] };

function commonPrefix(words: string[]): string {
  let prefix = words[0] ?? '';
  for (const w of words) while (!w.startsWith(prefix)) prefix = prefix.slice(0, -1);
  return prefix;
}

/**
 * Bash-style completion for the word under the cursor (always the last word).
 *   one match        complete it (commands get a trailing space, directories a slash)
 *   several matches  complete to their longest common prefix; if that adds
 *                    nothing and this is the second Tab in a row, list them
 *   empty input      complete to `help`, the one command a newcomer needs
 */
export function complete(input: string, repeatedTab: boolean): Completion {
  if (input.trim() === '') return { value: 'help' };

  const firstSpace = input.indexOf(' ');
  const completingCommand = firstSpace === -1;
  const head = completingCommand ? '' : input.slice(0, input.lastIndexOf(' ') + 1);
  const word = completingCommand ? input : input.slice(head.length);

  let pool: string[];
  let suffix: string;
  if (completingCommand) {
    pool = COMMANDS;
    suffix = ' ';
  } else if (input.slice(0, firstSpace) === 'cd' && head.trim() === 'cd') {
    pool = DIRECTORIES;
    suffix = '';
  } else {
    return { value: input };
  }

  const matches = pool.filter((c) => c.startsWith(word.toLowerCase()));
  if (matches.length === 0) return { value: input };
  if (matches.length === 1) return { value: head + matches[0] + suffix };

  const prefix = commonPrefix(matches);
  if (prefix.length > word.length) return { value: head + prefix };
  return repeatedTab ? { value: input, candidates: matches } : { value: input };
}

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
