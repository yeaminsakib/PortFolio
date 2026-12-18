// Copies the videos of the last Playwright run into QA_Test_Recordings/<folder> with readable names
// and joins them (with a title card before each) into <folder>.mp4.  Usage: node collect-videos.mjs <folder>
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const dir = path.join(process.cwd(), "QA_Test_Results/Automated_Tests");
const folder = process.argv[2];
const out = path.join(process.cwd(), "QA_Test_Results/QA_Test_Recordings", folder);
const tmp = path.join(dir, "output/tmp-video");
fs.rmSync(out, { recursive: true, force: true });
fs.rmSync(tmp, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.mkdirSync(tmp, { recursive: true });

const GROUPS = {
  "01-public.spec.ts": "01_public_pages", "02-contact.spec.ts": "02_forms_validation", "03-admin-auth.spec.ts": "03_admin_login_security",
  "04-admin-crud.spec.ts": "04_admin_add_edit_delete", "05-admin-modules.spec.ts": "05_admin_modules_and_frontend_updates", "09-extras.spec.ts": "05_admin_modules_and_frontend_updates",
  "06-security-db.spec.ts": "03_admin_login_security", "07-responsive.spec.ts": "06_responsive", "08-performance-a11y.spec.ts": "07_accessibility_performance",
  "browsers.spec.ts": "08_cross_browser",
};
const report = JSON.parse(fs.readFileSync(path.join(dir, "output/results.json"), "utf8"));
const items = [];
(function walk(suite) {
  for (const spec of suite.specs ?? [])
    for (const t of spec.tests) {
      const r = t.results.at(-1);
      const videos = (r?.attachments ?? []).filter((a) => a.name === "video" && a.path && fs.existsSync(a.path));
      videos.forEach((v, i) => items.push({ group: GROUPS[path.basename(spec.file)] ?? "07_other", title: spec.title, project: t.projectName, status: r.status === "passed" ? "PASS" : "FAIL", file: v.path, i }));
    }
  (suite.suites ?? []).forEach(walk);
})({ suites: report.suites });

const ff = (args) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args], { cwd: tmp });
fs.copyFileSync("C:/Windows/Fonts/arial.ttf", path.join(tmp, "font.ttf"));
const enc = ["-r", "25", "-c:v", "libx264", "-preset", "veryfast", "-crf", "28", "-pix_fmt", "yuv420p", "-an"];
const groups = new Map();
items.forEach((it, n) => {
  const num = String(n + 1).padStart(3, "0");
  const name = `${num}_${it.status}_${it.project}_${it.title.replace(/[^a-z0-9]+/gi, "-").slice(0, 60)}${it.i ? "_" + it.i : ""}.webm`;
  fs.mkdirSync(path.join(out, it.group), { recursive: true });
  fs.copyFileSync(it.file, path.join(out, it.group, name));
  fs.writeFileSync(path.join(tmp, "t.txt"), `${it.status}  |  ${it.project}\n${it.title}`.replace(/(.{70}\S*)\s/g, "$1\n"));
  ff(["-f", "lavfi", "-i", "color=c=0x101014:s=1280x720:d=1.8", "-vf", `drawtext=fontfile=font.ttf:textfile=t.txt:expansion=none:fontcolor=${it.status === "PASS" ? "0x34d399" : "0xf87171"}:fontsize=30:line_spacing=14:x=80:y=(h-th)/2`, ...enc, `c${num}.mp4`]);
  ff(["-i", it.file, "-vf", "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2", ...enc, `v${num}.mp4`]);
  groups.set(it.group, [...(groups.get(it.group) ?? []), `file c${num}.mp4`, `file v${num}.mp4`]);
});
const join = (lines, target) => { fs.writeFileSync(path.join(tmp, "list.txt"), lines.join("\n")); ff(["-f", "concat", "-safe", "0", "-i", "list.txt", "-c", "copy", target]); };
const ordered = [...groups].sort(([a], [b]) => a.localeCompare(b));
for (const [group, lines] of ordered) join(lines, path.join(out, `${group}.mp4`));
join(ordered.flatMap(([, lines]) => lines), path.join(out, "..", `${folder}.mp4`));
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`${items.length} recordings -> ${folder} and ${folder}.mp4`);
