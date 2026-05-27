import { Engine } from "@babylonjs/core/Engines/engine";
import { Scene } from "@babylonjs/core/scene";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { FreeCamera } from "@babylonjs/core/Cameras/freeCamera";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Mesh } from "@babylonjs/core/Meshes/mesh";

import { createReceiver, getPosition } from "../components/Receiver";
import { createHeatMap } from "../components/HeatMap";
import { createUI, SignalState } from "../components/UI";
import { calculateDistance } from "../utils/signalEngine";
import { calculatePathLoss } from "../utils/pathLoss";
import { generateShadowing } from "../utils/shadowing";

export function createScene(canvas: HTMLCanvasElement): { engine: Engine; scene: Scene } {
	const engine = new Engine(canvas, true);
	const scene = new Scene(engine);

	new HemisphericLight("hemiLight", new Vector3(0, 1, 0), scene);

	const camera = new FreeCamera("freeCamera", new Vector3(0, 5, -15), scene);
	camera.attachControl(canvas, true);
	camera.keysUp = [87];
	camera.keysDown = [83];
	camera.keysLeft = [65];
	camera.keysRight = [68];
	camera.speed = 0.6;
	camera.inertia = 0.8;

	const ground = MeshBuilder.CreateGround("ground", { width: 100, height: 100 }, scene);
	const groundMaterial = new StandardMaterial("groundMaterial", scene);
	groundMaterial.diffuseColor = new Color3(0.2, 0.6, 0.25);
	ground.material = groundMaterial;

	const skybox = MeshBuilder.CreateBox("skybox", { size: 1000 }, scene);
	const skyboxMaterial = new StandardMaterial("skyboxMaterial", scene);
	skyboxMaterial.backFaceCulling = false;
	skyboxMaterial.diffuseColor = new Color3(0.5, 0.7, 0.95);
	skyboxMaterial.specularColor = new Color3(0, 0, 0);
	skyboxMaterial.emissiveColor = new Color3(0.5, 0.7, 0.95);
	skyboxMaterial.disableLighting = true;
	skybox.material = skyboxMaterial;

	const cellTower = MeshBuilder.CreateCylinder(
		"cellTower",
		{ height: 10, diameter: 1.2, tessellation: 16 },
		scene
	);
	cellTower.position = new Vector3(0, 5, 0);

	const buildingMaterial = new StandardMaterial("buildingMaterial", scene);
	buildingMaterial.diffuseColor = new Color3(0.35, 0.36, 0.4);

	const buildings: Mesh[] = [
		MeshBuilder.CreateBox("buildingA", { width: 10, height: 10, depth: 10 }, scene),
		MeshBuilder.CreateBox("buildingB", { width: 12, height: 10, depth: 8 }, scene),
		MeshBuilder.CreateBox("buildingC", { width: 14, height: 12, depth: 10 }, scene),
	];
	buildings[0].position = new Vector3(20, 5, 10);
	buildings[1].position = new Vector3(-15, 5, 20);
	buildings[2].position = new Vector3(30, 5, -10);
	buildings.forEach((building) => {
		building.material = buildingMaterial;
	});

	const ringMaterial = new StandardMaterial("ringMaterial", scene);
	ringMaterial.diffuseColor = new Color3(0.3, 0.8, 1);
	ringMaterial.emissiveColor = new Color3(0.3, 0.8, 1);
	ringMaterial.alpha = 0.6;

	const rings: Mesh[] = [
		MeshBuilder.CreateTorus("signalRing1", { diameter: 2, thickness: 0.08 }, scene),
		MeshBuilder.CreateTorus("signalRing2", { diameter: 2, thickness: 0.08 }, scene),
		MeshBuilder.CreateTorus("signalRing3", { diameter: 2, thickness: 0.08 }, scene),
	];
	const ringBaseScales = [1, 1.5, 2];
	const ringPhases = [0, 0.6, 1.2];
	rings.forEach((ring, index) => {
		ring.position = new Vector3(0, 0.12, 0);
		ring.rotation.x = Math.PI / 2;
		ring.material = ringMaterial;
		ring.scaling = new Vector3(ringBaseScales[index], 1, ringBaseScales[index]);
	});

	createReceiver(scene);

	const signalState: SignalState = {
		signalDbm: 0,
		distanceMeters: 0,
		environment: "free",
		pathLossExponent: 2,
		shadowingEnabled: true,
		sigma: 4,
		transmitterPowerDbm: 20,
	};

	createHeatMap(scene, getPosition, () => signalState.signalDbm);
	createUI(scene, signalState);

	scene.fogMode = Scene.FOGMODE_EXP2;
	scene.fogDensity = 0.01;
	scene.fogColor = new Color3(0.82, 0.9, 1.0);

	scene.registerBeforeRender(() => {
		const receiverPosition = getPosition();
		const distance = calculateDistance(receiverPosition, cellTower.position);
		const pathLoss = calculatePathLoss(distance, signalState.pathLossExponent);
		const shadowing = signalState.shadowingEnabled
			? generateShadowing(signalState.sigma)
			: 0;

		let buildingLoss = 0;
		for (const building of buildings) {
			const receiverToBuilding = receiverPosition.subtract(building.position);
			const withinRange = receiverToBuilding.length() <= 3;
			const towerToBuilding = building.position.subtract(cellTower.position);
			const towerToReceiver = receiverPosition.subtract(cellTower.position);
			const buildingBetween =
				Vector3.Dot(towerToBuilding, towerToReceiver) > 0 &&
				Vector3.Dot(towerToBuilding, towerToReceiver) <
					towerToReceiver.lengthSquared();

			if (withinRange && buildingBetween) {
				buildingLoss = 20;
				break;
			}
		}

		const receivedPower =
			signalState.transmitterPowerDbm - pathLoss - buildingLoss + shadowing;

		signalState.distanceMeters = distance;
		signalState.signalDbm = receivedPower;

		const timeSeconds = performance.now() / 1000;
		rings.forEach((ring, index) => {
			const phase = ringPhases[index];
			const pulse = (timeSeconds * 0.6 + phase) % 1;
			const scale = ringBaseScales[index] + pulse * 6;
			ring.scaling.x = scale;
			ring.scaling.z = scale;
			ring.material!.alpha = 0.7 - pulse * 0.7;
		});
	});

	const targetFrameMs = 1000 / 60;
	let lastFrame = 0;
	engine.runRenderLoop(() => {
		const now = performance.now();
		if (now - lastFrame < targetFrameMs) {
			return;
		}

		lastFrame = now;
		scene.render();
	});

	window.addEventListener("resize", () => engine.resize());

	return { engine, scene };
}
