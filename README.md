# Codebase Analyzer

A smart browser-based app that analyzes a codebase locally and shows language statistics, dependency intelligence, code quality warnings, duplicate files, and folder structure.

## Features

- Smart language detection using file extension and content hints
- `.h` file detection for C/C++ based on code content
- Code statistics dashboard
- Total LOC, code lines, comment lines, and blank lines
- Language percentage chart
- Dependency intelligence
- Python `requirements.txt` parser
- Node `package.json` parser
- Java `pom.xml` parser
- Bonus unused dependency detection using import matching
- Code quality checker
- Large file warning
- Refactor needed warning for very large files
- Duplicate file detection
- Folder structure visualization in tree format
- Runs fully in the browser, so files stay local

## Folder Structure

```text
codebase-analyzer/
|-- index.html
|-- styles.css
|-- app.js
|-- server.js
|-- package.json
|-- README.md
`-- .gitignore
```

## Run In VS Code

1. Open the `codebase-analyzer` folder in VS Code.
2. Open the terminal.
3. Run:

```bash
npm start
```

4. Open `http://localhost:3000` in your browser.

You can also run it without npm by opening `index.html` directly in your browser.

## How To Use

1. Click `Folder` to scan a project folder.
2. Click `Files` to scan selected files.
3. Or drag and drop files into the upload area.
4. Click `Load sample` to preview all features instantly.

## Notes

- Unused dependency detection is heuristic-based. It checks manifest dependencies against import statements in scanned source files.
- Browser folder upload works best in Chrome, Edge, and other Chromium-based browsers.
- Binary files and common build folders like `node_modules`, `dist`, `build`, and `.git` are skipped.

## License

MIT
