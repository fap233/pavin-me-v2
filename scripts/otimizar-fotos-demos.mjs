// Gera public/demos/fotos/<id>-<largura>.webp a partir dos originais do Unsplash.
// Uso: node scripts/otimizar-fotos-demos.mjs <pasta-com-originais>   (<id>.jpg)
// Quais ids e larguras entram vem do proprio codigo das demos.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const [orig] = process.argv.slice(2);
if (!orig) throw new Error("informe a pasta com os originais (<id>.jpg)");
const demos = "src/app/(en)/demos";
const need = new Map(); // id -> Set(largura)
const add = (id, w) => (need.get(id) ?? need.set(id, new Set()).get(id)).add(w);

const walk = (d) =>
	fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
		e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)],
	);
for (const f of walk(demos).filter((f) => /\.tsx?$/.test(f))) {
	const t = fs.readFileSync(f, "utf8");
	for (const m of t.matchAll(/\/demos\/fotos\/(photo-[0-9]+-[0-9a-f]+)-(\d+)\.webp/g)) add(m[1], +m[2]);
}
// imoveis da AURUM: capa em 1280 (card), galeria em 1920, miniatura em 480
const props = fs.readFileSync(`${demos}/luxury/_data/properties.ts`, "utf8");
for (const m of props.matchAll(/"(photo-[0-9]+-[0-9a-f]+)"/g)) [480, 1280, 1920].forEach((w) => add(m[1], w));
// padaria: u("id") = 600 -> 800
const bak = fs.readFileSync(`${demos}/bakery/_components/data.ts`, "utf8");
for (const m of bak.matchAll(/u\("(photo-[0-9]+-[0-9a-f]+)"\)/g)) add(m[1], 800);

fs.mkdirSync("public/demos/fotos", { recursive: true });
let total = 0;
for (const [id, ws] of [...need].sort()) {
	for (const w of [...ws].sort((a, b) => a - b)) {
		const out = `public/demos/fotos/${id}-${w}.webp`;
		const info = await sharp(path.join(orig, `${id}.jpg`))
			.resize({ width: w, withoutEnlargement: true })
			.webp({ quality: w >= 1920 ? 58 : w >= 1280 ? 62 : w >= 800 ? 60 : 68, effort: 5 })
			.toFile(out);
		total += info.size;
	}
}
console.log(`${need.size} fotos, ${(total / 1048576).toFixed(1)} MB`);
