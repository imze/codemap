import React, { useState } from 'react';

interface Props {
  patterns: string[];
  enabled: boolean;
  onPatternsChange: (patterns: string[]) => void;
  onEnabledChange: (v: boolean) => void;
}

const PRESETS: { label: string; title: string; patterns: string[] }[] = [
  {
    label: 'Markdown',
    title: '文档类：.md .mdx',
    patterns: ['**/*.md', '**/*.mdx'],
  },
  {
    label: 'Properties',
    title: 'Java i18n：.properties',
    patterns: ['**/*.properties'],
  },
  {
    label: 'JSON',
    title: 'JSON 配置/i18n：.json',
    patterns: ['**/*.json'],
  },
  {
    label: 'YAML',
    title: 'YAML 配置：.yaml .yml',
    patterns: ['**/*.yaml', '**/*.yml'],
  },
  {
    label: 'Gettext',
    title: 'GNU Gettext：.po .pot',
    patterns: ['**/*.po', '**/*.pot'],
  },
  {
    label: 'XLIFF',
    title: 'XLIFF 翻译格式：.xliff .xlf',
    patterns: ['**/*.xliff', '**/*.xlf'],
  },
  {
    label: '.resx',
    title: '.NET 资源文件：.resx',
    patterns: ['**/*.resx'],
  },
  {
    label: '.strings',
    title: 'iOS 本地化：.strings .stringsdict',
    patterns: ['**/*.strings', '**/*.stringsdict'],
  },
  {
    label: 'All i18n',
    title: '以上全部翻译相关格式',
    patterns: [
      '**/*.md', '**/*.mdx',
      '**/*.properties',
      '**/*.json',
      '**/*.yaml', '**/*.yml',
      '**/*.po', '**/*.pot',
      '**/*.xliff', '**/*.xlf',
      '**/*.resx',
      '**/*.strings', '**/*.stringsdict',
    ],
  },
];

export default function IncludeFilter({ patterns, enabled, onPatternsChange, onEnabledChange }: Props) {
  const [input, setInput] = useState('');

  const addPattern = (p: string) => {
    if (p && !patterns.includes(p)) onPatternsChange([...patterns, p]);
  };

  const isPresetActive = (presetPatterns: string[]) =>
    presetPatterns.every((p) => patterns.includes(p));

  const togglePreset = (presetPatterns: string[]) => {
    if (isPresetActive(presetPatterns)) {
      onPatternsChange(patterns.filter((p) => !presetPatterns.includes(p)));
    } else {
      onPatternsChange([...new Set([...patterns, ...presetPatterns])]);
    }
  };

  const removePattern = (p: string) => {
    onPatternsChange(patterns.filter((x) => x !== p));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addPattern(input.trim());
      setInput('');
    }
  };

  return (
    <div className={`card ${!enabled ? 'card-disabled' : ''}`}>
      <div className="include-header">
        <h2 className="section-title" style={{ marginBottom: 0 }}>Include Filter</h2>
        <label className="toggle-switch" title="启用后只保留匹配的文件，目录结构自动保留">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => onEnabledChange(e.target.checked)}
          />
          <span className="toggle-track" />
          <span className="toggle-label">{enabled ? 'ON' : 'OFF'}</span>
        </label>
      </div>
      <p className="include-hint">
        启用后只输出匹配的文件（白名单），用于仅导出需翻译的文件结构。
      </p>

      <div className={`include-body ${!enabled ? 'include-body--disabled' : ''}`}>
        <div className="preset-label">快捷预设</div>
        <div className="preset-grid">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              className={`btn-preset ${isPresetActive(preset.patterns) ? 'btn-preset--active' : ''}`}
              title={preset.title}
              onClick={() => togglePreset(preset.patterns)}
              disabled={!enabled}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="add-rule-row" style={{ marginTop: 10 }}>
          <input
            type="text"
            placeholder="自定义 glob，如 **/*.txt"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="input"
            disabled={!enabled}
          />
          <button
            onClick={() => { addPattern(input.trim()); setInput(''); }}
            className="btn-secondary"
            disabled={!enabled}
          >
            Add
          </button>
        </div>

        <div className="tag-list" style={{ marginTop: 8 }}>
          {patterns.length === 0
            ? <span className="empty-hint">无规则（将输出全部文件）</span>
            : patterns.map((p) => (
              <span key={p} className="tag tag--include">
                {p}
                <button onClick={() => removePattern(p)} className="tag-remove" title="Remove" disabled={!enabled}>×</button>
              </span>
            ))
          }
        </div>
      </div>
    </div>
  );
}
