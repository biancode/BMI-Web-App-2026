const fs = require('fs');
const gulp = require('gulp');
const postcss = require('gulp-postcss');
const tailwindPostcss = require('@tailwindcss/postcss');
const cssnano = require('cssnano');
const terser = require('gulp-terser');
const htmlmin = require('gulp-htmlmin');
const sourcemaps = require('gulp-sourcemaps');
const browserSync = require('browser-sync').create();

// 1. Clean dist folder
async function cleanDist() {
  await fs.promises.rm('dist', { recursive: true, force: true });
}

// 2. Process Tailwind CSS (src/input.css -> dist/css, dist/public/css, public/css)
function buildTailwind() {
  return gulp.src('src/input.css')
    .pipe(sourcemaps.init())
    .pipe(postcss([
      tailwindPostcss(),
      cssnano()
    ]))
    .pipe(sourcemaps.write('.'))
    .pipe(gulp.dest('public/css'))
    .pipe(gulp.dest('dist/public/css'))
    .pipe(gulp.dest('dist/css'))
    .pipe(browserSync.stream());
}

// 3. Process Page-Specific CSS
function buildPageStyles() {
  return gulp.src(['src/**/*.css', '!src/input.css'])
    .pipe(sourcemaps.init())
    .pipe(postcss([
      cssnano()
    ]))
    .pipe(sourcemaps.write('.'))
    .pipe(gulp.dest('dist'))
    .pipe(browserSync.stream());
}

const buildStyles = gulp.parallel(buildTailwind, buildPageStyles);

// 4. Process & Minify JavaScript
function buildScripts() {
  return gulp.src(['src/**/*.js'])
    .pipe(sourcemaps.init())
    .pipe(terser())
    .pipe(sourcemaps.write('.'))
    .pipe(gulp.dest('dist'))
    .pipe(browserSync.stream());
}

// 5. Minify HTML
function buildHTML() {
  return gulp.src('src/**/*.html')
    .pipe(htmlmin({ collapseWhitespace: true, removeComments: true }))
    .pipe(gulp.dest('dist'))
    .pipe(browserSync.stream());
}

// 6. Root Index HTML Redirect / Entrypoint
function buildRootHTML() {
  return gulp.src('src/index/index.html')
    .pipe(htmlmin({ collapseWhitespace: true, removeComments: true }))
    .pipe(gulp.dest('dist'));
}

// 7. Copy Static Assets
function copyAssets() {
  return gulp.src(['public/**/*', '!public/css/**/*', '!public/css'], { base: 'public', encoding: false })
    .pipe(gulp.dest('dist/public'))
    .pipe(gulp.dest('dist'));
}

// 8. Serve with BrowserSync & Watch
function serve(done) {
  browserSync.init({
    server: {
      baseDir: ['dist', '.'],
      index: 'index/index.html'
    },
    port: 5173,
    open: false,
    notify: false,
    ui: false
  }, done);

  gulp.watch('src/input.css', buildTailwind);
  gulp.watch(['src/**/*.css', '!src/input.css'], buildPageStyles);
  gulp.watch('src/**/*.js', buildScripts);
  gulp.watch('src/**/*.html', gulp.series(gulp.parallel(buildHTML, buildRootHTML), (doneWatcher) => {
    browserSync.reload();
    doneWatcher();
  }));
  gulp.watch(['public/**/*', '!public/css/**/*'], gulp.series(copyAssets, (doneWatcher) => {
    browserSync.reload();
    doneWatcher();
  }));
}

// Composite Tasks
const build = gulp.series(cleanDist, gulp.parallel(buildStyles, buildScripts, buildHTML, buildRootHTML, copyAssets));
const dev = gulp.series(build, serve);

exports.clean = cleanDist;
exports.styles = buildStyles;
exports['styles:tailwind'] = buildTailwind;
exports['styles:pages'] = buildPageStyles;
exports.scripts = buildScripts;
exports.html = buildHTML;
exports.assets = copyAssets;
exports.build = build;
exports.serve = serve;
exports.dev = dev;
exports.default = dev;
