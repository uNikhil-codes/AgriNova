import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RotateCcw, Expand, Move, Shrink } from "lucide-react";

// A decorative, locally rendered field. It does not represent measured farm data.
export default function FieldScene({ selected = "all" }) {
  const host = useRef(null),
    controls = useRef({ reset: () => {} });
  const [expanded, setExpanded] = useState(false),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    const container = host.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    container.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 100);
    camera.position.set(11, 12, 14);
    camera.lookAt(0, 0, 0);
    scene.add(new THREE.HemisphereLight(0xfff9e9, 0x6a7946, 2.1));
    const sun = new THREE.DirectionalLight(0xfff6d8, 3.7);
    sun.position.set(-5, 12, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, {
      left: -9,
      right: 9,
      top: 9,
      bottom: -9,
    });
    sun.shadow.bias = -0.001;
    scene.add(sun);
    const farm = new THREE.Group();
    farm.rotation.y = -0.22;
    scene.add(farm);
    const materials = [];
    const geometries = [];
    const mat = (color, roughness = 0.88) => {
      const m = new THREE.MeshStandardMaterial({ color, roughness });
      materials.push(m);
      return m;
    };
    const soil = mat("#786943"),
      edge = mat("#9c8b60"),
      grass = mat("#738b35"),
      path = mat("#dfcf9b"),
      wood = mat("#7b633d");
    const greens = ["#405e22", "#4d7625", "#668d2b", "#86a83a", "#a4b94c"].map(
      (c) => mat(c),
    );
    const red = mat("#de5135"),
      leaf = mat("#487d28");
    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    geometries.push(boxGeo);
    const sphereGeo = new THREE.IcosahedronGeometry(1, 1);
    geometries.push(sphereGeo);
    const batches = new Map();
    function mesh(geo, m, x, y, z, sx = 1, sy = sx, sz = sx, parent = farm) {
      const transform = new THREE.Object3D();
      transform.position.set(x, y, z);
      transform.scale.set(sx, sy, sz);
      transform.updateMatrix();
      const key = geo.uuid + m.uuid + parent.uuid;
      if (!batches.has(key)) batches.set(key, { geo, m, parent, matrices: [] });
      batches.get(key).matrices.push(transform.matrix.clone());
    }
    const box = (m, x, y, z, w, h, d, parent = farm) =>
      mesh(boxGeo, m, x, y, z, w, h, d, parent);
    box(edge, 0, -0.48, 0, 8.4, 0.65, 6.8);
    box(soil, 0, -0.12, 0, 8.4, 0.18, 6.8);
    box(grass, 0, 0, 0, 8.32, 0.09, 6.72);
    // Border grass creates a softer, organic edge on the floating parcel.
    const rand = (n) => {
      const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
      return v - Math.floor(v);
    };
    for (let i = 0; i < 185; i++) {
      const side = i % 4,
        p = rand(i) * 2 - 1;
      const x = side < 2 ? p * 4.15 : side === 2 ? -4.12 : 4.12,
        z = side < 2 ? (side === 0 ? -3.3 : 3.3) : p * 3.3;
      mesh(
        sphereGeo,
        greens[2 + (i % 3)],
        x,
        0.07 + rand(i + 22) * 0.04,
        z,
        0.075,
        0.11,
        0.07,
      );
    }
    box(path, 0, 0.065, 0.15, 8.3, 0.06, 0.34);
    box(path, 0.45, 0.065, 0, 0.31, 0.06, 6.65);
    const cropGroups = {};
    function plot(name, x, z, w, d) {
      const g = new THREE.Group();
      farm.add(g);
      cropGroups[name] = g;
      box(soil, x, 0.045, z, w, 0.07, d, g);
      return g;
    }
    const chilli = plot("crop", -1.85, 1.78, 3.7, 2.65);
    for (let row = 0; row < 7; row++) {
      const z = 0.68 + row * 0.36;
      box(
        mat(row % 2 ? "#75853a" : "#7d8a3e"),
        -1.86,
        0.11,
        z,
        3.66,
        0.16,
        0.17,
        chilli,
      );
      for (let col = 0; col < 12; col++) {
        const x = -3.53 + col * 0.3;
        const h = 0.18 + rand(row * 15 + col) * 0.11;
        mesh(sphereGeo, leaf, x, 0.22 + h / 2, z, 0.14, h, 0.15, chilli);
        if ((row + col) % 3 === 0)
          mesh(
            sphereGeo,
            red,
            x + 0.055,
            0.23,
            z + 0.09,
            0.025,
            0.07,
            0.025,
            chilli,
          );
      }
    }
    const paddy = plot("soil", 2.35, 1.8, 3.25, 2.7);
    for (let row = 0; row < 10; row++)
      for (let col = 0; col < 15; col++) {
        mesh(
          sphereGeo,
          greens[((row + col) % 3) + 2],
          0.92 + col * 0.2,
          0.17 + rand(col + row) * 0.06,
          0.64 + row * 0.25,
          0.085,
          0.16,
          0.085,
          paddy,
        );
      }
    const orchard = plot("trees", -1.85, -1.65, 3.7, 2.72);
    const trunkGeo = new THREE.CylinderGeometry(0.035, 0.06, 0.55, 6);
    geometries.push(trunkGeo);
    function tree(x, z, scale = 1, parent = orchard) {
      mesh(trunkGeo, wood, x, 0.31 * scale, z, scale, scale, scale, parent);
      for (let k = 0; k < 5; k++) {
        const a = k * 2.4;
        mesh(
          sphereGeo,
          greens[k % 3],
          x + Math.cos(a) * 0.15 * scale,
          (0.65 + (k === 4 ? 0.2 : 0)) * scale,
          z + Math.sin(a) * 0.14 * scale,
          0.34 * scale,
          0.42 * scale,
          0.32 * scale,
          parent,
        );
      }
    }
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 4; c++)
        tree(-3.2 + c * 0.94, -2.65 + r * 0.88, 0.9 + rand(r * 4 + c) * 0.25);
    const beds = plot("water", 2.3, -1.7, 3.25, 2.7);
    for (let r = 0; r < 6; r++) {
      box(mat("#958349"), 2.3, 0.08, -2.82 + r * 0.43, 3.15, 0.15, 0.29, beds);
      for (let c = 0; c < 11; c++)
        mesh(
          sphereGeo,
          greens[2 + ((c + r) % 3)],
          0.91 + c * 0.28,
          0.19,
          -2.82 + r * 0.43,
          0.12,
          0.12,
          0.13,
          beds,
        );
    }
    // Tiny irrigation tank and wooden sign, never presented as live sensor hardware.
    const tankMat = mat("#c2ccbb");
    const tankGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.43, 16);
    geometries.push(tankGeo);
    mesh(tankGeo, tankMat, 3.87, 0.31, -3.02);
    box(wood, -3.91, 0.28, 2.9, 0.055, 0.5, 0.055);
    box(path, -3.91, 0.53, 2.9, 0.47, 0.25, 0.06);
    // Batch hundreds of plants into a few GPU draw calls for mobile devices.
    batches.forEach(({ geo, m, parent, matrices }) => {
      const instances = new THREE.InstancedMesh(geo, m, matrices.length);
      matrices.forEach((matrix, i) => instances.setMatrixAt(i, matrix));
      instances.castShadow = true;
      instances.receiveShadow = true;
      parent.add(instances);
    });
    const floorGeo = new THREE.PlaneGeometry(200, 200);
    geometries.push(floorGeo);
    const shadowMat = new THREE.ShadowMaterial({ opacity: 0.14 });
    materials.push(shadowMat);
    const floor = new THREE.Mesh(floorGeo, shadowMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.86;
    floor.receiveShadow = true;
    scene.add(floor);
    let rotation = -0.22,
      targetRotation = -0.22,
      drag = false,
      previousX = 0,
      frame;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let visible = true;
    const io = new IntersectionObserver(
      ([entry]) => (visible = entry.isIntersecting),
    );
    io.observe(container);
    const resize = () => {
      const { width, height } = container.getBoundingClientRect();
      renderer.setSize(width, height);
      camera.aspect = width / Math.max(height, 1);
      camera.position.set(11, 12, 14).multiplyScalar(width < 480 ? 1.05 : 0.8);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    resize();
    const down = (e) => {
      drag = true;
      previousX = e.clientX;
      container.setPointerCapture(e.pointerId);
    };
    const move = (e) => {
      if (drag) {
        targetRotation += (e.clientX - previousX) * 0.007;
        previousX = e.clientX;
      }
    };
    const up = () => (drag = false);
    container.addEventListener("pointerdown", down);
    container.addEventListener("pointermove", move);
    container.addEventListener("pointerup", up);
    container.addEventListener("pointercancel", up);
    const key = (e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        targetRotation += e.key === "ArrowLeft" ? -0.2 : 0.2;
      }
    };
    container.addEventListener("keydown", key);
    controls.current = {
      reset: () => (targetRotation = -0.22),
      highlight: (key) => {
        Object.entries(cropGroups).forEach(
          ([name, g]) =>
            (g.position.y = key === "all" || key !== name ? 0 : 0.16),
        );
      },
    };
    function draw(t) {
      frame = requestAnimationFrame(draw);
      if (!visible) return;
      rotation += (targetRotation - rotation) * (reduced ? 1 : 0.065);
      farm.rotation.y = rotation;
      farm.position.y = reduced ? 0 : Math.sin(t * 0.00065) * 0.025;
      renderer.render(scene, camera);
    }
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      container.removeEventListener("pointerdown", down);
      container.removeEventListener("pointermove", move);
      container.removeEventListener("pointerup", up);
      container.removeEventListener("pointercancel", up);
      container.removeEventListener("keydown", key);
      scene.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
        if (o.isMesh && !geometries.includes(o.geometry)) o.geometry.dispose();
      });
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);
  useEffect(() => controls.current.highlight?.(selected), [selected]);
  useEffect(() => {
    if (!expanded) return;
    const key = (e) => {
      if (e.key === "Escape") setExpanded(false);
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [expanded]);
  return (
    <div className={"field-scene " + (expanded ? "scene-expanded" : "")}>
      <div
        ref={host}
        className="scene-canvas"
        role="img"
        aria-label="Interactive illustrative 3D farm. Drag or use left and right arrows to rotate."
        tabIndex={0}
      >
        {failed && (
          <div className="field-fallback">
            <span>🌳</span>
            <span>🌿 🌿 🌿</span>
            <span>🌱 🌱 🌱</span>
          </div>
        )}
      </div>
      <div className="scene-hint">
        <Move size={12} />
        {failed ? "Illustrative field" : "Drag to explore"}
        <span>·</span>Illustrative field
      </div>
      <div className="scene-tools">
        <button
          aria-label="Reset field rotation"
          onClick={() => controls.current.reset()}
        >
          <RotateCcw size={16} />
        </button>
        <button
          aria-label={expanded ? "Close expanded field" : "Expand field view"}
          aria-pressed={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? <Shrink size={16} /> : <Expand size={16} />}
        </button>
      </div>
    </div>
  );
}
