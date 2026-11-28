// Encrypts the pages in _engl300/src into /engl300 with StatiCrypt.
//
// First time:  cd _engl300 && npm install
// Each build (PowerShell):  $env:STATICRYPT_PASSWORD="..."; node _engl300/build.js
// Each build (bash):        STATICRYPT_PASSWORD="..." node _engl300/build.js
//
// _engl300/src holds the unencrypted pages and PDFs and is kept out of git, since the repository is public.
// {{base64:name.pdf}} in a page is replaced with that file from src before encryption.

const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const here = __dirname;
const src = path.join(here, "src");
const root = path.join(here, "..");
const cli = path.join(here, "node_modules", "staticrypt", "cli", "index.js");

if (!process.env.STATICRYPT_PASSWORD) {
  console.error("Set STATICRYPT_PASSWORD before running the build.");
  process.exit(1);
}
if (!fs.existsSync(cli)) {
  console.error("StatiCrypt is not installed. Run: cd _engl300 && npm install");
  process.exit(1);
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "engl300-"));

try {
  for (const name of fs.readdirSync(src).filter((f) => f.endsWith(".html"))) {
    const html = fs
      .readFileSync(path.join(src, name), "utf8")
      .replace(/\{\{base64:([^}]+)\}\}/g, (_, file) => fs.readFileSync(path.join(src, file)).toString("base64"));
    const input = path.join(tmp, name);
    fs.writeFileSync(input, html);

    // The password page shows the same <title> and headline as the page it unlocks
    const title = html.match(/<title>([^<]*)<\/title>/)[1];
    const headline = html.match(/<h1>([^<]*)<\/h1>/)[1];

    const result = spawnSync(
      process.execPath,
      [
        cli,
        input,
        "--directory", "engl300",
        // StatiCrypt reads the config path relative to the working directory
        "--config", "_engl300/.staticrypt.json",
        "--template", path.join(here, "template.html"),
        "--template-title", title,
        "--template-instructions", headline,
        "--template-button", "$ unlock",
        "--template-placeholder", "Password",
        "--template-remember", "Remember me",
        "--template-error", "Incorrect password.",
      ],
      { cwd: root, stdio: "inherit", env: process.env }
    );
    if (result.status !== 0) process.exit(result.status || 1);
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
