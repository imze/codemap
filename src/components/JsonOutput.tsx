import { useState } from 'react';
import type { TreeNode } from '../types/tree';
import { toJson, toYaml, toXml, toProperties, FORMAT_EXT, FORMAT_MIME } from '../lib/formatConverter';
import type { OutputFormat } from '../lib/formatConverter';

interface Props {
  tree: TreeNode | null;
  stats: { files: number; dirs: number } | null;
  truncated: boolean;
}

const FORMATS: { id: OutputFormat; label: string }[] = [
  { id: 'json',       label: 'JSON' },
  { id: 'yaml',       label: 'YAML' },
  { id: 'xml',        label: 'XML' },
  { id: 'properties', label: 'Properties' },
];

function getContent(tree: TreeNode, format: OutputFormat, stats: { files: number; dirs: number } | null): string {
  switch (format) {
    case 'json':       return toJson(tree);
    case 'yaml':       return toYaml(tree);
    case 'xml':        return toXml(tree);
    case 'properties': return toProperties(tree, stats);
  }
}

export default function JsonOutput({ tree, stats, truncated }: Props) {
  const [format, setFormat] = useState<OutputFormat>('json');
  const [copied, setCopied] = useState(false);

  if (!tree) {
    return (
      <div className="card output-empty">
        <p>Fetch a repository to see its tree output here.</p>
      </div>
    );
  }

  const content = getContent(tree, format, stats);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([content], { type: FORMAT_MIME[format] });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${tree.name}-tree.${FORMAT_EXT[format]}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="card output-card">
      <div className="output-header">
        <div className="format-tabs">
          {FORMATS.map((f) => (
            <button
              key={f.id}
              className={`format-tab ${format === f.id ? 'format-tab--active' : ''}`}
              onClick={() => setFormat(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="output-actions">
          {stats && (
            <span className="stats-badge">
              {stats.dirs} dirs · {stats.files} files
            </span>
          )}
          {truncated && (
            <span className="warn-badge">⚠ Truncated (repo &gt;7MB)</span>
          )}
          <button onClick={handleCopy} className="btn-secondary">
            {copied ? 'Copied!' : 'Copy'}
          </button>
          <button onClick={handleDownload} className="btn-secondary">
            Download
          </button>
        </div>
      </div>
      <pre className="json-preview">{content}</pre>
    </div>
  );
}
