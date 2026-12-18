// Regressão (18/12/2026): erros de layout das demos vistos em 375/768 px, em produção.
//  - luxury: links do menu quebravam linha e colavam na logo em 768 px; o nav usava
//    mix-blend-difference e virava cinza ilegível sobre foto de tom médio.
//  - gym: em 768 px os 4 links + "Matricule-se" estouravam a barra (botão cortado).
//  - fintech/bakery/dashboard: rolagem horizontal no celular (grid sem min-w-0,
//    selo girando que passa da borda, <main> flex sem min-w-0).
// Conferência estática das classes (o visual foi checado em Chrome nas 4 larguras).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";

const DEMOS = path.resolve(import.meta.dirname, "../src/app/(en)/demos");
const ler = (rel: string) => readFileSync(path.join(DEMOS, rel), "utf8");

test("o contêiner de cada demo corta o excesso horizontal (sem barra de rolagem lateral)", () => {
	for (const rel of [
		"luxury/layout.tsx",
		"bakery/layout.tsx",
		"ai-saas/layout.tsx",
		"fintech/layout.tsx",
		"gym/layout.tsx",
	]) {
		assert.match(ler(rel), /overflow-x-clip/, rel);
	}
});

test("dashboard: <main> do painel pode encolher (min-w-0) em vez de alargar a página", () => {
	assert.match(ler("dashboard/_components/app-shell.tsx"), /<main className="[^"]*\bmin-w-0\b/);
});

test("gym: menu completo só a partir de lg; abaixo disso, hambúrguer (768 px quebrava)", () => {
	const nav = ler("gym/_components/GymNav.tsx");
	assert.doesNotMatch(nav, /hidden md:flex/);
	assert.match(nav, /hidden lg:flex/);
	assert.match(nav, /lg:hidden text-white/);
});

test("luxury: links do meio só a partir de lg, sem quebra de linha", () => {
	const nav = ler("luxury/_components/nav.tsx");
	assert.doesNotMatch(nav, /hidden md:flex/);
	assert.match(nav, /hidden lg:flex[^"]*whitespace-nowrap/);
});

test("luxury: nav sem mix-blend-difference (ilegível sobre foto de tom médio)", () => {
	const nav = ler("luxury/_components/nav.tsx");
	const navTag = nav.match(/<nav\s+className=\{[\s\S]*?\n\t\t\t>/)?.[0] ?? "";
	assert.ok(navTag.length > 0, "tag <nav> do topo não encontrada");
	assert.doesNotMatch(navTag, /mix-blend-difference/);
	assert.match(navTag, /backdrop-blur/);
});

test("fintech: colunas do hero encolhem no celular (min-w-0)", () => {
	assert.match(ler("fintech/page.tsx"), /space-y-8 min-w-0/);
});
