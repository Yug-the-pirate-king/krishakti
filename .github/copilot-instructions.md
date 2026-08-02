# Copilot Instructions for AI Agents

## Project Overview
- This is a modern React single-page application built with Vite.
- Application source code lives in `src/`. Static assets and the HTML entry point are in `public/`.
- The application entry point is `src/main.jsx` (or `src/index.js`), which mounts the `App` component into the DOM element with id `root` in `public/index.html` using React 18's `createRoot` API.

## Development Workflows
- **Install dependencies:** `npm install`
- **Start development server:** `npm run dev` (runs on http://localhost:5173 by default)
- **Run tests:** `npm test` (uses Vitest and React Testing Library)
- **Build for production:** `npm run build` (outputs optimized assets to `dist/`)
- **Preview production build:** `npm run preview`

## Testing
- Tests are co-located with source files using the `.test.{js,jsx}` naming convention (e.g., `src/App.test.jsx`).
- Prefer React Testing Library for component tests.
- Use `screen` and user-centric queries; avoid testing implementation details.
- Keep `src/setupTests.js` (or `src/test/setup.js`) for global test configuration only.

## Project Conventions
- Use functional components and React Hooks. Class components are not permitted.
- Co-locate styles with components (e.g., `App.css` for `App.jsx`), or use CSS Modules / a styled-component library if the project adopts one.
- All assets referenced in `public/index.html` must exist in `public/`.
- Do not edit generated files in `dist/`, `build/`, or `node_modules/`.

## Dependencies
- Major dependencies: `react`, `react-dom`, and the Vite ecosystem.
- Testing: `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`.
- No custom backend or API integration is included by default.

## Architecture
- Main application logic and routing belong in `src/App.jsx` and its sub-components.
- Global styles live in `src/index.css`; component-specific styles live alongside their components.
- Performance metrics can be reported by providing a callback to `reportWebVitals` in the entry file.

## Examples
- To add a new component, create a `.jsx` file in `src/`, import it into `App.jsx`, and render it as a JSX element.
- To add a test, create a `.test.jsx` file next to the component under test and follow React Testing Library patterns.

## Resources
- See `README.md` for project-specific setup and available scripts.
- For React guidance, refer to the official [React documentation](https://react.dev/).
- For Vite configuration details, see the [Vite docs](https://vitejs.dev/guide/).

---

**Keep this file up to date whenever project structure, conventions, or tooling change so AI agents remain effective.**