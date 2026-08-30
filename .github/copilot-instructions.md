# Copilot Instructions for AI Agents

<!-- Keep this file synchronized with the project structure, conventions, and dependencies. -->

## Project Overview

<!-- Core context for AI agents: stack, layout, and application entry point. -->

- This is a React single-page application bootstrapped with [Create React App][cra-docs].
- Source code lives in the `src/` directory. Static assets and the HTML template are in `public/`.
- The entry point is `src/index.js`, which renders the `App` component from `src/App.js` into the DOM element with id `root` in `public/index.html`.

## Key Workflows

<!-- Standard npm scripts and their purpose. -->

| Command | Purpose | Notes |
| --- | --- | --- |
| `npm start` | Start the development server. | Runs on [http://localhost:3000](http://localhost:3000). |
| `npm test` | Run the test suite. | Uses Jest and React Testing Library. |
| `npm run build` | Build for production. | Outputs static files to `build/`. |
| `npm run eject` | Eject configuration. | Irreversible; exposes build configuration. |

## Testing

<!-- Testing setup and conventions. -->

- Tests are co-located with source files (for example, `src/App.test.js`).
- Jest DOM matchers are configured in `src/setupTests.js`.
- Use React Testing Library for component tests.

## Project Conventions

<!-- Rules that keep the codebase consistent. -->

- Use functional React components and hooks. Class components are not present.
- Import CSS per component (for example, `App.css` for `App.js`).
- All assets referenced in `public/index.html` must exist in `public/`.
- Do not modify files in `build/` or `node_modules/`.

## External Dependencies

<!-- Core libraries and backend status. -->

- Major dependencies: `react`, `react-dom`, `react-scripts`, `@testing-library/*`, `web-vitals`.
- No custom backend or API integration is present by default.

## Patterns & Structure

<!-- Where to find main logic, styling, and performance hooks. -->

- Main UI logic is in `src/App.js`.
- App styling is split between `src/App.css` and `src/index.css`.
- Performance metrics can be logged by passing a function to `reportWebVitals` in `src/index.js`.

## Examples

<!-- Actionable patterns for common changes. -->

### Add a new component

1. Create a new `.js` file in `src/`.
2. Import the component in `src/App.js`.
3. Use it as a JSX tag.

### Add a test

1. Create a new `.test.js` file in `src/`.
2. Use React Testing Library patterns.

## References

<!-- Links to additional documentation. -->

- See `README.md` for available scripts and Create React App documentation links.
- For advanced configuration, see the official [CRA docs][cra-docs].

---

<!-- Maintenance reminder for human and AI editors. -->

**If you update project structure or conventions, update this file to keep AI agents productive.**

<!-- Centralized reference definitions to avoid repeating URLs. -->
[cra-docs]: https://facebook.github.io/create-react-app/docs/getting-started