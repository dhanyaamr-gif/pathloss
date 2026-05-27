import { Scene } from "@babylonjs/core/scene";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { KeyboardEventTypes } from "@babylonjs/core/Events/keyboardEvents";

let currentPosition = new Vector3(10, 1, 0);

export function getPosition(): Vector3 {
	return currentPosition.clone();
}

export function createReceiver(scene: Scene) {
	const receiver = MeshBuilder.CreateBox("receiver", { size: 1 }, scene);
	receiver.position = currentPosition.clone();

	const pressedKeys = new Set<string>();

	scene.onKeyboardObservable.add((info) => {
		const eventKey = info.event.key.toLowerCase();
		if (info.type === KeyboardEventTypes.KEYDOWN) {
			pressedKeys.add(eventKey);
		}
		if (info.type === KeyboardEventTypes.KEYUP) {
			pressedKeys.delete(eventKey);
		}
	});

	scene.onBeforeRenderObservable.add(() => {
		const direction = new Vector3(0, 0, 0);
		if (pressedKeys.has("w")) {
			direction.z += 1;
		}
		if (pressedKeys.has("s")) {
			direction.z -= 1;
		}
		if (pressedKeys.has("a")) {
			direction.x -= 1;
		}
		if (pressedKeys.has("d")) {
			direction.x += 1;
		}

		if (direction.lengthSquared() > 0) {
			direction.normalize();
			const deltaSeconds = scene.getEngine().getDeltaTime() / 1000;
			const speed = 6;
			receiver.position.x += direction.x * speed * deltaSeconds;
			receiver.position.z += direction.z * speed * deltaSeconds;
			receiver.position.y = 1;
			currentPosition = receiver.position.clone();
		} else {
			currentPosition = receiver.position.clone();
		}
	});

	return receiver;
}
