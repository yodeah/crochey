import * as T from "three";

// The layout supplies local frames for the assembled pieces. Loop legs go
// through the actual parent loops, and consecutive loops share a strand.
export function yarn(data) {
  const frames = data.points.map(([x, y, z, a, b, w, h, roll], i) => {
    const matrix = new T.Matrix4().compose(
      new T.Vector3(x, y, z),
      new T.Quaternion().setFromEuler(new T.Euler(b, a, roll, "YXZ")),
      new T.Vector3(w, h, 1),
    );
    if (data.points[i].spin)
      matrix
        .premultiply(new T.Matrix4().makeRotationZ(data.points[i].spin))
        .setPosition(x, y, z);
    if (data.points[i].tilt) {
      const rot = new T.Matrix4().makeRotationX(data.points[i].tilt);
      matrix.premultiply(rot).setPosition(x, y, z);
    }
    return (u, v, d) => new T.Vector3(u, v, d).applyMatrix4(matrix);
  });
  // Each stitch is a yarn tube plus a small patch just inside the fabric. The
  // patches overlap their neighbours, so gaps between loops show the darker
  // filling instead of the background.
  const sides = 7,
    segments = 32,
    tubeVertices = (segments + 1) * (sides + 1),
    tubeIndices = segments * sides * 6,
    vertices = tubeVertices + 4,
    stride = tubeIndices + 6;
  const count = frames.length * vertices * 3;
  const positions = new Float32Array(count),
    normals = new Float32Array(count),
    colors = new Float32Array(count);
  const uv = new Float32Array(frames.length * vertices * 2);
  const indices = new Uint32Array(stride * frames.length);
  const paint = (i, tint) => {
    const c = new T.Color(tint);
    for (let k = i * vertices; k < (i + 1) * vertices; k++) {
      if (k === i * vertices + tubeVertices) c.multiplyScalar(0.62);
      c.toArray(colors, 3 * k);
    }
  };
  const unfilled = new Set(["chain", "slip", "seam"]);
  let end;
  data.stitches.forEach(({ type, parents, from }, i) => {
    const at = frames[i],
      parent = frames[parents[0]];
    const anchor = parent
      ? parent(0, 0.39, type === "back" ? -0.22 : 0)
      : at(0, -0.47, 0);
    const start = from === null ? at(-0.46, 0.36, -0.1) : end;
    end = at(0.49, 0.39, -0.08);
    const top = [
      at(0.39, 0.3, 0.14),
      end,
      at(0, 0.44, -0.21),
      at(-0.46, 0.37, -0.08),
      at(0, 0.26, 0.09),
      end,
    ];
    const loop = (p) => [
      p.clone().lerp(at(-0.35, 0.2, 0.24), 0.32),
      p,
      p.clone().lerp(at(0.36, 0.25, -0.28), 0.32),
    ];
    let path = [
      start,
      at(-0.29, 0.17, 0.22),
      ...loop(anchor),
      at(0.24, 0.09, 0.18),
      ...top,
    ];
    if (type === "bobble") {
      path = [start];
      for (let k = -2; k <= 2; k++)
        path.push(
          at(k * 0.16, 0.23, 0.26),
          anchor,
          at(k * 0.19, 0, 0.92),
          at(k * 0.15, 0.46, 0.54),
        );
      path.push(...top);
    }
    if (type === "chain")
      path = [
        start,
        at(-0.45, 0, 0),
        at(0, -0.39, 0.12),
        at(0.47, 0, 0),
        at(0, 0.41, -0.1),
        at(-0.41, 0, 0),
        end,
      ];
    if (type === "slip")
      path = [start, anchor, at(0, 0.12, 0.17), at(-0.32, 0.19, 0), end];
    if (type === "dec")
      path = [
        start,
        ...loop(anchor),
        at(0, 0.18, 0.24),
        ...loop(frames[parents[1]](0, 0.39, 0)),
        ...top,
      ];
    if (type === "dc")
      path = [
        start,
        at(-0.23, 0.14, 0.23),
        ...loop(anchor),
        at(0.23, -0.14, 0.18),
        at(-0.21, 0, 0.2),
        at(-0.24, 0.12, -0.2),
        at(0.23, 0.18, -0.12),
        ...top,
      ];
    if (type === "seam")
      path = [at(-0.12, 0, 0), at(0, 0.1, 0), at(0.12, 0, 0)];
    const tube = new T.TubeGeometry(
      new T.CatmullRomCurve3(path),
      segments,
      type === "slip" ? 0.18 : data.flat ? 0.29 : 0.255,
      sides,
    );
    uv.set(tube.attributes.uv.array, i * vertices * 2);
    positions.set(tube.attributes.position.array, i * vertices * 3);
    normals.set(tube.attributes.normal.array, i * vertices * 3);
    for (let j = 0; j < tubeIndices; j++)
      indices[i * stride + j] = i * vertices + tube.index.array[j];
    // Chains, slip stitches and seams are not fabric: collapse their patch.
    const patch = unfilled.has(type)
      ? Array(4).fill(at(0, 0, -0.12))
      : [
          at(-0.62, -0.62, -0.12),
          at(0.62, -0.62, -0.12),
          at(0.62, 0.5, -0.12),
          at(-0.62, 0.5, -0.12),
        ];
    const normal = new T.Vector3()
      .subVectors(patch[1], patch[0])
      .cross(new T.Vector3().subVectors(patch[3], patch[0]))
      .normalize();
    const base = i * vertices + tubeVertices;
    patch.forEach((v, k) => {
      v.toArray(positions, 3 * (base + k));
      normal.toArray(normals, 3 * (base + k));
    });
    [0, 1, 2, 0, 2, 3].forEach(
      (k, j) => (indices[i * stride + tubeIndices + j] = base + k),
    );
    paint(i, data.points[i][8]);
    tube.dispose();
  });
  const geometry = new T.BufferGeometry();
  for (const [name, array] of Object.entries({
    position: positions,
    normal: normals,
    color: colors,
  }))
    geometry.setAttribute(name, new T.BufferAttribute(array, 3));
  geometry.setAttribute("uv", new T.BufferAttribute(uv, 2));
  geometry.setIndex(new T.BufferAttribute(indices, 1));
  // Twisted plies follow each tube in yarn coordinates.
  const pixels = new Uint8Array(256 * 64);
  for (let y = 0; y < 64; y++)
    for (let x = 0; x < 256; x++) {
      const t = 2 * Math.PI * (x / 16 + (3 * y) / 64);
      pixels[y * 256 + x] = Math.round(
        115 + 73 * Math.sin(t) + 24 * Math.cos(5 * t) + 13 * Math.sin(13 * t),
      );
    }
  const bumpMap = new T.DataTexture(pixels, 256, 64, T.RedFormat);
  bumpMap.wrapS = bumpMap.wrapT = T.RepeatWrapping;
  bumpMap.generateMipmaps = true;
  bumpMap.minFilter = T.LinearMipmapLinearFilter;
  bumpMap.magFilter = T.LinearFilter;
  bumpMap.needsUpdate = true;
  const mesh = new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.86,
      bumpMap,
      bumpScale: 0.035,
      side: T.DoubleSide,
    }),
  );
  let active = -1;
  function show(i, first = 0) {
    if (active >= 0) paint(active, data.points[active][8]);
    if (i >= 0) paint(i, "#ff401e");
    active = i;
    geometry.setDrawRange(
      first * stride,
      ((i < 0 ? frames.length : i + 1) - first) * stride,
    );
    geometry.attributes.color.needsUpdate = true;
  }
  return { mesh, show };
}
