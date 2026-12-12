declare module "aos" {
	interface AosOptions {
		duration?: number;
		easing?: string;
		once?: boolean;
		offset?: number;
	}

	interface AosInstance {
		init(options?: AosOptions): void;
		refresh(): void;
	}

	const aos: AosInstance;
	export default aos;
}
