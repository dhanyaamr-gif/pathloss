import { createScene } from "./scenes/MainScene";

window.addEventListener("DOMContentLoaded", () => {
    const canvas = document.querySelector("canvas") as HTMLCanvasElement;
    if (!canvas) {
        throw new Error("Canvas not found");
    }
    createScene(canvas);
});