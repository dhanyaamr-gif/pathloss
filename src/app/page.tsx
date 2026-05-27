"use client";
import { useEffect, useRef } from "react";
import { createScene } from "../scenes/MainScene";

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      createScene(canvasRef.current);
    }
  }, []);

  return (
    <main style={{ width: "100vw", height: "100vh", overflow: "hidden", margin: 0, padding: 0 }}>
      <canvas
        ref={canvasRef}
        style={{ width: "100%", height: "100%", display: "block" }}
      />
    </main>
  );
}