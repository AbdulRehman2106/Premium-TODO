const fs = require("fs");
const path = require("path");

const b64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

const outDir = path.resolve(__dirname, "..", "public");

fs.writeFileSync(path.join(outDir, "icon-192.png"), Buffer.from(b64, "base64"));
fs.writeFileSync(path.join(outDir, "icon-512.png"), Buffer.from(b64, "base64"));

console.log("PWA icons created in public/");
