import * as esbuild from "esbuild";
import { sassPlugin } from "esbuild-sass-plugin";
import { readdirSync, rmSync } from "node:fs";
import { dirname } from "node:path";

// npm run dev   -> source maps + rebuild on save
// npm run build -> one-off production build
const isDev = process.argv.includes("--dev");

const paths = {
    sassSrc: "src/sass",
    cssOut: "assets/css",
    jsSrc: "src/js",
    jsOut: "assets/js/main.js",
};

// Shared settings for both CSS and JS
const shared = {
    bundle: true,
    minify: true,
    sourcemap: isDev,
    target: ["chrome111", "edge111", "firefox114", "safari16.4"],
    logLevel: "info",
};

// CSS:
// Every top-level .scss file (not _partials) becomes one .css file.
// Removeing all files starting with _ due to sass standard meaning not to be included in final build
// src/sass/main.scss -> assets/css/main.css, src/sass/editor-main.scss -> assets/css/editor-main.css
// Files in subfolders (e.g. src/sass/core/) are only included if imported. (sass uses "@use [path]" not import)
const cssOptions = {
    ...shared,
    entryPoints: readdirSync(paths.sassSrc)
        .filter((file) => file.endsWith(".scss") && !file.startsWith("_"))
        .map((file) => `${paths.sassSrc}/${file}`),
    outdir: paths.cssOut,
    plugins: [sassPlugin()],
};

// JS:
// Every top-level .js file in src/js is imported into ONE file and added as an import.
// Each file keeps its own scope, so variables can't collide.
// import/export between files works (esbuild resolves them).
// Files in subfolders (e.g. src/js/partials/) are only included if imported.
const jsOptions = {
    ...shared,
    stdin: {
        contents: readdirSync(paths.jsSrc)
            .filter((file) => file.endsWith(".js"))
            .map((file) => `import "./${file}"`).join("\n"),
        resolveDir: paths.jsSrc,
        sourcefile: "bundle.js",
    },
    format: "esm", //esbuild's way of formating to script type="module"
    outfile: paths.jsOut,
};

// Remove files:
// Removes the assets/css and assets/js folder's content
// So old files like the .map files from dev don't get pushed to prod.
for (const dir of [paths.cssOut, dirname(paths.jsOut)]) {
    rmSync(dir, { recursive: true, force: true });
}

//Append files:
if (isDev) {
    //esbuild.context() means "set a build session"
    const contexts = await Promise.all([
        esbuild.context(cssOptions),
        esbuild.context(jsOptions),
    ]);
    await Promise.all(contexts.map((context) => context.watch()));
    // eslint-disable-next-line no-console
    console.log("Watching for changes... (Ctrl+C to stop)");
} else {
    //esbuild.build() means "build once and stop."
    await Promise.all([esbuild.build(cssOptions), esbuild.build(jsOptions)]);
}
