import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

function makePages(read) {
  const script = name => '<script>\n' + read(name + '.js') + '\n</script>';
  const engine = script('core') + '\n' + script('draw');
  const head = '<!doctype html>\n<html lang="en"><head>\n<meta charset="utf-8">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data: blob:; media-src data: blob:; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'">\n' +
    '<title>Ghayl Frames · غيل فريمز</title>\n<style>\n' + read('editor.css') + '\n</style></head>\n<body>\n';
  return {
    'index.html': read('tour.html').replace('<!--FRAMES_ENGINE-->', () => engine),
    'Ghayl-Frames.html': head + read('editor.html') + '\n' + engine + '\n' + script('export') + '\n' + script('editor') + '\n</body></html>\n'
  };
}

const path = name => fileURLToPath(new URL(name, import.meta.url));
const read = name => readFileSync(path(name), "utf8");
for (const [name, html] of Object.entries(makePages(read))) {
  if (process.argv.includes("--check")) {
    if (read(name) !== html) throw Error("Rebuild " + name + " with node build.mjs");
  } else {
    writeFileSync(path(name), html);
  }
}
