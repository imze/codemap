import type { GithubTreeItem, TreeNode } from '../types/tree';

export function buildTree(items: GithubTreeItem[], repoName: string): TreeNode {
  const root: TreeNode = {
    name: repoName,
    type: 'directory',
    path: '',
    children: [],
  };

  // Sort so directories come before files, then alphabetically
  const sorted = [...items].sort((a, b) => {
    if (a.type !== b.type) return a.type === 'tree' ? -1 : 1;
    return a.path.localeCompare(b.path);
  });

  const dirMap = new Map<string, TreeNode>();
  dirMap.set('', root);

  for (const item of sorted) {
    const parts = item.path.split('/');
    const name = parts[parts.length - 1];
    const parentPath = parts.slice(0, -1).join('/');

    const node: TreeNode = {
      name,
      type: item.type === 'tree' ? 'directory' : 'file',
      path: item.path,
    };
    if (item.type === 'tree') {
      node.children = [];
      dirMap.set(item.path, node);
    }

    let parent = dirMap.get(parentPath);
    if (!parent) {
      // Create missing intermediate directories
      parent = ensureDir(parentPath, dirMap, root);
    }
    parent.children = parent.children ?? [];
    parent.children.push(node);
  }

  return root;
}

function ensureDir(path: string, dirMap: Map<string, TreeNode>, root: TreeNode): TreeNode {
  if (dirMap.has(path)) return dirMap.get(path)!;
  const parts = path.split('/');
  const name = parts[parts.length - 1];
  const parentPath = parts.slice(0, -1).join('/');
  const parent = parentPath === '' ? root : ensureDir(parentPath, dirMap, root);
  const node: TreeNode = { name, type: 'directory', path, children: [] };
  dirMap.set(path, node);
  parent.children = parent.children ?? [];
  parent.children.push(node);
  return node;
}

export function countStats(node: TreeNode): { files: number; dirs: number } {
  let files = 0;
  let dirs = 0;
  function walk(n: TreeNode) {
    if (n.type === 'file') {
      files++;
    } else {
      if (n.path !== '') dirs++; // don't count root
      for (const child of n.children ?? []) walk(child);
    }
  }
  walk(node);
  return { files, dirs };
}
