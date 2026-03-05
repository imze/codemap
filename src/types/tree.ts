export interface TreeNode {
  name: string;
  type: 'file' | 'directory';
  path: string;
  children?: TreeNode[];
}

export interface IgnoreConfig {
  patterns: string[];
}

export interface GithubTreeItem {
  path: string;
  type: 'blob' | 'tree';
  sha: string;
  url: string;
}
