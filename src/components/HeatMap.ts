import { Scene } from "@babylonjs/core/scene";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";

const SAMPLE_INTERVAL_MS = 500;
const SPHERE_RADIUS = 0.3;

function getSignalColor(signalDbm: number): Color3 {
	if (signalDbm > -70) {
		return new Color3(0.1, 0.8, 0.2);
	}

	if (signalDbm < -90) {
		return new Color3(0.9, 0.1, 0.1);
	}

	const t = (signalDbm + 90) / 20;
	const yellow = new Color3(0.98, 0.8, 0.2);
	const orange = new Color3(0.97, 0.45, 0.1);
	return Color3.Lerp(orange, yellow, t);
}

export function createHeatMap(
	scene: Scene,
	getPosition: () => Vector3,
	getSignal: () => number
): number {
	return window.setInterval(() => {
		const position = getPosition();
		const signalDbm = getSignal();
		const sphere = MeshBuilder.CreateSphere(
			`heatPoint-${Date.now()}`,
			{ diameter: SPHERE_RADIUS * 2 },
			scene
		);
		sphere.position = new Vector3(position.x, SPHERE_RADIUS, position.z);

		const material = new StandardMaterial(`heatMaterial-${Date.now()}`, scene);
		material.diffuseColor = getSignalColor(signalDbm);
		sphere.material = material;
	}, SAMPLE_INTERVAL_MS);
}
