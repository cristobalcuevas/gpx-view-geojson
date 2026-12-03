import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { t as createAstro } from "./compiler_oKDWwqfz.mjs";
import { K as AstroError, h as InvalidComponentArgs } from "./errors-data_Bu7LYtXB.mjs";
import { c as renderTemplate, l as renderHead, r as renderComponent, u as createRenderInstruction } from "./server_CNNN1ndg.mjs";
// node_modules/@astrojs/runtime/dist/internal/server/astro-component.js
function validateArgs(args) {
	if (args.length !== 3) return false;
	if (!args[0] || typeof args[0] !== "object") return false;
	return true;
}
function baseCreateComponent(cb, moduleId, propagation) {
	const name = moduleId?.split("/").pop()?.replace(".astro", "") ?? "";
	const fn = (...args) => {
		if (!validateArgs(args)) throw new AstroError({
			...InvalidComponentArgs,
			message: InvalidComponentArgs.message(name)
		});
		return cb(...args);
	};
	Object.defineProperty(fn, "name", {
		value: name,
		writable: false
	});
	fn.isAstroComponentFactory = true;
	fn.moduleId = moduleId;
	fn.propagation = propagation;
	return fn;
}
function createComponentWithOptions(opts) {
	return baseCreateComponent(opts.factory, opts.moduleId, opts.propagation);
}
function createComponent(arg1, moduleId, propagation) {
	if (typeof arg1 === "function") return baseCreateComponent(arg1, moduleId, propagation);
	else return createComponentWithOptions(arg1);
}
// node_modules/@astrojs/runtime/dist/internal/server/render/script.js
/**
* Relies on the `renderScript: true` compiler option
* @experimental
*/
async function renderScript(result, id) {
	const inlined = result.inlinedScripts.get(id);
	let content = "";
	if (inlined != null) {
		if (inlined) content = `<script type="module">${inlined}<\/script>`;
	} else {
		const resolved = await result.resolve(id);
		content = `<script type="module" src="${result.userAssetsBase ? (result.base === "/" ? "" : result.base) + result.userAssetsBase : ""}${resolved}"><\/script>`;
	}
	return createRenderInstruction({
		type: "script",
		id,
		content
	});
}
// node_modules/@vercel/speed-insights/dist/astro/index.astro
createAstro("https://astro.build");
var $$Index$2 = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Index$2;
	const propsStr = JSON.stringify(Astro.props);
	const paramsStr = JSON.stringify(Astro.params);
	return renderTemplate`${renderComponent($$result, "vercel-speed-insights", "vercel-speed-insights", {
		"data-props": propsStr,
		"data-params": paramsStr,
		"data-pathname": Astro.url.pathname
	})}${renderScript($$result, "C:/Users/USUARIO/Documents/Proyectos/cycling-map/node_modules/@vercel/speed-insights/dist/astro/index.astro?astro&type=script&index=0&lang.ts")}`;
}, "C:/Users/USUARIO/Documents/Proyectos/cycling-map/node_modules/@vercel/speed-insights/dist/astro/index.astro", void 0);
// node_modules/@vercel/analytics/dist/astro/index.astro
createAstro("https://astro.build");
var $$Index$1 = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Index$1;
	const propsStr = JSON.stringify(Astro.props);
	const paramsStr = JSON.stringify(Astro.params);
	return renderTemplate`${renderComponent($$result, "vercel-analytics", "vercel-analytics", {
		"data-props": propsStr,
		"data-params": paramsStr,
		"data-pathname": Astro.url.pathname
	})}${renderScript($$result, "C:/Users/USUARIO/Documents/Proyectos/cycling-map/node_modules/@vercel/analytics/dist/astro/index.astro?astro&type=script&index=0&lang.ts")}`;
}, "C:/Users/USUARIO/Documents/Proyectos/cycling-map/node_modules/@vercel/analytics/dist/astro/index.astro", void 0);
// src/pages/index.astro
var pages_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Index,
	file: () => $$file,
	url: () => ""
});
var $$Index = createComponent(($$result, $$props, $$slots) => {
	return renderTemplate`<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Mapa interactivo de la ruta ciclista"><title>Ruta ciclista con GeoJSON</title>${renderComponent($$result, "Analytics", $$Index$1, {})}${renderComponent($$result, "SpeedInsights", $$Index$2, {})}${renderHead($$result)}</head><body class="font-sans"><main class="m-6 w-auto"><header class="mb-6 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end"><div><p class="mb-2 text-xs font-extrabold text-slate-500">6 de Diciembre</p><h1 class="text-4xl font-bold">Coronel → Laraquete</h1><p class="mt-2 text-slate-500">La competencia arranca en Coronel rumbo a Laraquete. Conectando la sectores intermedios por caminos forestales.</p></div><div class="text-5xl font-extrabold"><p id="distance-value">— km</p></div></header><section class="grid grid-cols-2 gap-3 sm:grid-cols-4"><div class="rounded-xl border border-slate-300 bg-white p-4"><span class="mb-2 block text-xs font-extrabold tracking-widest text-slate-500">Partida</span><p class="text-sm font-bold">Coronel</p></div><div class="rounded-xl border border-slate-300 bg-white p-4"><span class="mb-2 block text-xs font-extrabold tracking-widest text-slate-500">Llegada</span><p class="text-sm font-bold">Laraquete</p></div><div class="rounded-xl border border-slate-300 bg-white p-4"><span class="mb-2 block text-xs font-extrabold tracking-widest text-slate-500">Largada</span><p class="text-sm font-bold">10:00</p></div><div class="rounded-xl border border-slate-300 bg-white p-4"><span class="mb-2 block text-xs font-extrabold tracking-widest text-slate-500">Citacion</span><p class="text-sm font-bold">08:00</p></div></section><section class="mt-4 rounded-xl border border-slate-300 bg-white p-5"><div class="mb-4 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"><h2 class="text-xl font-bold">Mapa del recorrido</h2><div class="flex w-full flex-wrap items-center gap-2 sm:w-auto"><label class="cursor-pointer rounded-lg border border-slate-300 bg-slate-100 p-2 text-xs font-bold text-slate-700 hover:bg-slate-200" for="gpx-file">Cargar GPX</label><input id="gpx-file" class="hidden" type="file" accept=".gpx,application/gpx+xml,application/xml,text/xml"></div></div><div id="map" class="z-0 h-[420px] w-full rounded-lg bg-[#e9eee8] sm:h-[510px]" aria-label="Mapa interactivo del recorrido"></div><div class="m-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500"><div class="flex items-center gap-2"><span class="h-3 w-3 shrink-0 rounded-full border-1 border-white bg-emerald-700 shadow-sm" aria-hidden="true"></span><span>Partida de la ruta</span></div><div class="flex items-center gap-2"><span class="h-3 w-3 shrink-0 rounded-full border-1 border-black bg-white shadow-sm" aria-hidden="true"></span><span>Llegada de la ruta</span></div><button id="fit-route" class="cursor-pointer rounded-lg border border-slate-300 bg-slate-100 p-2 text-xs font-bold text-slate-700 hover:bg-slate-200" type="button">Centrar recorrido</button></div></section><section class="mt-4 rounded-xl border border-slate-300 bg-white p-5"><div class="mb-4 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"><div><h2 class="text-xl font-bold">Altimetría</h2><p class="mt-2 text-sm text-slate-500">Desliza el control para mover el indicador simultáneamente en el mapa y el perfil.</p></div></div><div class="mb-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-500"><p>Altura mínima-máxima: <span id="elevation-range" class="text-slate-700">—</span></p><p>Desnivel positivo acumulado: <span id="ascent-value" class="text-slate-700">—</span></p></div><div class="relative h-[230px]"><canvas id="elevation-chart" aria-label="Perfil de elevación"></canvas></div><output id="profile-reading" class="whitespace-nowrap text-sm font-extrabold text-slate-700">—</output><div class="mt-4 flex items-center gap-4 text-xs text-slate-500"><label for="route-slider">Explorar el recorrido</label><input id="route-slider" class="flex-1 accent-emerald-700" type="range" min="0" max="0" value="0" step="1" disabled></div></section><footer class="flex flex-col justify-between gap-3 px-0.5 py-4 text-xs text-slate-500 sm:flex-row"><span>Los datos de recorrido y elevación están verificados.</span><span>Leaflet 1.9.4 · Natural Earth</span></footer></main>${renderScript($$result, "C:/Users/USUARIO/Documents/Proyectos/cycling-map/src/pages/index.astro?astro&type=script&index=0&lang.ts")}</body></html>`;
}, "C:/Users/USUARIO/Documents/Proyectos/cycling-map/src/pages/index.astro", void 0);
var $$file = "C:/Users/USUARIO/Documents/Proyectos/cycling-map/src/pages/index.astro";
// \0virtual:astro:page:src/pages/index@_@astro
var page = () => pages_exports;
export { page };
