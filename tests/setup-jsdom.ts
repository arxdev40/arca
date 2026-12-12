import { vi } from "vitest";

if (typeof window !== "undefined") {
	Object.defineProperty(window, "matchMedia", {
		writable: true,
		value: vi.fn().mockImplementation((query: string) => ({
			matches: true,
			media: query,
			onchange: null,
			addListener: vi.fn(),
			removeListener: vi.fn(),
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
			dispatchEvent: vi.fn(),
		})),
	});

	if (typeof Element !== "undefined") {
		Element.prototype.animate = function () {
			const anim = {
				finished: Promise.resolve(),
				cancel: vi.fn(),
				finish: vi.fn(),
				play: vi.fn(),
				pause: vi.fn(),
				reverse: vi.fn(),
				addEventListener: vi.fn(),
				removeEventListener: vi.fn(),
				onfinish: null as ((event: AnimationPlaybackEvent) => void) | null,
				oncancel: null as ((event: AnimationPlaybackEvent) => void) | null,
			};
			queueMicrotask(() => {
				if (typeof anim.onfinish === "function") {
					anim.onfinish({} as AnimationPlaybackEvent);
				}
			});
			return anim as unknown as Animation;
		};
	}
}
