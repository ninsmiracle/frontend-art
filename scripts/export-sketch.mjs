import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");

const [sketchId] = process.argv.slice(2);

if (!sketchId) {
  console.error("用法: npm run export -- <sketch-id>");
  process.exit(1);
}

const sourceDir = path.join(projectRoot, "public", "sketches", sketchId);
const targetDir = path.join(projectRoot, "exports", "web-editor", sketchId);

async function exists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

if (!(await exists(sourceDir))) {
  console.error(`未找到草图: public/sketches/${sketchId}`);
  process.exit(1);
}

await fs.rm(targetDir, { recursive: true, force: true });
await fs.mkdir(targetDir, { recursive: true });

async function copyDir(source, destination) {
  const entries = await fs.readdir(source, { withFileTypes: true });

  for (const entry of entries) {
    const sourcePath = path.join(source, entry.name);
    const targetPath = path.join(destination, entry.name);

    if (entry.isDirectory()) {
      await fs.mkdir(targetPath, { recursive: true });
      await copyDir(sourcePath, targetPath);
      continue;
    }

    await fs.copyFile(sourcePath, targetPath);
  }
}

await copyDir(sourceDir, targetDir);

console.log(`已导出到: exports/web-editor/${sketchId}`);
console.log("可直接复制 sketch.js 内容，或把整个文件夹上传到 p5.js Web Editor。");
