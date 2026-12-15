// Kopira web aplikaciju iz roditeljskog foldera u www/ (to Capacitor stavlja u APK).
// Service worker i manifest se ne kopiraju: u Android aplikaciji nisu potrebni.
const fs = require("fs"), path = require("path");
const root = path.resolve(__dirname, "..", ".."), out = path.resolve(__dirname, "..", "www");
const files = ["index.html", "app.js", "i18n.js", "uvoz.js", "native.js", "privacy.html", "icon.svg", "icon-192.png", "icon-512.png"];
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(path.join(out, "lib"), { recursive: true });
files.forEach(f => fs.copyFileSync(path.join(root, f), path.join(out, f)));
fs.readdirSync(path.join(root, "lib")).forEach(f => fs.copyFileSync(path.join(root, "lib", f), path.join(out, "lib", f)));
// bez service workera i manifesta u aplikaciji
// Capacitor most (registerPlugin) mora se učitati prije native.js
fs.copyFileSync(path.resolve(__dirname, "..", "node_modules", "@capacitor", "core", "dist", "capacitor.js"), path.join(out, "lib", "capacitor.js"));
let html = fs.readFileSync(path.join(out, "index.html"), "utf8").replace(/<link rel="manifest"[^>]*>/, "").replace('<script src="native.js">', '<script src="lib/capacitor.js"></script>\n<script src="native.js">');
fs.writeFileSync(path.join(out, "index.html"), html);
console.log("www spreman:", fs.readdirSync(out).length, "stavki");
