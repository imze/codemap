import { useState } from 'react';
import RepoInput from './components/RepoInput';
import IgnoreRules from './components/IgnoreRules';
import IncludeFilter from './components/IncludeFilter';
import JsonOutput from './components/JsonOutput';
import { fetchRepoTree } from './lib/github';
import { applyIgnoreRules, applyIncludeFilter } from './lib/ignoreFilter';
import { buildTree, countStats } from './lib/treeBuilder';
import type { TreeNode } from './types/tree';
import './App.css';

export default function App() {
  const [patterns, setPatterns] = useState<string[]>([]);
  const [useDefaults, setUseDefaults] = useState(true);
  const [includePatterns, setIncludePatterns] = useState<string[]>([]);
  const [includeEnabled, setIncludeEnabled] = useState(false);
  const [tree, setTree] = useState<TreeNode | null>(null);
  const [stats, setStats] = useState<{ files: number; dirs: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [truncated, setTruncated] = useState(false);

  const handleFetch = async (url: string, token: string, branch: string) => {
    setLoading(true);
    setError(null);
    setTree(null);
    setStats(null);
    try {
      const { items, repoName, truncated: trunc } = await fetchRepoTree(url, token || undefined, branch || undefined);
      const excluded = applyIgnoreRules(items, patterns, useDefaults);
      const filtered = includeEnabled && includePatterns.length > 0
        ? applyIncludeFilter(excluded, includePatterns)
        : excluded;
      const built = buildTree(filtered, repoName);
      setTree(built);
      setStats(countStats(built));
      setTruncated(trunc);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>CodeMap</h1>
        <p className="app-subtitle">Export any GitHub repository's directory structure as JSON · YAML · XML · Properties</p>
      </header>
      <main className="app-main">
        <aside className="sidebar">
          <RepoInput onFetch={handleFetch} loading={loading} error={error} />
          <IncludeFilter
            patterns={includePatterns}
            enabled={includeEnabled}
            onPatternsChange={setIncludePatterns}
            onEnabledChange={setIncludeEnabled}
          />
          <IgnoreRules
            patterns={patterns}
            useDefaults={useDefaults}
            onPatternsChange={setPatterns}
            onDefaultsToggle={setUseDefaults}
          />
        </aside>
        <section className="content">
          <JsonOutput tree={tree} stats={stats} truncated={truncated} />
        </section>
      </main>
    </div>
  );
}
