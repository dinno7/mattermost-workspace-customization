# Repository Guidelines

## Project Structure

This customization plugin targets Mattermost 10.12.0. The root `plugin.json` defines the plugin ID, bundle entry points, and System Console settings schema. Go hooks, configuration, and HTTP handlers live in `server/`, with slash commands in `server/command/` and storage in `server/store/kvstore/`. The React and TypeScript webapp lives in `webapp/src/`. Its `index.tsx` registers Mattermost components, and `AdminSettings.tsx` contains the embedded-app settings editor. Put bundled assets in `assets/` and public static files in `public/`. Build and deployment tools live in `build/`.

## Build, Test, and Development

Use the Go version and toolchain in `go.mod` and Node 20.11 from `.nvmrc` (`nvm use`).

- `make` runs style checks and tests, then builds the plugin bundle under `dist/`. Use `make dist` for packaging alone.
- `make apply` regenerates the Go and TypeScript manifest files from `plugin.json`.
- `make check-style` validates the manifest and runs ESLint, TypeScript checks, Go vet, and golangci-lint.
- `make deploy` builds and installs the plugin on a development Mattermost instance. Enable plugin uploads and use local mode or set `MM_SERVICESETTINGS_SITEURL` and `MM_ADMIN_TOKEN` in your shell.

## Coding Style and Naming

Follow `.editorconfig`. Format Go with `gofmt` and use tabs for Go and Makefiles. Use four spaces for JavaScript, TypeScript, and JSON, with two spaces in `webapp/package.json`. Use PascalCase for React component names, as in `AdminSettings.tsx`. Update `plugin.json` when changing the manifest and regenerate its derived files with `make apply`.

## Testing

Run `make test` from the root to prepare the generated manifest and run both suites. Put Go tests beside the code in `*_test.go` files with `TestXxx` functions. Put webapp Jest tests in nearby `*.test.tsx` files. Run `make coverage` for the Go coverage report.

## Commits and Pull Requests

Follow the existing short `feat: init` commit style and use a subject that summarizes the change. In pull requests, describe the user-facing behavior, list the checks you ran, and link related issues when available. Include screenshots for visible changes, including System Console settings.
