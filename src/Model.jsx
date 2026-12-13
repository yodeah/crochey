import React, { useEffect, useRef, useState } from "react";
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Rotate3D, RotateCcw } from "lucide-react";
export default function Model({ data, id, current, partial }) {
  const host = useRef(),
    api = useRef(),
    [error, setError] = useState(false);
  useEffect(() => {
    let renderer;
    try {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setError(true);
      return;
    }
    const el = host.current;
    el.append(renderer.domElement);
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    const scene = new T.Scene(),
      camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 600);
    const controls = new OrbitControls(camera, renderer.domElement);
    const curve = new T.CatmullRomCurve3(
      [
        [-0.49, 0.4, -0.14],
        [-0.29, 0.19, 0.18],
        [-0.13, -0.39, 0.06],
        [0.09, -0.42, -0.07],
        [0.28, 0.19, 0.17],
        [0.48, 0.35, -0.1],
        [0, 0.41, -0.24],
        [-0.49, 0.35, -0.1],
        [-0.22, -0.28, -0.23],
        [0.25, -0.25, -0.26],
        [0.48, 0.33, -0.1],
      ].map((p) => new T.Vector3(...p)),
    );
    const mesh = new T.InstancedMesh(
      new T.TubeGeometry(curve, 38, 0.246, 8),
      new T.MeshStandardMaterial(),
      data.points.length,
    );
    const dummy = new T.Object3D(),
      group = new T.Group();
    data.points.forEach(([x, y, z, a, b, w, h, roll], i) => {
      dummy.position.set(x, y, z);
      dummy.rotation.set(b, a, roll, "YXZ");
      dummy.scale.set(w, h, 1.18);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    group.add(mesh);
    for (const [x, y, z, r, color] of data.extras) {
      const dot = new T.Mesh(
        new T.SphereGeometry(r),
        new T.MeshStandardMaterial({ color }),
      );
      dot.position.set(x, y, z);
      group.add(dot);
    }
    for (const [x, y, z, r] of data.extras.slice(0, 2)) {
      const gleam = new T.Mesh(
        new T.SphereGeometry(0.14),
        new T.MeshBasicMaterial({ color: 0xffffff }),
      );
      gleam.position.set(x - 0.14, y + 0.23, z + r * 0.91);
      group.add(gleam);
    }
    const box = new T.Box3().setFromObject(group);
    group.position.sub(box.getCenter(new T.Vector3()));
    const size = box.getSize(new T.Vector3());
    const light = new T.DirectionalLight(0xfff8ea, 2.1);
    light.position.set(-5, 9, 5);
    scene.add(group, light, new T.HemisphereLight(0xffffff, 0xe7d4da, 1.65));
    const draw = () => renderer.render(scene, camera);
    const resize = () => {
      const aspect = el.clientWidth / el.clientHeight;
      const half = 0.61 * Math.max(size.x / aspect, size.y, size.z);
      Object.assign(camera, {
        left: -half * aspect,
        right: half * aspect,
        top: half,
        bottom: -half,
      });
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
      draw();
    };
    camera.position.set(
      0,
      [1, 7].includes(id) ? 100 : id === 3 ? 55 : 6,
      [1, 7].includes(id) ? 20 : 100,
    );
    controls.update();
    controls.saveState();
    controls.addEventListener("change", draw);
    let last = -2;
    api.current = {
      reset: () => controls.reset(),
      update: (n, p) => {
        if (
          p &&
          (last < 0 || Math.abs(last - n) > 1 || [5, 6, 23, 24].includes(n))
        ) {
          controls.reset();
          if (n < 24 && ![2, 5, 6].includes(id)) {
            const offset = new T.Vector3(...data.points[n].slice(0, 3)).add(
              group.position,
            );
            camera.position.add(offset);
            controls.target.copy(offset);
            camera.zoom = Math.max(1, camera.top / (n < 6 ? 2.8 : 5.5));
            camera.updateProjectionMatrix();
            controls.update();
          }
        } else if (!p && last >= 0) controls.reset();
        last = p ? n : -1;
        mesh.count = p ? n + 1 : data.points.length;
        data.points.forEach((v, i) =>
          mesh.setColorAt(i, new T.Color(i === n ? "#ff3e14" : v.at(-1))),
        );
        mesh.instanceColor.needsUpdate = true;
        group.children
          .slice(1)
          .forEach((o) => (o.visible = !p || n === data.points.length - 1));
        draw();
      },
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();
    return () => {
      observer.disconnect();
      controls.dispose();
      group.children.forEach((o) => {
        o.geometry.dispose();
        o.material.dispose();
        o.dispose?.();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [data, id]);
  useEffect(
    () => api.current?.update(current, partial),
    [current, partial, data],
  );
  return (
    <div className="viewer">
      <div ref={host} className="canvas" />
      {error ? (
        <p>A 3D nézethez WebGL szükséges.</p>
      ) : (
        <>
          <small>
            <Rotate3D /> Forgasd és nagyítsd
          </small>
          <button aria-label="Alapnézet" onClick={() => api.current.reset()}>
            <RotateCcw />
          </button>
        </>
      )}
    </div>
  );
}
