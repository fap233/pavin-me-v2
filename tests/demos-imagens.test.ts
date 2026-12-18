// Regressão (18/12/2026): demos com imagem quebrada. A Glass House (luxury) tinha
// como capa uma foto do Unsplash que saiu do ar (404) e a padaria já tinha sofrido
// o mesmo antes. Hotlink de terceiro some sem aviso; as fotos das demos agora são
// arquivos de public/demos/fotos. Estes testes travam: (1) nenhuma demo aponta para
// imagem externa e (2) todo arquivo de imagem referenciado existe em public/.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";

import { PROPERTIES, fotoUrl } from "@/app/(en)/demos/luxury/_data/properties";
import { PRODUCTS } from "@/app/(en)/demos/bakery/_components/data";
import { DEMO_FOTO_LARGURAS, demoFoto, larguraDaFoto } from "@/lib/demo-fotos";

const RAIZ = path.resolve(import.meta.dirname, "..");
const DEMOS = path.join(RAIZ, "src/app/(en)/demos");
const PUBLIC = path.join(RAIZ, "public");

function arquivos(dir: string): string[] {
	return readdirSync(dir).flatMap((n) => {
		const p = path.join(dir, n);
		return statSync(p).isDirectory() ? arquivos(p) : [p];
	});
}
const fontes = arquivos(DEMOS).filter((f) => /\.tsx?$/.test(f));
const noPublic = (url: string) => existsSync(path.join(PUBLIC, url));

test("nenhuma demo carrega imagem de servidor externo (hotlink)", () => {
	const ruins: string[] = [];
	for (const f of fontes) {
		const t = readFileSync(f, "utf8");
		// src="https://..." e src={`https://...`}, url(https://...) e hosts de foto conhecidos
		const achados = t.match(
			/(?:src|poster)=\{?["'`]https?:\/\/[^"'`\s]+|url\(\s*["']?https?:\/\/[^)]+|images\.unsplash\.com|i\.pravatar\.cc|picsum\.photos|placehold\.co|via\.placeholder\.com/g,
		);
		if (achados) ruins.push(`${path.relative(RAIZ, f)}: ${achados[0]}`);
	}
	assert.deepEqual(ruins, []);
});

test("todo /demos/fotos/*.webp escrito nas demos existe em public/", () => {
	const faltando: string[] = [];
	for (const f of fontes) {
		for (const m of readFileSync(f, "utf8").matchAll(/\/demos\/fotos\/[\w.-]+\.webp/g)) {
			if (!noPublic(m[0])) faltando.push(`${path.relative(RAIZ, f)}: ${m[0]}`);
		}
	}
	assert.deepEqual(faltando, []);
});

test("toda foto do catálogo da AURUM existe nas três larguras usadas (card, galeria, miniatura)", () => {
	const faltando: string[] = [];
	for (const p of PROPERTIES) {
		assert.ok(p.fotos.length > 0, `${p.slug} sem foto`);
		for (const id of p.fotos) {
			for (const w of [1200, 2000, 240]) {
				if (!noPublic(fotoUrl(id, w))) faltando.push(`${p.slug}: ${fotoUrl(id, w)}`);
			}
		}
	}
	assert.deepEqual(faltando, []);
});

test("capa da The Glass House (a que saiu do ar) é uma foto local que existe", () => {
	const glass = PROPERTIES.find((p) => p.slug === "the-glass-house");
	assert.ok(glass);
	assert.ok(!glass.fotos[0].includes("1600596542815"), "capa antiga (404 no Unsplash)");
	assert.ok(noPublic(fotoUrl(glass.fotos[0], 1200)));
});

test("todo produto da Farine aponta para foto local que existe", () => {
	const faltando = PRODUCTS.filter((p) => !p.img.startsWith("/demos/fotos/") || !noPublic(p.img));
	assert.deepEqual(faltando.map((p) => `${p.id}: ${p.img}`), []);
});

test("demoFoto escolhe a menor largura gerada que cobre o pedido", () => {
	assert.equal(larguraDaFoto(240), 480);
	assert.equal(larguraDaFoto(600), 800);
	assert.equal(larguraDaFoto(1200), 1280);
	assert.equal(larguraDaFoto(2000), DEMO_FOTO_LARGURAS[DEMO_FOTO_LARGURAS.length - 1]);
	assert.equal(demoFoto("photo-1-a", 800), "/demos/fotos/photo-1-a-800.webp");
});
