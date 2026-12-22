"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useProgress } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { DefaultLoadingManager, MathUtils, Mesh } from "three";
import { buildForms, fragmentShader, vertexShader } from "./sculpture";

import { buildLetter, letterFragment, letterVertex } from "./monogram";

function Model({
  form,
  ready,
  small,
}: {
  form: number;
  ready: () => void;
  small: boolean;
}) {
  const mesh = useRef<Mesh>(null!);
  const letter = useRef<Mesh>(null!);
  const solid = useMemo(buildLetter, []);
  const { viewport } = useThree();
  const model = useMemo(() => buildForms(small), [small]);
  const target = useRef(0);
  const progress = useRef(1);
  const pointer = useRef([0, 0]);
  const uniforms = useMemo(
    () => ({ phase: { value: 1 }, time: { value: 0 }, spread: { value: 0 } }),
    [],
  );
  useEffect(() => {
    const move = (event: PointerEvent) => {
      pointer.current = [
        event.clientX / innerWidth - 0.5,
        event.clientY / innerHeight - 0.5,
      ];
    };
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("pointermove", move);
      model.dispose();
      solid.dispose();
    };
  }, [model, solid]);
  useEffect(() => {
    const frame = requestAnimationFrame(ready);
    return () => cancelAnimationFrame(frame);
  }, [ready]);
  useFrame(({ camera }, delta) => {
    const dt = Math.min(0.05, delta);
    if (form !== 7 && target.current !== form) {
      model.retarget(form, uniforms.phase.value);
      target.current = form;
      progress.current = 0;
    }
    progress.current = Math.min(1, progress.current + dt * 2);
    const p = progress.current;
    uniforms.phase.value = p * p * (3 - 2 * p);
    uniforms.time.value += dt * 0.67;
    const t = uniforms.time.value;
    const scroll = Math.min(1, window.scrollY / window.innerHeight);
    uniforms.spread.value = Math.sin(scroll * Math.PI);
    camera.position.x = MathUtils.damp(
      camera.position.x,
      pointer.current[0] * 1.8,
      4,
      dt,
    );
    camera.position.y = MathUtils.damp(
      camera.position.y,
      -pointer.current[1] * 1.5 + scroll * 0.6,
      4,
      dt,
    );
    camera.lookAt(0, 0, 0);
    if (form === 7) {
      const mark = letter.current;
      mark.scale.setScalar(Math.min(viewport.width, viewport.height) / 8.6);
      mark.rotation.y = MathUtils.damp(
        mark.rotation.y,
        -0.36 + 0.12 * Math.sin(t * 0.7) + pointer.current[0] * 0.42,
        5,
        dt,
      );
      mark.rotation.x = MathUtils.damp(
        mark.rotation.x,
        0.12 + pointer.current[1] * 0.36,
        5,
        dt,
      );
      return;
    }
    const m = mesh.current;
    m.scale.setScalar(Math.min(viewport.width / 8.55, viewport.height / 8.6));
    m.position.x = MathUtils.damp(
      m.position.x,
      form === 0 ? 0.36 * m.scale.x : 0,
      7,
      dt,
    );
    m.position.y = MathUtils.damp(
      m.position.y,
      form === 0 ? -0.32 * m.scale.y : 0,
      7,
      dt,
    );
    m.rotation.z = MathUtils.damp(
      m.rotation.z,
      0.38 + 0.13 * Math.sin(t * 0.5) - scroll * 1.1,
      6,
      dt,
    );
    m.rotation.y = MathUtils.damp(
      m.rotation.y,
      0.24 * Math.sin(t * 0.65) + pointer.current[0] * 0.58,
      4,
      dt,
    );
    m.rotation.x = MathUtils.damp(
      m.rotation.x,
      -0.28 + 0.16 * Math.cos(t * 0.62) + pointer.current[1] * 0.5,
      4,
      dt,
    );
  });
  return (
    <>
      <mesh
        ref={letter}
        visible={form === 7}
        geometry={solid}
        rotation={[0.12, -0.36, 0]}
      >
        <shaderMaterial
          vertexShader={letterVertex}
          fragmentShader={letterFragment}
        />
      </mesh>
      <mesh
        visible={form !== 7}
        ref={mesh}
        geometry={model.geometry}
        frustumCulled={false}
      >
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
        />
      </mesh>
    </>
  );
}
function Loading() {
  const { progress } = useProgress();
  return (
    <div className="loading" role="status">
      LOADING / {Math.round(progress)}%
    </div>
  );
}
export default function Scene({ form }: { form: number }) {
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState("loading");
  const [visible, setVisible] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const pending = useRef(false);
  const onReady = useMemo(
    () => () => {
      if (pending.current) DefaultLoadingManager.itemEnd("sculpture");
      pending.current = false;
      setReady(true);
    },
    [],
  );
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const tasks = ["webgl", "sculpture"];
    pending.current = true;
    tasks.forEach((task) => DefaultLoadingManager.itemStart(task));
    const update = () =>
      setMode(
        media.matches || !document.createElement("canvas").getContext("webgl2")
          ? "still"
          : innerWidth < 760
            ? "small"
            : "large",
      );
    update();
    DefaultLoadingManager.itemEnd("webgl");
    media.addEventListener("change", update);
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(root.current!);
    return () => {
      if (pending.current) DefaultLoadingManager.itemEnd("sculpture");
      pending.current = false;
      media.removeEventListener("change", update);
      observer.disconnect();
    };
  }, [onReady]);
  useEffect(() => {
    if (mode === "still") onReady();
  }, [mode, onReady]);
  return (
    <div className="art" ref={root} aria-hidden="true">
      {mode === "still" ? (
        <div
          className="still"
          style={{ backgroundImage: "url(/form-" + form + ".webp)" }}
        />
      ) : (
        mode !== "loading" && (
          <Canvas
            orthographic
            camera={{ position: [0, 0, 10], zoom: 100 }}
            dpr={mode === "small" ? 1 : [1, 2]}
            frameloop={visible ? "always" : "never"}
            gl={{ alpha: true, antialias: true }}
            onCreated={({ gl }) =>
              gl.domElement.addEventListener("webglcontextlost", () =>
                setMode("still"),
              )
            }
          >
            <Suspense fallback={null}>
              <Model ready={onReady} form={form} small={mode === "small"} />
            </Suspense>
          </Canvas>
        )
      )}
      {!ready && mode !== "still" && <Loading />}
    </div>
  );
}
