# Core React Project

A React component library and application scaffold built with TypeScript, Vite, and Tailwind CSS.

## Tech Stack

- **React 19** with TypeScript
- **Vite 7** for bundling and dev server
- **Tailwind CSS 4** for styling
- **React Router 7** for routing
- **i18next** for internationalization (English, Hindi)
- **Storybook 10** for component development and documentation
- **ESLint + Prettier** for code quality

## Project Structure

```
src/
├── components/       # Reusable UI components (Button, etc.)
├── context/          # React context providers
│   ├── language/     # Language/locale management
│   └── theme/        # Theme management
├── i18n/             # i18next config and locale files
├── layouts/          # Page layout wrappers
├── pages/            # Route-level page components
├── routes/           # Route definitions and paths
└── assets/           # Static assets (SVGs, images)
```

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Storybook

```bash
npm run storybook
```

### Build

```bash
npm run build
```

### Linting & Formatting

```bash
npm run lint
npm run format
npm run format:check
```
