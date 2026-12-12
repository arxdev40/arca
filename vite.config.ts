import { svelte } from "@sveltejs/vite-plugin-svelte";
import tailwindcss from "@tailwindcss/vite";
import { svelteTesting } from "@testing-library/svelte/vite";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig, type Plugin } from "vitest/config";

function minifyHtmlPlugin(): Plugin {
	return {
		name: "arca-minify-html",
		enforce: "post",
		apply: "build",
		transformIndexHtml(html: string): string {
			return html
				.replace(/<!--[\s\S]*?-->/g, "")
				.replace(/>\s+</g, "><")
				.replace(/\s{2,}/g, " ")
				.trim();
		},
	};
}

export default defineConfig({
	base: "./",
	plugins: [
		svelte(),
		tailwindcss(),
		svelteTesting(),
		minifyHtmlPlugin(),
		VitePWA({
			registerType: "autoUpdate",
			includeAssets: [
				"favicon.svg",
				"pwa-icon-192.png",
				"pwa-icon-512.png",
				"og-image.png",
				"404.html",
				"robots.txt",
			],
			manifest: {
				name: "Arca — Catatan Kas Kelas",
				short_name: "Arca",
				description: "Aplikasi catatan kas kelas offline-first untuk bendahara kelas.",
				theme_color: "#ffffff",
				background_color: "#ffffff",
				display: "standalone",
				start_url: "./",
				scope: "./",
				lang: "id",
				icons: [
					{
						src: "./favicon.svg",
						sizes: "any",
						type: "image/svg+xml",
						purpose: "any",
					},
					{
						src: "./pwa-icon-192.png",
						sizes: "192x192",
						type: "image/png",
						purpose: "any maskable",
					},
					{
						src: "./pwa-icon-512.png",
						sizes: "512x512",
						type: "image/png",
						purpose: "any maskable",
					},
				],
			},
		}),
	],
	test: {
		environment: "jsdom",
		setupFiles: ["tests/setup-jsdom.ts"],
		include: ["tests/**/*.test.ts"],
	},
});
