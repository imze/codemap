import React, { useState } from 'react';

interface Props {
  onFetch: (url: string, token: string, branch: string) => void;
  loading: boolean;
  error: string | null;
}

export default function RepoInput({ onFetch, loading, error }: Props) {
  const [url, setUrl] = useState('');
  const [token, setToken] = useState('');
  const [branch, setBranch] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim()) onFetch(url.trim(), token.trim(), branch.trim());
  };

  return (
    <div className="card">
      <h2 className="section-title">Repository</h2>
      <form onSubmit={handleSubmit} className="form-stack">
        <div className="form-group">
          <label htmlFor="repo-url">GitHub URL</label>
          <input
            id="repo-url"
            type="url"
            placeholder="https://github.com/owner/repo"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
            className="input"
          />
        </div>
        <div className="form-group">
          <label htmlFor="branch">Branch <span className="optional">(optional)</span></label>
          <input
            id="branch"
            type="text"
            placeholder="main"
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            className="input"
          />
        </div>
        <div className="form-group">
          <label htmlFor="token">
            Personal Access Token <span className="optional">(optional, for private repos / higher rate limit)</span>
          </label>
          <input
            id="token"
            type="password"
            placeholder="ghp_..."
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="input"
          />
        </div>
        {error && <div className="error-box">{error}</div>}
        <button type="submit" disabled={loading || !url.trim()} className="btn-primary">
          {loading ? (
            <span className="btn-loading">
              <span className="spinner" /> Fetching...
            </span>
          ) : (
            'Fetch Tree'
          )}
        </button>
      </form>
    </div>
  );
}
