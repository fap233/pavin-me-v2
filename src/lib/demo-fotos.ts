/**
 * Fotos das demos (/demos/*), servidas do próprio site.
 *
 * Antes elas vinham direto do Unsplash (hotlink): uma foto saiu do ar e o card
 * da demo ficou quebrado (duas vezes: a padaria em 2026 e a Glass House em
 * 18/12/2026), e cada demo abria conexão com um terceiro para baixar JPEG de
 * 200 KB a 4 MB. Agora cada foto fica em public/demos/fotos/<id>-<largura>.webp
 * (gerada por scripts/otimizar-fotos-demos.mjs; origem e licença em ORIGEM.md).
 */
export const DEMO_FOTO_LARGURAS = [480, 800, 1280, 1920] as const;

/** Menor largura gerada que cobre `w` (o arquivo nunca é menor que o pedido). */
export function larguraDaFoto(w: number): number {
	return (
		DEMO_FOTO_LARGURAS.find((l) => l >= w) ??
		DEMO_FOTO_LARGURAS[DEMO_FOTO_LARGURAS.length - 1]
	);
}

/** Caminho público da foto `id` (ex.: "photo-1600047509807-ba8f99d2cdde"). */
export function demoFoto(id: string, w: number): string {
	return `/demos/fotos/${id}-${larguraDaFoto(w)}.webp`;
}
