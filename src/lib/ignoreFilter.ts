import { minimatch } from 'minimatch';
import type { GithubTreeItem } from '../types/tree';

const DEFAULT_PATTERNS = ['.git', '.git/**', 'node_modules', 'node_modules/**', '.DS_Store'];

function isRegexPattern(pattern: string): boolean {
  return pattern.startsWith('/') && pattern.lastIndexOf('/') > 0;
}

function parseRegex(pattern: string): RegExp | null {
  const lastSlash = pattern.lastIndexOf('/');
  const body = pattern.slice(1, lastSlash);
  const flags = pattern.slice(lastSlash + 1);
  try {
    return new RegExp(body, flags);
  } catch {
    return null;
  }
}

function matchesPattern(path: string, pattern: string): boolean {
  if (isRegexPattern(pattern)) {
    const re = parseRegex(pattern);
    return re ? re.test(path) : false;
  }
  // Match both exact and as prefix (directory with children)
  if (minimatch(path, pattern, { dot: true, matchBase: true })) return true;
  // Allow matching directory contents: "dist/**" also applied as "dist"
  if (minimatch(path + '/', pattern + '/', { dot: true })) return true;
  return false;
}

// Include filter: only keep blob items matching at least one pattern.
// Directories are dropped — treeBuilder will reconstruct needed parent dirs via ensureDir.
export function applyIncludeFilter(
  items: GithubTreeItem[],
  patterns: string[]
): GithubTreeItem[] {
  if (patterns.length === 0) return items;
  return items.filter((item) => {
    if (item.type === 'tree') return false;
    return patterns.some((p) => matchesPattern(item.path, p));
  });
}

export function applyIgnoreRules(
  items: GithubTreeItem[],
  patterns: string[],
  includeDefaults: boolean = true
): GithubTreeItem[] {
  const allPatterns = includeDefaults ? [...DEFAULT_PATTERNS, ...patterns] : patterns;
  if (allPatterns.length === 0) return items;

  return items.filter((item) => {
    for (const pattern of allPatterns) {
      if (matchesPattern(item.path, pattern)) return false;
    }
    return true;
  });
}
