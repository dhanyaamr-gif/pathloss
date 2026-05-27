import { Vector3 } from "@babylonjs/core/Maths/math.vector";

import { calculatePathLoss } from "./pathLoss";

const TRANSMITTER_POWER_DBM = 20;

export function calculateReceivedPower(d: number, n: number, shadowing: number): number {
	return TRANSMITTER_POWER_DBM - calculatePathLoss(d, n) + shadowing;
}

export function calculateDistance(pos1: Vector3, pos2: Vector3): number {
	return Vector3.Distance(pos1, pos2);
}
