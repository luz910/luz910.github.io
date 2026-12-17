// Se ejecuta después de "vite build": copia el diseño (CSS) DENTRO de index.html.
// Así la página nunca se ve "sin diseño" aunque el archivo de estilos no llegue al navegador.
import { readFile, writeFile } from 'node:fs/promises';

const file = 'dist/index.html';
let html = await readFile(file, 'utf8');
const re = /<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/g;
let n = 0;
for (const m of [...html.matchAll(re)]) {
  const css = await readFile('dist' + m[1], 'utf8');
  html = html.replace(m[0], () => `<style>${css.replace(/<\/style/gi, '<\\/style')}</style>`);
  n++;
}
await writeFile(file, html);
console.log(`Diseño incluido en la página (${n} archivo/s de estilos).`);
