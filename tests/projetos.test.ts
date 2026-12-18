// Dados da seção de projetos (home, /cases): cada cartão precisa ter imagem local
// que existe, link https no ar e texto nos dois idiomas. Evita cartão com imagem
// quebrada ou entrada pela metade.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";

import { projects } from "@/lib/projects";

const PUBLIC = path.resolve(import.meta.dirname, "../public");

test("slugs dos projetos são únicos", () => {
	const slugs = projects.map((p) => p.slug);
	assert.equal(new Set(slugs).size, slugs.length);
});

test("imagem de cada projeto é arquivo local que existe em public/", () => {
	const ruins = projects
		.filter((p) => p.imageUrl)
		.filter((p) => !p.imageUrl!.startsWith("/") || !existsSync(path.join(PUBLIC, p.imageUrl!)))
		.map((p) => `${p.slug}: ${p.imageUrl}`);
	assert.deepEqual(ruins, []);
});

test("links liveUrl são https", () => {
	const ruins = projects.filter((p) => p.liveUrl && !p.liveUrl.startsWith("https://"));
	assert.deepEqual(ruins.map((p) => p.slug), []);
});

test("todo projeto tem categoria, descrição e métrica em en e pt", () => {
	for (const p of projects) {
		for (const campo of [p.category, p.description, p.metric]) {
			assert.ok(campo.en.trim() && campo.pt.trim(), `${p.slug} sem texto em um idioma`);
		}
		assert.ok(p.tags.length > 0, `${p.slug} sem tags`);
	}
});

test("sem travessão nos textos dos cartões", () => {
	const achados = projects.filter((p) =>
		[p.title, p.category.en, p.category.pt, p.description.en, p.description.pt, p.metric.en, p.metric.pt]
			.some((t) => /[—–]/.test(t)),
	);
	assert.deepEqual(achados.map((p) => p.slug), []);
});
