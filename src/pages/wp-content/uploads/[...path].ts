import type { APIRoute } from "astro";
import { MediaRepository } from "emdash";
import { getDb } from "emdash/runtime";

export const GET: APIRoute = async ({ params, redirect }) => {
	const filename = params.path?.split("/").pop();
	if (!filename) return new Response("Not found", { status: 404 });

	const media = new MediaRepository(await getDb());

	// 完全一致 → サイズ違いの接尾辞を外した名前、の順に探す
	const original = filename.replace(/-(\d+x\d+|scaled)(?=\.[a-z0-9]+$)/i, "");
	for (const name of new Set([filename, original])) {
		const item = await media.findByFilename(name);
		if (item?.storageKey) {
			return redirect(`/_emdash/api/media/file/${item.storageKey}`, 301);
		}
	}

	return new Response("Not found", { status: 404 });
};
