import React, { useRef, useState } from 'react';
import type { IgnoreConfig } from '../types/tree';

interface Props {
  patterns: string[];
  useDefaults: boolean;
  onPatternsChange: (patterns: string[]) => void;
  onDefaultsToggle: (v: boolean) => void;
}

export default function IgnoreRules({ patterns, useDefaults, onPatternsChange, onDefaultsToggle }: Props) {
  const [input, setInput] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const addPattern = () => {
    const val = input.trim();
    if (val && !patterns.includes(val)) {
      onPatternsChange([...patterns, val]);
    }
    setInput('');
  };

  const removePattern = (p: string) => {
    onPatternsChange(patterns.filter((x) => x !== p));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addPattern();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const json = JSON.parse(ev.target?.result as string) as IgnoreConfig;
        if (!Array.isArray(json.patterns)) throw new Error('Missing "patterns" array');
        const merged = [...new Set([...patterns, ...json.patterns.map((p) => String(p))])];
        onPatternsChange(merged);
      } catch (err) {
        alert('Invalid config file: ' + (err as Error).message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="card">
      <h2 className="section-title">Ignore Rules</h2>

      <label className="toggle-row">
        <input
          type="checkbox"
          checked={useDefaults}
          onChange={(e) => onDefaultsToggle(e.target.checked)}
        />
        <span>Include defaults <code>.git</code>, <code>node_modules</code>, <code>.DS_Store</code></span>
      </label>

      <div className="add-rule-row">
        <input
          type="text"
          placeholder="e.g.  dist/**  or  /\\.test\\./  "
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="input"
        />
        <button onClick={addPattern} className="btn-secondary">Add</button>
      </div>

      <div className="tag-list">
        {patterns.length === 0 && <span className="empty-hint">No custom rules</span>}
        {patterns.map((p) => (
          <span key={p} className="tag">
            {p}
            <button onClick={() => removePattern(p)} className="tag-remove" title="Remove">×</button>
          </span>
        ))}
      </div>

      <div className="upload-row">
        <button onClick={() => fileRef.current?.click()} className="btn-secondary">
          Upload Config JSON
        </button>
        <span className="upload-hint">Format: <code>{"{ \"patterns\": [\"*.log\"] }"}</code></span>
        <input ref={fileRef} type="file" accept=".json" onChange={handleFileUpload} style={{ display: 'none' }} />
      </div>
    </div>
  );
}
