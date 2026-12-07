const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");
const pngToIco = require("png-to-ico");

(async () => {
  const root = path.join(__dirname, "..");
  const svgPath = path.join(root, "assets", "vibeko.svg");
  const pngPath = path.join(root, "assets", "vibeko-icon.png");
  const icoPath = path.join(root, "assets", "vibeko.ico");
  const png = await sharp(svgPath).resize(256, 256).png().toBuffer();
  fs.writeFileSync(pngPath, png);
  fs.writeFileSync(icoPath, await pngToIco(png));
  console.log("Prepared Vibeko Windows icon.");
})().catch(error => {
  console.error(error);
  process.exit(1);
});
