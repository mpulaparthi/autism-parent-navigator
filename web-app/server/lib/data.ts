/**
 * Loads and merges resource/milestone data from server/data/national and
 * server/data/states/<state>. Ported 1:1 from the Python data_loader.py in
 * the open-source CLI project (autism-parent-navigator) so the web app
 * surfaces exactly the same vetted, cited records.
 *
 * Design principle: every fact shown to a family traces back to a vetted
 * JSON entry with a source_name + url + last_verified date. Nothing here is
 * generated or paraphrased by a model.
 */
import fs from "node:fs";
import path from "node:path";
import type { Resource, Milestone, StateOption } from "@shared/schema";

// The canonical dataset lives at the repo root (`<repo>/data/`), NOT inside
// this app, so the Python CLI and this web app read the exact same JSON
// files and contributors only ever have to edit one place. Resolved
// relative to the process working directory (always this app's own project
// root, i.e. `<repo>/web-app`, in both `npm run dev` and the production
// `node dist/index.cjs` start command) rather than the module's own file
// location -- module-relative paths (`import.meta.dirname` / `__dirname`)
// point at different directories once esbuild bundles this file into
// dist/index.cjs. Override with AUTISM_NAVIGATOR_DATA_DIR if you deploy this
// app standalone, outside the monorepo, with its own copy of `data/`.
const DATA_DIR = process.env.AUTISM_NAVIGATOR_DATA_DIR
  ? path.resolve(process.env.AUTISM_NAVIGATOR_DATA_DIR)
  : path.resolve(process.cwd(), "..", "data");

const STATE_NAMES: Record<string, string> = {
  tx: "Texas",
};

function loadJson<T>(filePath: string): T[] {
  if (!fs.existsSync(filePath)) return [];
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as T[];
}

export function loadResources(state?: string | null): Resource[] {
  const items = loadJson<Resource>(path.join(DATA_DIR, "national", "resources.json"));
  if (state) {
    const stateDir = path.join(DATA_DIR, "states", state.toLowerCase());
    items.push(...loadJson<Resource>(path.join(stateDir, "resources.json")));
  }
  return items;
}

export function loadMilestones(state?: string | null): Milestone[] {
  const items = loadJson<Milestone>(path.join(DATA_DIR, "national", "milestones.json"));
  if (state) {
    const stateDir = path.join(DATA_DIR, "states", state.toLowerCase());
    items.push(...loadJson<Milestone>(path.join(stateDir, "milestones.json")));
  }
  return items;
}

export function resourceById(resourceId: string, state?: string | null): Resource | undefined {
  return loadResources(state).find((r) => r.id === resourceId);
}

export function availableStates(): StateOption[] {
  const statesDir = path.join(DATA_DIR, "states");
  if (!fs.existsSync(statesDir)) return [];
  return fs
    .readdirSync(statesDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("_"))
    .map((entry) => {
      const code = entry.name.toUpperCase();
      return { code, name: STATE_NAMES[entry.name.toLowerCase()] ?? code };
    })
    .sort((a, b) => a.code.localeCompare(b.code));
}
