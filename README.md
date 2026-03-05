# CodeMap

> Export any GitHub repository's directory structure as **JSON · YAML · XML · Properties**

A lightweight, purely front-end web app. No backend, no login required — just paste a GitHub URL and get a structured file tree instantly.

![CodeMap screenshot](src/assets/example.jpg)

## Features

- **Multiple output formats** — JSON, YAML, XML, and flat Properties (path list)
- **Include Filter** — whitelist mode: keep only the file types you care about (great for i18n / translation workflows)
  - One-click presets: Markdown, Properties, JSON, YAML, Gettext, XLIFF, .resx, .strings, **All i18n**
  - Presets toggle on/off with a second click
- **Ignore Rules** — blacklist mode: exclude paths using glob patterns or regex (`/pattern/flags`)
  - Built-in defaults: `.git`, `node_modules`, `.DS_Store`
  - Upload a JSON config file for reusable rule sets
- **Private repo support** — optional Personal Access Token (kept in memory only, never stored)
- **Copy & Download** — one-click copy to clipboard or download as a file
- **Truncation warning** — alerts when the GitHub API response exceeds 7 MB

## Use Cases

| Scenario | Config |
|----------|--------|
| Export full repo structure | Default settings |
| Find all translatable files | Enable Include Filter → click **All i18n** |
| Export only Markdown docs | Enable Include Filter → click **Markdown** |
| Exclude build artifacts | Add `dist/**`, `build/**` to Ignore Rules |
| Private repo | Enter a Personal Access Token |

## Getting Started

### Local Development

```bash
git clone https://github.com/imze/codemap.git
cd codemap
npm install
npm run dev
```

Open http://localhost:5173

### Build

```bash
npm run build
# Output in dist/
```

## Output Formats

### JSON
```json
{
  "name": "my-repo",
  "type": "directory",
  "path": "",
  "children": [
    {
      "name": "src",
      "type": "directory",
      "path": "src",
      "children": [
        { "name": "main.ts", "type": "file", "path": "src/main.ts" }
      ]
    }
  ]
}
```

### YAML
```yaml
name: my-repo
type: directory
path: ""
children:
  - name: src
    type: directory
    path: src
    children:
      - name: main.ts
        type: file
        path: src/main.ts
```

### XML
```xml
<?xml version="1.0" encoding="UTF-8"?>
<directory name="my-repo" path="">
  <directory name="src" path="src">
    <file name="main.ts" path="src/main.ts"/>
  </directory>
</directory>
```

### Properties
```properties
# repository: my-repo
# files: 42  dirs: 10

src/i18n/en.json
src/i18n/zh.json
docs/README.md
```

## Ignore Rules Config File

Upload a JSON file to apply reusable ignore patterns:

```json
{
  "patterns": [
    "dist/**",
    "**/*.test.*",
    "/\\.stories\\./",
    "storybook-static/**"
  ]
}
```

Patterns starting and ending with `/` are treated as regular expressions.

## Tech Stack

- [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vite.dev)
- [minimatch](https://github.com/isaacs/minimatch) — glob pattern matching
- GitHub REST API (`/git/trees/{sha}?recursive=1`)

## GitHub API Rate Limits

| Auth | Limit |
|------|-------|
| Unauthenticated | 60 requests / hour |
| Personal Access Token | 5,000 requests / hour |

For frequent use, add a [Personal Access Token](https://github.com/settings/tokens) (read-only `public_repo` scope is sufficient for public repos).

## License

MIT
