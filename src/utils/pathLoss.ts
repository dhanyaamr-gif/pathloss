const REFERENCE_DISTANCE_METERS = 1;
const REFERENCE_PATH_LOSS_DB = 20;

export function calculatePathLoss(d: number, n: number): number {
	const distance = Math.max(d, REFERENCE_DISTANCE_METERS);
	return (
		REFERENCE_PATH_LOSS_DB +
		10 * n * Math.log10(distance / REFERENCE_DISTANCE_METERS)
	);
}
