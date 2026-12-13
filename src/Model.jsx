import { yarn } from "./yarn.js";
import React, { useEffect, useRef, useState } from "react";
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Rotate3D, RotateCcw } from "lucide-react";
export default function Model({ data, id, current, partial, capture }) {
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
    renderer.setPixelRatio(capture ? 1 : Math.min(2, devicePixelRatio));
    const scene = new T.Scene(),
      camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 600);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.minZoom = 0.42;
    controls.maxZoom = 32;
    controls.zoomToCursor = true;
    const { mesh, show } = yarn(data);
    const group = new T.Group();
    group.add(mesh);
    for (const [x, y, z, r, color, after] of data.extras) {
      const dot = new T.Mesh(
        new T.SphereGeometry(r),
        new T.MeshStandardMaterial({ color, roughness: 0.24 }),
      );
      dot.position.set(x, y, z);
      dot.userData.after = after;
      group.add(dot);
    }
    for (const [x, y, z, r, , after] of data.extras.slice(0, 2)) {
      const gleam = new T.Mesh(
        new T.SphereGeometry(0.14),
        new T.MeshBasicMaterial({ color: 0xffffff }),
      );
      gleam.position.set(x - 0.14, y + 0.23, z + r * 0.91);
      gleam.userData.after = after;
      group.add(gleam);
    }
    const threads = data.smile
      ? [
          {
            path: [
              [-1.52, 1.08, 6.32],
              [-0.97, 0.45, 6.63],
              [0, 0.22, 6.75],
              [0.97, 0.45, 6.63],
              [1.52, 1.08, 6.32],
            ],
            r: 0.175,
            color: "#241713",
          },
        ]
      : (data.embroidery ?? []);
    for (const thread of threads) {
      const line = new T.Mesh(
        new T.TubeGeometry(
          new T.CatmullRomCurve3(thread.path.map((p) => new T.Vector3(...p))),
          32,
          thread.r,
          9,
        ),
        new T.MeshStandardMaterial({ color: thread.color }),
      );
      line.userData.after = thread.after;
      group.add(line);
    }
    const box = new T.Box3().setFromObject(group);
    group.position.sub(box.getCenter(new T.Vector3()));
    const size = box.getSize(new T.Vector3());
    const span = Math.max(size.x, size.y, size.z);
    const light = new T.DirectionalLight(0xffefd9, 2.38);
    light.position.set(-0.86, 1.55, 1.04).multiplyScalar(span);
    const rim = new T.DirectionalLight(0xffead5, 1.86);
    rim.position.set(1, 1, -1.3);
    const fill = new T.DirectionalLight(0xe4f0ff, 0.64);
    fill.position.set(1, 0.4, 1);
    scene.add(
      group,
      light,
      rim,
      fill,
      new T.HemisphereLight(0xfff9f4, 0xecc5b4, 1.03),
    );
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    light.castShadow = true;
    light.shadow.mapSize.setScalar(el.closest(".photo") ? 512 : 1024);
    light.shadow.radius = 3;
    light.shadow.normalBias = 0.036;
    light.shadow.bias = -0.00015;
    const extent = 0.8 * span;
    Object.assign(light.shadow.camera, {
      left: -extent,
      right: extent,
      bottom: -extent,
      top: extent,
      near: 0.1,
      far: 4 * span,
    });
    light.shadow.camera.updateProjectionMatrix();
    group.children.forEach((o) => {
      o.receiveShadow = true;
      o.castShadow = true;
    });
    renderer.shadowMap.needsUpdate = true;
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
      id === 12 ? 74 : id === 11 ? 18 : id === 6 ? 55 : 0,
      [1, 7].includes(id)
        ? 100
        : id === 3
          ? 55
          : id === 4
            ? 2
            : id === 6
              ? 42
              : 6,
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
          if (
            n < 24 &&
            ![2, 5, 6].includes(id) &&
            data.rows[0].piece === undefined
          ) {
            const offset = new T.Vector3(...data.points[n].slice(0, 3)).add(
              group.position,
            );
            camera.position.add(offset);
            controls.target.copy(offset);
            camera.zoom = Math.max(
              1,
              Math.min(camera.top, camera.right) / (n < 6 ? 3.2 : 5.5),
            );
            camera.updateProjectionMatrix();
            controls.update();
          }
        } else if (!p && last >= 0) controls.reset();
        const lastBefore = last;
        last = p ? n : -1;
        const row = data.rows.findLast((r) => r.start <= n);
        const prev = data.rows.findLast((r) => r.start <= lastBefore);
        if (p && row?.footAngle !== undefined) {
          if (prev !== row || Math.abs(n - lastBefore) > 1) {
            const a = row.footAngle;
            const target = new T.Vector3(
              ...data.points[row.start + 2].slice(0, 3),
            ).add(group.position);
            controls.target.copy(target);
            camera.position
              .copy(target)
              .add(
                new T.Vector3(
                  65 * Math.sin(a + 0.87),
                  -54,
                  65 * Math.cos(a + 0.87),
                ),
              );
            camera.zoom = Math.min(camera.right, camera.top) / 2.75;
            camera.updateProjectionMatrix();
            controls.update();
          }
        } else if (p && row?.piece !== undefined) {
          if (
            prev?.piece !== row.piece ||
            Math.abs(n - lastBefore) > 1 ||
            [5, 6, 23, 24].includes(n - row.piece)
          ) {
            const start = row.piece;
            const stop =
              data.rows.find((r) => r.start > start && r.piece !== start)
                ?.start ?? data.points.length;
            const bounds = new T.Box3().setFromPoints(
              data.points
                .slice(
                  start,
                  Math.min(
                    stop,
                    start +
                      (n - start < 6 ? 6 : n - start < 24 ? 24 : Infinity),
                  ),
                )
                .map((pt) => new T.Vector3(...pt.slice(0, 3))),
            );
            const center = bounds
              .getCenter(new T.Vector3())
              .add(group.position);
            controls.target.copy(center);
            camera.position
              .copy(center)
              .add(new T.Vector3(0, n - start < 24 ? -90 : 7, 100));
            camera.zoom =
              Math.min(camera.right, camera.top) /
              (bounds.getSize(new T.Vector3()).length() * 0.43 + 1.48);
            camera.updateProjectionMatrix();
            controls.update();
          }
        } else if (
          p &&
          (prev?.footAngle !== undefined || prev?.piece !== undefined)
        )
          controls.reset();
        renderer.shadowMap.needsUpdate = true;
        show(p ? n : -1, p ? (row?.piece ?? 0) : 0);
        group.children
          .slice(1)
          .forEach(
            (o) =>
              (o.visible =
                !p ||
                (row?.piece === undefined &&
                  n >= (o.userData.after ?? data.points.length - 1))),
          );
        draw();
      },
    };
    if (capture) {
      renderer.setSize(520, 520, false);
      const half = 0.61 * Math.max(size.x, size.y, size.z);
      Object.assign(camera, {
        left: -half,
        right: half,
        top: half,
        bottom: -half,
      });
      camera.updateProjectionMatrix();
      draw();
      capture(renderer.domElement.toDataURL("image/webp", 0.92));
    }
    const observer = new ResizeObserver(resize);
    if (!capture) {
      observer.observe(el);
      resize();
    }
    return () => {
      observer.disconnect();
      controls.dispose();
      group.children.forEach((o) => {
        o.geometry.dispose();
        o.material.bumpMap?.dispose();
        o.material.dispose();
        o.dispose?.();
      });
      api.current = null;
      light.shadow.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [data, id, capture]);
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
