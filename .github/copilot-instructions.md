# Copilot Instructions for AI Agents

## Project Overview
- This is a React single-page application (SPA) bootstrapped with [Create React App](https://github.com/facebook/create-react-app).
- Source code lives in the `src/` directory. Static assets and the HTML template live in `public/`.
- The entry point is `src/index.js`. It renders the root `App` component (imported from `src/App.js`) into the DOM element with `id="root"` in `public/index.html`.
- Before rendering, verify that `document.getElementById('root')` returns a valid DOM node. If the root element is missing, log a clear error and halt rendering to avoid runtime crashes.

## Environment Requirements & Validation
- Run all npm scripts from the repository root (the directory containing `package.json`).
- Ensure Node.js and npm versions match the constraints declared in `package.json` (`engines`) or `.nvmrc` when available.
- Validate that required environment files (e.g., `.env` or `.env.local`) exist before relying on them. The default project does not require custom environment variables.
- Do not commit `node_modules/`, `build/`, or local environment files unless explicitly required.

## Key Workflows
- **Start development server:** `npm start`  
  - Serves the app at `http://localhost:3000` by default.
  - Requires the port to be free; if it is in use, CRA will prompt to use another port.
- **Run tests:** `npm test`  
  - Uses Jest and React Testing Library.
  - Runs in interactive watch mode by default; use `npm test -- --watchAll=false` for a single CI-friendly run.
- **Build for production:** `npm run build`  
  - Outputs optimized static files to `build/`.
  - Treat `build/` as ephemeral; do not edit files inside it manually.
- **Eject configuration:** `npm run eject`  
  - Irreversible. Only use when default CRA tooling cannot satisfy a requirement.
  - After ejecting, update this document to reflect the new `config/` and `scripts/` structure.

## Testing
- Tests are colocated with source files (e.g., `src/App.test.js` alongside `src/App.js`).
- Jest DOM matchers are configured in `src/setupTests.js`.
- Use React Testing Library for all component tests. Prefer queries that reflect how users interact with the UI (`getByRole`, `getByLabelText`, etc.).
- Test files must follow the naming pattern `*.test.js` (or `*.test.tsx` if the project is migrated to TypeScript).
- Handle async operations with `waitFor` and `findBy*` queries to avoid flaky tests.

## Project Conventions
- Use functional React components and hooks. Avoid introducing class components.
- Keep CSS scoped per component (e.g., `App.css` for `src/App.js`).
- Name component files with PascalCase (e.g., `UserProfile.js`) and use the same name for the default export.
- Validate that all assets referenced in `public/index.html` exist inside `public/` before building; missing assets will cause broken links in production.
- Do not modify files in `build/` or `node_modules/`.
- Prefer explicit prop validation or TypeScript types. If prop-types is available, define `propTypes` and `defaultProps` for reusable components.

## External Dependencies
- Major dependencies: `react`, `react-dom`, `react-scripts`, `@testing-library/*`, `web-vitals`.
- No custom backend or API integration is present by default.
- Before adding new dependencies, check that their license and Node version requirements are compatible with the project.
- Pin important dependency version ranges in `package.json` to reduce unexpected breaking changes.

## Error Handling & Defensive Patterns
- Wrap side effects (e.g., localStorage access, network calls, `reportWebVitals`) in `try/catch` blocks where failures are recoverable.
- In `src/index.js`, confirm `document.getElementById('root')` is non-null before calling `ReactDOM.createRoot` or `ReactDOM.render`.
- Provide a fallback UI or an error message when data required by a component is missing or invalid.
- Log meaningful errors via `console.error` or `reportWebVitals`, but avoid leaking sensitive data in production builds.
- When using `reportWebVitals`, pass a function that handles `null` or missing metrics gracefully.

## Patterns & Structure
- Main UI logic is in `src/App.js`.
- Global styles are in `src/index.css`; component-specific styles are in `src/App.css` and other per-component CSS files.
- Performance metrics can be logged by passing a reporting function to `reportWebVitals` in `src/index.js`.
- Keep state as close to where it is used as possible. Lift state up only when multiple components need to share it.
- Co-locate hooks, utilities, and constants that belong to a specific component near that component.

## Examples
- **Adding a new component**
  1. Create `src/UserProfile.js`.
  2. Export a functional component named `UserProfile`.
  3. Import and use it in `src/App.js` as `<UserProfile />`.
  4. If it accepts props, validate them with `propTypes` or TypeScript interfaces.
- **Adding a test**
  1. Create `src/UserProfile.test.js`.
  2. Import the component and use React Testing Library patterns.
  3. Render the component, simulate user interactions, and assert expected DOM outcomes.
- **Handling missing root element**
  ```js
  const rootElement = document.getElementById('root');
  if (!rootElement) {
    throw new Error(
      'Unable to mount the React application: DOM element with id "root" was not found.'
    );
  }
  ```

## References
- See `README.md` for available npm scripts and links to Create React App documentation.
- For advanced configuration, see the official [CRA documentation](https://facebook.github.io/create-react-app/docs/getting-started).
- See the [React Testing Library documentation](https://testing-library.com/docs/react-testing-library/intro/) for testing best practices.

---

**If you update project structure, conventions, dependencies, or build tooling, update this file immediately so AI agents remain productive and accurate.**