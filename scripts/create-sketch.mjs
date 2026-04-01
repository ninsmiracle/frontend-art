import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");

const [sketchId, templateName = "2d"] = process.argv.slice(2);
const validTemplates = new Set(["2d", "shader"]);

if (!sketchId) {
  console.error("用法: npm run new -- <sketch-id> [2d|shader]");
  process.exit(1);
}

if (!/^[a-z0-9-]+$/.test(sketchId)) {
  console.error("sketch-id 只能包含小写字母、数字和连字符。");
  process.exit(1);
}

if (!validTemplates.has(templateName)) {
  console.error("模板必须是 2d 或 shader。");
  process.exit(1);
}

const templateDir = path.join(projectRoot, "templates", templateName);
const targetDir = path.join(projectRoot, "public", "sketches", sketchId);

await fs.mkdir(targetDir, { recursive: false }).catch((error) => {
  if (error.code === "EEXIST") {
    console.error(`草图已存在: public/sketches/${sketchId}`);
    process.exit(1);
  }
  throw error;
});

async function copyDir(sourceDir, destinationDir) {
  const entries = await fs.readdir(sourceDir, { withFileTypes: true });

  for (const entry of entries) {
    const source = path.join(sourceDir, entry.name);
    const destination = path.join(destinationDir, entry.name);

    if (entry.isDirectory()) {
      await fs.mkdir(destination, { recursive: true });
      await copyDir(source, destination);
      continue;
    }

    const content = await fs.readFile(source, "utf8");
    await fs.writeFile(destination, content.replaceAll("__SKETCH_ID__", sketchId), "utf8");
  }
}

await copyDir(templateDir, targetDir);

console.log(`已创建: public/sketches/${sketchId}`);
console.log(`启动预览: npm run dev`);
console.log(`导出 Web Editor 文件: npm run export -- ${sketchId}`);
