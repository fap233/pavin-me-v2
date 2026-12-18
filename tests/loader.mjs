// Hook de resolução só para os testes: "@/x" -> src/x(.ts) e imports sem extensão.
import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import { readFileSync } from "node:fs";
import ts from "typescript";
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src");
export async function resolve(spec, ctx, next) {
	if (spec.startsWith("@/")) {
		const base = path.join(SRC, spec.slice(2));
		for (const c of [base + ".ts", base + ".tsx", path.join(base, "index.ts")])
			if (existsSync(c)) return next(pathToFileURL(c).href, ctx);
	}
	if (spec.startsWith(".") && !path.extname(spec) && ctx.parentURL) {
		const c = path.resolve(path.dirname(fileURLToPath(ctx.parentURL)), spec + ".ts");
		if (existsSync(c)) return next(pathToFileURL(c).href, ctx);
	}
	try {
		return await next(spec, ctx);
	} catch (e) {
		if (!spec.startsWith(".") && !spec.startsWith("/")) return next(spec + ".js", ctx);
		throw e;
	}
}

// Node sem suporte nativo a TS: transpila .ts/.tsx com o typescript do projeto.
export async function load(url, ctx, next) {
	if (/\.tsx?$/.test(url) && !url.includes("/node_modules/")) {
		const src = readFileSync(fileURLToPath(url), "utf8");
		const out = ts.transpileModule(src, {
			compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
		});
		return { format: "module", source: out.outputText, shortCircuit: true };
	}
	return next(url, ctx);
}
