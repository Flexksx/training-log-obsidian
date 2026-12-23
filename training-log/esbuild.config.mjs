import { copyFile, mkdir, rename } from "node:fs/promises";
import { builtinModules } from "node:module";
import esbuild from "esbuild";

const outputDirectory = process.env.OBSIDIAN_PLUGIN_DIR ?? "dist";
const isWatch = process.argv.includes("--watch");

const renameStylesheet = {
  name: "rename-stylesheet",
  setup(build) {
    build.onEnd(() =>
      rename(`${outputDirectory}/main.css`, `${outputDirectory}/styles.css`),
    );
  },
};

const options = {
  entryPoints: ["src/app/main.ts"],
  outfile: `${outputDirectory}/main.js`,
  bundle: true,
  format: "cjs",
  target: "es2022",
  jsx: "automatic",
  conditions: ["browser"],
  define: {
    "process.env.NODE_ENV": isWatch ? '"development"' : '"production"',
  },
  external: ["obsidian", "electron", "@codemirror/*", "@lezer/*", ...builtinModules],
  plugins: [renameStylesheet],
  logLevel: "info",
};

await mkdir(outputDirectory, { recursive: true });
await copyFile("../manifest.json", `${outputDirectory}/manifest.json`);

if (isWatch) {
  await (await esbuild.context(options)).watch();
} else {
  await esbuild.build(options);
}
