# Copilot Instructions for AI Agents

## Project Overview
- This is a React single-page application bootstrapped with [Create React App](https://github.com/facebook/create-react-app).
- Source code lives in `src/`. Static assets and the HTML template live in `public/`.
- The entry point is `src/index.js`, which renders the `App` component from `src/App.js` into the DOM element with id `root` in `public/index.html`.
- If the project structure or conventions change, update this file so future AI agents stay productive.

## Key Workflows
- **Start development server:** `npm start`. By default it serves on `http://localhost:3000`. If port 3000 is occupied, CRA uses the next available port unless you override it with the `PORT` environment variable (e.g., `PORT=4000 npm start`).
- **Run tests:** `npm test`. Runs Jest in interactive watch mode by default; in CI use `CI=true npm test` for a single non-interactive run.
- **Build for production:** `npm run build`. Outputs optimized static files to `build/`, replacing any previous build output.
- **Eject configuration:** `npm run eject`. This is irreversible and exposes the underlying webpack/Babel configuration. Only eject if the same goal cannot be achieved through standard configuration or a CRA-compatible package.

## Testing
- Tests are colocated with source files and follow the `*.test.js` pattern (e.g., `src/App.test.js`).
- Jest DOM matchers and Testing Library are configured in `src/setupTests.js`.
- Use React Testing Library patterns (`render`, `screen`, `userEvent`). Prefer querying by role, label, or text and testing user-visible behavior over implementation details.

## Project Conventions
- Use functional React components and hooks. If you encounter legacy class components, prefer refactoring them to functional components with hooks while preserving behavior.
- Import CSS per component (e.g., `App.css` for `App.js`). Keep styles scoped to avoid unexpected global side effects.
- Any asset referenced in `public/index.html` must exist in `public/` at build time; missing files cause build or runtime errors.
- Do not edit files in `build/` or `node_modules/`. Also avoid manually editing lock files (`package-lock.json`/`yarn.lock`); let the package manager update them.
- Do not hardcode secrets, API keys, or backend URLs in source code. Use environment variables prefixed with `REACT_APP_` when needed.

## External Dependencies
- Major dependencies include `react`, `react-dom`, `react-scripts`, `@testing-library/*`, and `web-vitals`.
- Always verify versions and availability in `package.json` before assuming a package is installed.
- No custom backend or API integration is present by default. If one is added, document endpoints, required environment variables, and request/response shapes.

## Patterns & Structure
- Main UI logic and routing live in `src/App.js`.
- Global and component-level styling are in `src/App.css` and `src/index.css`.
- Optional performance metrics can be collected via `reportWebVitals` in `src/index.js`. Only supply a valid logging function; omit or guard it in development to avoid unnecessary overhead.

## Examples
- To add a new component, create a `.js` file in `src/`, import it in `App.js`, and use it as a JSX tag. Keep the component focused and colocate styles and tests.
- To add a test, create a `.test.js` file next to the source file and use React Testing Library patterns.
- To optimize performance, use `React.memo`, `useMemo`, and `useCallback` for expensive renders, and consider `React.lazy`/`Suspense` for code-splitting larger routes or features.

## Edge Cases & Pitfalls
- `npm start` may bind to a different port if 3000 is in use; check the console output.
- `npm run build` removes and recreates `build/`; do not treat `build/` as a stable storage location.
- `reportWebVitals` accepts an optional callback; passing a non-function value may cause warnings or runtime errors.
- Missing assets in `public/` referenced from `index.html` can fail silently or break the build depending on the setup.

## References
- See `README.md` for available scripts and Create React App documentation links.
- For advanced configuration, see the official [CRA docs](https://facebook.github.io/create-react-app/docs/getting-started).

---

**If you update project structure or conventions, update this file to keep AI agents productive.**