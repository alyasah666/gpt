# DevFlow

> A modern, local-first developer productivity toolkit.

![License](https://img.shields.io/badge/License-MIT-blue)
![Version](https://img.shields.io/badge/Version-1.0.0-purple)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-yellow)
![Build](https://img.shields.io/badge/Build-Vite-646CFF)

## Overview

DevFlow brings essential developer utilities into a single,
responsive workspace. It is designed for students, developers
and programming enthusiasts.

All tools operate locally in the browser without requiring
a backend, account or API key.

## Features

- JSON formatting, validation and minification
- Code snippet creation, editing, searching and deletion
- Unicode-compatible Base64 encoding and decoding
- Word and character counting
- Text case conversion
- Live Markdown preview
- Dark and light themes
- Responsive interface
- Local browser storage

## Technology Stack

- HTML5
- CSS3
- Vanilla JavaScript
- Vite
- Web Storage API

## Screenshots

Screenshots will be added in a future release.

## Getting Started

### Prerequisites

- Node.js 20.19+ or 22.12+
- npm
- Git

### Installation

```bash
git clone https://github.com/YOUR_USERNAME/devflow.git

cd devflow

npm install

npm run dev
```

Open the local URL displayed in your terminal.

Default address:

http://localhost:5173

### Production Build

```bash
npm run build
```

The production-ready files will be generated in `dist/`.

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```text
devflow/
├── index.html
├── style.css
├── app.js
├── package.json
├── README.md
├── LICENSE
└── .gitignore
```

## Privacy

Tool inputs are processed in the browser.

Code snippets and theme preferences are stored using
localStorage. Clearing browser storage will remove them.

The application does not require a backend or analytics.

Google Fonts is used for typography, with system-font
fallbacks when unavailable.

Do not store passwords, API keys or other secrets
in the snippet manager.

## Markdown Support

The preview supports:

- Headings
- Paragraphs
- Bold and italic text
- Inline code
- Fenced code blocks
- Unordered lists

Raw HTML is displayed as text.

## Roadmap

- [ ] CSV to JSON converter
- [ ] Timestamp converter
- [ ] Colour palette generator
- [ ] Diff viewer
- [ ] Syntax highlighting
- [ ] Export and import snippets
- [ ] Progressive Web App support
- [ ] Automated unit tests

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Push your branch.
5. Open a pull request.

## Author

Al Yasah

## License

This project is licensed under the MIT License.

See [LICENSE](LICENSE) for details.
