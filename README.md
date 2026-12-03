# TypeScript for Foundry VTT (Daggerheart) – Setup Guide for Windows

This guide sets up a project where you write **modules** and **macros** for Foundry VTT in
TypeScript, with full autocomplete and error checking for Foundry **and** the Daggerheart system.

No programming experience with build tools is assumed. Every step has a **Test** line that tells
you what you should see. If a test does not match, stop and look at the
[Troubleshooting](#troubleshooting) section before continuing.

The examples use these folders. Replace them with your own wherever they differ:

| What | Example path |
|---|---|
| Foundry program files (contains `main.js`) | `E:\fvtt\14\6_dhaou_v14\code` |
| Foundry user data (contains the folder `Data`) | `E:\fvtt\14\6_dhaou_v14\data` |
| Daggerheart system repository (cloned) | `E:\git\daggerheart` |
| Your own project (created below) | `E:\git\daggerheart-ts` |
| Your module's id (made up) | `my-daggerheart-module` |

---

## How it works (the short version)

- Foundry only understands JavaScript. You write TypeScript, which is JavaScript with type
  checking, and a tool turns it into JavaScript.
- The type information for Foundry and Daggerheart comes from the official Daggerheart
  repository. You clone it once and your own project reads the types from it.
- **TypeScript** checks your code for mistakes. **esbuild** produces the JavaScript files.
- Your project folder is linked into Foundry's `modules` folder, so Foundry sees your built files
  directly. No copying.

---

## 1. Install the tools

You need three programs. If you already have them, skip to the tests.

1. **Node.js** (LTS version): <https://nodejs.org>
2. **Git**: <https://git-scm.com>
3. **Visual Studio Code**: <https://code.visualstudio.com>

Use the default options in all installers.

### Open PowerShell

Press the Windows key, type `PowerShell`, press Enter. A blue or black window opens. All commands
in this guide are typed there, one line at a time, followed by Enter.

> **Test**
> ```powershell
> node -v
> npm -v
> git --version
> ```
> Each line prints a version number. If one says "not recognized", close PowerShell, open it
> again and retry. If it still fails, the program is not installed correctly.

### Open PowerShell as administrator

A few steps need administrator rights. Press the Windows key, type `PowerShell`, **right-click**
the result and choose **Run as administrator**. Confirm the question. The window title then
starts with "Administrator". This guide says **(admin)** at those steps.

---

## 2. Get the Daggerheart system repository

This is the official system. You use it as the source of the types.

```powershell
cd E:\git
git clone https://github.com/Foundryborne/daggerheart.git
cd daggerheart
npm install
```

`npm install` takes a minute or two and prints a lot of text. Warnings are normal.

> **Test**
> ```powershell
> Test-Path E:\git\daggerheart\package.json
> ```
> Prints `True`.

---

## 3. Tell the repository where Foundry is installed

In the folder `E:\git\daggerheart`, there is a file named `.env.example`. Make a copy named `.env`:

```powershell
cd E:\git\daggerheart
Copy-Item .env.example .env
code .env
```

The last command opens the file in VS Code. Set two lines. Use your own folders, **forward
slashes**, and no quotes:

```dotenv
FOUNDRY_MAIN_PATH=E:/fvtt/14/6_dhaou_v14/code/main.js
FOUNDRY_DATA_PATH=E:/fvtt/14/6_dhaou_v14/data
```

Two rules that are easy to get wrong:

- `FOUNDRY_MAIN_PATH` must end with `main.js` (the file, not just the folder).
- `FOUNDRY_DATA_PATH` is the folder that **contains** a folder called `Data`. It must not end with
  `Data` itself, and it must not contain leftovers such as `/path/to/foundry/`.

Save the file (Ctrl+S).

> **Test**
> ```powershell
> Test-Path E:\fvtt\14\6_dhaou_v14\code\main.js
> Test-Path E:\fvtt\14\6_dhaou_v14\data\Data
> ```
> Both print `True`. Use your own paths here.

---

## 4. Create the types folder (admin)

Open PowerShell **as administrator** and run:

```powershell
cd E:\git\daggerheart
npm run createSymlink
```

This links Foundry's program files into a folder named `foundry` inside the repository. That is
where the types are read from.

> **Test**
> ```powershell
> Get-ChildItem E:\git\daggerheart\foundry | Select-Object Name
> ```
> The list contains `client`, `common`, `lang` and `tsconfig.json`.

If the script says `"foundry" folder already exists in this project`, that is fine, the link is
already there. If it says the data path is incorrect, go back to step 3.

---

## 5. Create your own project

Your own code goes in a **separate** folder next to the repository, not inside it. The following code steps would set it up, but we'll clone the existing one instead.

```powershell
cd E:\git
mkdir daggerheart-ts
cd daggerheart-ts
mkdir src, src\macros, tools, .vscode
npm init -y
npm install -D typescript@6 esbuild
```

Important: install **TypeScript version 6**, as written above. Version 7 does not read the system's
types correctly (everything becomes `any` and errors are silently missed).

> **Test**
> ```powershell
> npx tsc -v
> ```
> Prints `Version 6.0.` followed by a number. If it prints 7.x, run
> `npm install -D typescript@6` again.

---

## 6. Create the project files

Create each file below in `E:\git\daggerheart-ts`. The easiest way is to run `code .` in that
folder, then use *File → New File* in VS Code and save with the exact name and folder shown.

### `tsconfig.json`

This tells TypeScript where to find the Foundry and Daggerheart types. The paths point to the
cloned repository from step 2. If your repository is in a different place, change the four
`../daggerheart` parts.

```jsonc
{
    "compilerOptions": {
        "module": "es2022",
        "target": "es2022",
        "noEmit": true,
        "skipLibCheck": true,
        "moduleDetection": "force",
        "paths": {
            "@client/*": ["../daggerheart/foundry/client/*"],
            "@common/*": ["../daggerheart/foundry/common/*"]
        },
        "allowJs": true,
        "checkJs": false,
        "noImplicitAny": false,
        "noUncheckedIndexedAccess": false
    },
    "include": [
        "src/**/*.ts",
        "../daggerheart/foundry/client/client.mjs",
        "../daggerheart/daggerheart.d.ts",
        "../daggerheart/daggerheart.mjs",
        "../daggerheart/module/**/*.d.ts"
    ]
}
```

### `package.json`

`npm init -y` created this file. Open it and replace the `"scripts"` part with:

```json
"scripts": {
  "check": "tsc --noEmit",
  "build": "tsc --noEmit && esbuild src/main.ts --bundle --format=esm --sourcemap --outfile=scripts/main.js",
  "watch": "esbuild src/main.ts --bundle --format=esm --sourcemap --outfile=scripts/main.js --watch",
  "macros": "tsc --noEmit && node tools/build-macros.mjs",
  "macros:watch": "node tools/build-macros.mjs --watch"
}
```

Leave the rest of the file as it is. Make sure the commas are right: every line in the list
except the last ends with a comma.

### `module.json`

```json
{
  "id": "my-daggerheart-module",
  "title": "My Daggerheart Module",
  "description": "TypeScript module for the Daggerheart system.",
  "version": "0.0.1",
  "compatibility": { "minimum": "14", "verified": "14" },
  "esmodules": ["scripts/main.js"],
  "relationships": {
    "systems": [{ "id": "daggerheart", "type": "system" }]
  }
}
```

The `id` and `title` are yours to choose. Use only lowercase letters, numbers and hyphens in the
id. The id must be identical to the folder name you create in step 7.

### `src/main.ts`

```ts
const MODULE_ID = "my-daggerheart-module";

Hooks.once("init", () => {
    console.log(`${MODULE_ID} | init`);
});

Hooks.once("ready", () => {
    const actor = game.actors.contents[0];
    ui.notifications.info(`${MODULE_ID} | first actor: ${actor?.name ?? "none"}`);
});
```

### `src/macros/globals.d.ts`

Describes the variables Foundry provides inside macros.

```ts
declare const speaker: { scene?: string; actor?: string; token?: string; alias?: string };
declare const actor: DhActor | null;
declare const token: foundry.canvas.placeables.Token | null;
declare const character: DhActor | null;
declare const scope: Record<string, unknown>;
```

### `src/macros/hello.ts`

An example macro.

```ts
async function main() {
    if (!actor) {
        ui.notifications.warn("Select a token first.");
        return;
    }
    ui.notifications.info(`Hello from ${actor.name}`);
}

main().catch((err) => {
    console.error(err);
    ui.notifications.error("Macro failed, see console (F12).");
});
```

### `tools/build-macros.mjs`

Builds every file in `src/macros` into its own standalone macro.

```js
import { build, context } from "esbuild";
import { readdirSync } from "node:fs";

const entries = readdirSync("src/macros")
    .filter((f) => f.endsWith(".ts") && !f.endsWith(".d.ts"))
    .map((f) => `src/macros/${f}`);

const options = {
    entryPoints: entries,
    outdir: "macros",
    bundle: true,
    format: "iife",
    target: "es2022",
    logLevel: "info",
};

if (process.argv.includes("--watch")) {
    const ctx = await context(options);
    await ctx.watch();
} else {
    await build(options);
}
```

### `.vscode/settings.json`

Makes VS Code use the same TypeScript version as the command line, so both always agree.

```json
{
  "typescript.tsdk": "node_modules/typescript/lib"
}
```

### `.gitignore` (optional, only if you use git for this project)

```
node_modules/
scripts/
macros/
```

> **Test**
> ```powershell
> cd E:\git\daggerheart-ts
> npm run check
> ```
> Prints nothing and returns to the prompt. That means: no errors.

### Prove that error checking really works

Open `src/main.ts` in VS Code and add this line at the end of the `ready` function:

```ts
const broken: number = game.actors.contents[0]?.name;
```

Now run `npm run check` again. It must print an error like
`Type 'string' is not assignable to type 'number'`, and VS Code shows a red underline. If so, the
types are loaded and everything works. **Delete the line again.**

If `npm run check` prints nothing even with this line, see
[Troubleshooting](#troubleshooting).

---

## 7. Link your project into Foundry (admin)

Open PowerShell **as administrator**. Use your own `Data` folder and your module id:

```powershell
New-Item -ItemType SymbolicLink `
  -Path "E:\fvtt\14\6_dhaou_v14\data\Data\modules\my-daggerheart-module" `
  -Target "E:\git\daggerheart-ts"
```

> **Test**
> ```powershell
> Test-Path "E:\fvtt\14\6_dhaou_v14\data\Data\modules\my-daggerheart-module\module.json"
> ```
> Prints `True`.

---

## 8. Build and try the module

```powershell
cd E:\git\daggerheart-ts
npm run build
```

> **Test**
> The file `E:\git\daggerheart-ts\scripts\main.js` now exists.

Then in Foundry:

1. Start Foundry and open (or create) a world that uses the Daggerheart system.
2. Open **Settings → Manage Modules**, tick **My Daggerheart Module**, and save.
3. Foundry reloads the world.

> **Test**
> A notification appears in the corner: `my-daggerheart-module | first actor: …`.
> You can also press **F12** in Foundry and look for `my-daggerheart-module | init` in the console.

---

## 9. Build and try a macro

```powershell
cd E:\git\daggerheart-ts
npm run macros
```

> **Test**
> The file `E:\git\daggerheart-ts\macros\hello.js` now exists.

In Foundry:

1. Open `macros\hello.js` in VS Code and copy its entire content.
2. In Foundry, click an empty slot in the macro bar at the bottom, or open the Macros directory.
3. Create a new macro, set **Type** to **Script**, paste the content, and save.
4. Select a token, then run the macro.

> **Test**
> A notification says `Hello from <name of the actor>`. Without a selected token it says
> `Select a token first.`

---

## Daily workflow

| I want to… | Do this |
|---|---|
| Check my code for mistakes | `npm run check` in `E:\git\daggerheart-ts` |
| Build the module | `npm run build`, then reload Foundry with **F5** |
| Rebuild automatically while I edit the module | `npm run watch` (stop with Ctrl+C). It does not check types, so run `npm run check` now and then |
| Build all macros | `npm run macros`, then paste the changed `.js` file into its Foundry macro |
| Add a new macro | Create `src/macros/my-macro.ts` (copy `hello.ts`), run `npm run macros`, use `macros\my-macro.js` |

Each macro file needs its own `async function main()`. They do not clash, every macro is built
separately.

---

## Troubleshooting

| Problem | Cause and fix |
|---|---|
| `Configured FOUNDRY_DATA_PATH is incorrect. This must be a folder that contains "Data"` | The path in `.env` is wrong. It must be the folder **containing** `Data`, without `Data` at the end and without placeholder text. See step 3. |
| `createSymlink` or `New-Item -ItemType SymbolicLink` says access denied | PowerShell is not running as administrator. See "Open PowerShell as administrator". |
| `npm run check` prints nothing, even with the deliberate `broken` line | You probably have TypeScript 7. Run `npx tsc -v`. If it shows 7.x, run `npm install -D typescript@6`. |
| VS Code shows errors that `npm run check` does not (or the other way round) | VS Code uses a different TypeScript version. Make sure `.vscode/settings.json` from step 6 exists. In VS Code press Ctrl+Shift+P, run **TypeScript: Select TypeScript Version** and choose **Use Workspace Version**. |
| `Duplicate function implementation` for `main` | The line `"moduleDetection": "force"` is missing in `tsconfig.json`. Add it. |
| `Cannot find module '@client/...'` | The `paths` or `include` entries in `tsconfig.json` point to the wrong place. Check that `E:\git\daggerheart\foundry\client` exists (step 4), and that `../daggerheart` is correct relative to your project. |
| The module does not appear in Foundry's module list | The folder name in `Data\modules` must equal the `id` in `module.json`, and the link target must be your project folder. Run the test at the end of step 7. Then restart Foundry. |
| The module is enabled but nothing happens | Run `npm run build` and reload with F5. Press F12 in Foundry and look for red errors in the console. Check that `scripts\main.js` exists. |
| A macro does nothing | Foundry shows errors in the F12 console. Make sure the macro type is **Script** and you pasted the generated `.js`, not the `.ts`. |
| PowerShell says a command is "not recognized" | The tool is not installed, or PowerShell was opened before the installation. Close it, open a new one. |

---

## Notes

- The Daggerheart repository's types were last verified by its authors against Foundry 13.x. They
  currently work with Foundry 14 in this setup, but a Foundry update can introduce differences. If
  new type errors appear after an update, first check whether the Daggerheart repository has
  new commits: `cd E:\git\daggerheart`, then `git pull`, then `npm install`.
- Do not edit files inside `E:\git\daggerheart`. Keep your own code only in `E:\git\daggerheart-ts`.
- Do not use top-level `await` or `return` in macro files. Put the code in `async function main()`
  as in the example.
