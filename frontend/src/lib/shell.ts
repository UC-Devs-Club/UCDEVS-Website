// Slug, title and blurb of each project, written by scripts/build-content.mts (small on purpose:
// this file runs in the browser).
import projectIndex from '@/generated/project-index.json';
import type { ProjectIndexEntry } from './content/schema';
import { navItems, site } from './site';

const projects = projectIndex as ProjectIndexEntry[];

/**
 * The command set behind the header prompt.
 * `run` and `complete` are pure: they return what to print, what the input
 * should become, and optionally where to go.
 */
export type ShellResult = { output: string[]; navigate?: string; clear?: boolean };

export const HELP = [
  'cd <page>             go to a page',
  'cd projects/<name>    open a project',
  'ls [projects]         list pages, or projects',
  'cat projects/<name>   show a project',
  'whoami                about the club',
  'join                  become a member',
  'clear                 clear screen',
];

/** Commands offered by tab completion (hidden easter eggs are left out). */
export const COMMANDS = ['cat', 'cd', 'clear', 'help', 'join', 'ls', 'whoami'];

/** Arguments `cd` completes to: each page as a directory, like bash. */
const DIRECTORIES = navItems.map((item) => `${item.command}/`);
/** Each project as a path under projects/. */
const PROJECT_PATHS = projects.map((p) => `projects/${p.slug}`);

/** What the argument of each command can complete to. */
const ARGUMENTS: Record<string, string[]> = {
  cd: [...DIRECTORIES, ...PROJECT_PATHS],
  ls: ['projects/'],
  cat: PROJECT_PATHS,
};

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
  } else if (ARGUMENTS[head.trim()]) {
    const all = ARGUMENTS[head.trim()];
    // Like bash: projects/ first completes as a directory, its contents only once you're in it.
    pool = word.includes('/') ? all.filter((a) => a.includes('/') && !a.endsWith('/')) : all.filter((a) => !a.includes('/') || a.endsWith('/'));
    if (head.trim() === 'cat' && !word.includes('/')) pool = ['projects/'];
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
      if (target.startsWith('projects/')) {
        const project = findProject(target);
        if (project) return { output: [`→ /projects/${project.slug}`], navigate: `/projects/${project.slug}` };
        return { output: [`cd: no such project: ${target.slice('projects/'.length)}. try 'ls projects'`] };
      }
      const match = navItems.find((item) => item.command === target);
      if (match) return { output: [`→ ${match.href}`], navigate: match.href };
      return { output: [`cd: no such page: ${target}. try 'ls'`] };
    }
    case 'ls':
      if (target === 'projects') {
        return { output: projects.length ? [projects.map((p) => p.slug).join('   ')] : ['(no projects yet)'] };
      }
      if (target) return { output: [`ls: ${target}: not a directory. try 'ls' or 'ls projects'`] };
      return { output: [navItems.map((p) => `${p.command}/`).join('   ')] };
    case 'cat': {
      if (!target) return { output: ["cat: which project? try 'cat projects/<name>' (Tab completes)"] };
      const project = target.startsWith('projects/') ? findProject(target) : undefined;
      if (!project) return { output: [`cat: ${target}: no such file. try 'ls projects'`] };
      return { output: [project.title, project.blurb, `cd projects/${project.slug} to open it`] };
    }
    case 'help':
      return { output: HELP };
    case 'whoami':
      return { output: [site.description] };
    case 'join':
      return { output: ['membership is open. opening /join'], navigate: '/join' };
    case 'clear':
      return { output: [], clear: true };
    case 'sudo':
      return { output: ['nice try, try joining leadership for executive privileges.'] };
    default:
      return { output: [`command not found: ${cmd}. try 'help'`] };
  }
}

function findProject(path: string): ProjectIndexEntry | undefined {
  const slug = path.slice('projects/'.length).replace(/\/+$/, '');
  return projects.find((p) => p.slug === slug);
}
