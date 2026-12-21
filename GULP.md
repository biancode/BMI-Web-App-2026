# Gulp Workflow & Usage Guide

This document describes how Gulp is configured, the available tasks, and how to use it for development and production builds in this project.

---

## Table of Contents
1. [Overview](#overview)
2. [Gulp via npm Scripts](#gulp-via-npm-scripts)
3. [Direct Gulp Tasks](#direct-gulp-tasks)
4. [Task Details & Pipeline](#task-details--pipeline)
5. [Output Structure (`dist/`)](#output-structure-dist)
6. [Gulp vs. Vite / Tailwind CLI Workflow](#gulp-vs-vite--tailwind-cli-workflow)
7. [Troubleshooting & Tips](#troubleshooting--tips)

---

## Overview

Gulp is used in this project as a task runner and build tool to bundle, optimize, minify, and serve the web application.

Key features handled by Gulp:
- **Tailwind CSS & PostCSS Compilation**: Processes `src/input.css` using `@tailwindcss/postcss` and `cssnano`, generating sourcemaps.
- **Page-Specific Styles**: Minifies all modular CSS files (`src/**/*.css`).
- **JavaScript Processing**: Minifies and uglifies JavaScript (`src/**/*.js`) via `gulp-terser` with sourcemaps.
- **HTML Minification**: Strips whitespace and comments across HTML files (`src/**/*.html`) via `gulp-htmlmin`.
- **Static Assets**: Copies fonts, images, and public assets (`public/**/*`) to `dist/`.
- **Live Development**: Live-reloading server with `BrowserSync` and file watchers.

---

## Gulp via npm Scripts

The recommended way to run Gulp tasks is through `npm` scripts defined in `package.json`:

| Command | Script Name | Description |
| :--- | :--- | :--- |
| `npm run build:dist` | `gulp build` | Cleans `dist/` and runs a full production build (styles, scripts, HTML, assets). |
| `npm run dev:gulp` | `gulp dev` | Builds the project and starts a BrowserSync development server with file watchers. |
| `npm run clean` | `gulp clean` | Removes the `dist/` directory. |
| `npm run release` | `gulp build` | Alias for producing a complete release build into `dist/`. |

---

## Direct Gulp Tasks

If you have `gulp` or `npx gulp` available, you can invoke individual tasks directly:

```bash
# Run default task (build + BrowserSync watch server)
npx gulp

# Clean build directory
npx gulp clean

# Run complete production build
npx gulp build

# Process all styles (Tailwind + page CSS)
npx gulp styles

# Process only Tailwind CSS
npx gulp styles:tailwind

# Process only page-specific CSS files
npx gulp styles:pages

# Minify JavaScript files
npx gulp scripts

# Minify HTML files
npx gulp html

# Copy static assets
npx gulp assets

# Start BrowserSync server with file watchers
npx gulp serve
```

---

## Task Details & Pipeline

The pipeline is defined in `gulpfile.js` and consists of modular tasks:

### 1. `cleanDist` (`clean`)
Deletes the `dist/` folder using Node's `fs.promises.rm` to ensure clean builds.

### 2. `buildTailwind` (`styles:tailwind`)
- **Input**: `src/input.css`
- **Transforms**: Processes Tailwind CSS via `@tailwindcss/postcss` and minifies using `cssnano`.
- **Sourcemaps**: Generates `.map` files.
- **Output**: Writes to `public/css/`, `dist/public/css/`, and `dist/css/`.
- **Live Reload**: Streams updates to BrowserSync.

### 3. `buildPageStyles` (`styles:pages`)
- **Input**: `src/**/*.css` (excluding `src/input.css`)
- **Transforms**: Minifies CSS files via `cssnano` and creates sourcemaps.
- **Output**: Mirrors structure into `dist/`.

### 4. `buildScripts` (`scripts`)
- **Input**: `src/**/*.js`
- **Transforms**: Minifies and compresses JS using `gulp-terser` and creates sourcemaps.
- **Output**: Mirrors structure into `dist/`.

### 5. `buildHTML` & `buildRootHTML` (`html`)
- **Input**: `src/**/*.html` and `src/index/index.html`
- **Transforms**: Removes comments and collapses whitespace using `gulp-htmlmin`.
- **Output**: Writes minified HTML files to `dist/` and root entrypoint `dist/index.html`.

### 6. `copyAssets` (`assets`)
- **Input**: All files in `public/**/*` (excluding raw CSS).
- **Output**: Copies assets preserving folder structure to `dist/public/` and `dist/`.

### 7. `serve` (`serve`)
- Starts BrowserSync on `http://localhost:5173`.
- Serves from `['dist', '.']` with `index/index.html` as fallback.
- Watches `src/` and `public/` files, automatically recompiling and reloading the browser on changes.

---

## Output Structure (`dist/`)

Running `npm run build:dist` produces the following optimized directory structure:

```text
dist/
├── ai/
├── assets/
├── css/
├── dashboard/
├── forms/
├── index/
│   └── index.html
├── public/
│   ├── assets/
│   └── css/
├── settings/
├── shared/
├── tabels/
└── index.html
```

Lokal prüfen:

```sh
npm run serve:dist
```

Danach http://localhost:4173/index/index.html öffnen. Die relativen Pfade der
App erwarten diese Einstiegsseite, nicht `dist/index.html`.

---

## Gulp vs. Vite / Tailwind CLI Workflow

This project supports two development workflows:

| Aspect | Vite / Tailwind CLI (`npm run dev`) | Gulp (`npm run dev:gulp` / `npm run build:dist`) |
| :--- | :--- | :--- |
| **Primary Use** | Fast local frontend development | Full distribution build & bundling |
| **Server** | Vite Dev Server | BrowserSync |
| **HTML/JS Processing**| Served on-the-fly | Pre-minified (HTMLMin / Terser) |
| **Target Directory** | `public/css/` + in-memory | `dist/` |

---

## Troubleshooting & Tips

- **Port Conflict (`5173`)**: If port 5173 is already in use by Vite or another process, stop the running process before starting `npm run dev:gulp`.
- **Clean Builds**: If unexpected cached files or obsolete assets appear in `dist/`, run `npm run clean && npm run build:dist`.
- **Windows / PowerShell**: If PowerShell script execution policies block `npm`, run commands using `npx gulp` or `npm.cmd run <script>`.
