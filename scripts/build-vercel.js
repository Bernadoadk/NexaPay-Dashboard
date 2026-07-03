const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const publicDir = path.join(root, "public");
const prismaCli = path.join(root, "node_modules", "prisma", "build", "index.js");

function copyFile(name) {
  fs.copyFileSync(path.join(root, name), path.join(publicDir, name));
}

function copyDir(source, destination) {
  fs.mkdirSync(destination, { recursive: true });
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const sourcePath = path.join(source, entry.name);
    const destinationPath = path.join(destination, entry.name);
    if (entry.isDirectory()) copyDir(sourcePath, destinationPath);
    else fs.copyFileSync(sourcePath, destinationPath);
  }
}

fs.rmSync(publicDir, { recursive: true, force: true });
fs.mkdirSync(publicDir, { recursive: true });

if (fs.existsSync(prismaCli)) {
  execFileSync(process.execPath, [prismaCli, "generate"], { cwd: root, stdio: "inherit" });
} else {
  console.warn("Prisma CLI local introuvable. Lancez npm install avant un build complet.");
}

copyFile("index.html");
copyFile("app.js");
copyFile("styles.css");
copyDir(path.join(root, "assets"), path.join(publicDir, "assets"));

console.log("Vercel public output generated.");