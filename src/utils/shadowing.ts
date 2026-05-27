export let shadowingEnabled = true;

export function generateShadowing(sigma: number): number {
	if (!shadowingEnabled) {
		return 0;
	}

	const u1 = Math.random();
	const u2 = Math.random();
	const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
	return z0 * sigma;
}
