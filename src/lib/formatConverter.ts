import type { TreeNode } from '../types/tree';

export type OutputFormat = 'json' | 'yaml' | 'xml' | 'properties';

// ── JSON ─────────────────────────────────────────────────────────────────────
export function toJson(tree: TreeNode): string {
  return JSON.stringify(tree, null, 2);
}

// ── YAML ─────────────────────────────────────────────────────────────────────
function yamlStr(s: string): string {
  if (s === '') return '""';
  if (/[\s:#\[\]{},&*?|<>=!%@`"'\\]/.test(s) || /^(true|false|null|~|\d)/.test(s)) {
    return `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
  }
  return s;
}

function nodeToYamlLines(node: TreeNode, indent: number): string[] {
  const pad = ' '.repeat(indent);
  const lines: string[] = [
    `${pad}name: ${yamlStr(node.name)}`,
    `${pad}type: ${node.type}`,
    `${pad}path: ${yamlStr(node.path)}`,
  ];
  if (node.children && node.children.length > 0) {
    lines.push(`${pad}children:`);
    for (const child of node.children) {
      const childLines = nodeToYamlLines(child, indent + 4);
      childLines[0] = `${pad}  - ` + childLines[0].trimStart();
      lines.push(...childLines);
    }
  }
  return lines;
}

export function toYaml(tree: TreeNode): string {
  return nodeToYamlLines(tree, 0).join('\n');
}

// ── XML ──────────────────────────────────────────────────────────────────────
function xmlEscape(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function nodeToXml(node: TreeNode, indent: number): string {
  const pad = '  '.repeat(indent);
  const tag = node.type === 'directory' ? 'directory' : 'file';
  const attrs = ` name="${xmlEscape(node.name)}" path="${xmlEscape(node.path)}"`;
  if (node.type === 'file' || !node.children || node.children.length === 0) {
    return `${pad}<${tag}${attrs}/>`;
  }
  const children = node.children.map((c) => nodeToXml(c, indent + 1)).join('\n');
  return `${pad}<${tag}${attrs}>\n${children}\n${pad}</${tag}>`;
}

export function toXml(tree: TreeNode): string {
  return `<?xml version="1.0" encoding="UTF-8"?>\n` + nodeToXml(tree, 0);
}

// ── Properties ───────────────────────────────────────────────────────────────
function collectPaths(node: TreeNode, lines: string[]) {
  if (node.type === 'file') {
    lines.push(node.path);
  } else {
    for (const child of node.children ?? []) collectPaths(child, lines);
  }
}

export function toProperties(tree: TreeNode, stats: { files: number; dirs: number } | null): string {
  const filePaths: string[] = [];
  collectPaths(tree, filePaths);
  const header = [
    `# repository: ${tree.name}`,
    stats ? `# files: ${stats.files}  dirs: ${stats.dirs}` : '',
  ].filter(Boolean).join('\n');
  return header + '\n\n' + filePaths.join('\n');
}

// ── Helpers ───────────────────────────────────────────────────────────────────
export const FORMAT_EXT: Record<OutputFormat, string> = {
  json: 'json',
  yaml: 'yaml',
  xml: 'xml',
  properties: 'properties',
};

export const FORMAT_MIME: Record<OutputFormat, string> = {
  json: 'application/json',
  yaml: 'text/yaml',
  xml: 'application/xml',
  properties: 'text/plain',
};
