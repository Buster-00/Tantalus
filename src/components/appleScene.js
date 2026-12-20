import * as THREE from "three";
import { ParametricGeometry } from "three/addons/geometries/ParametricGeometry.js";

// Round shoulders, a tapered base and five subtle lobes around the stem.
function surface(u, v, out) {
  const a = u * Math.PI * 2;
  const h = Math.cos(v * Math.PI);
  const s = Math.sin(v * Math.PI);
  const lobe = Math.cos(5 * a + h * 0.35);
  // Blend into a rounder profile above the equator only.
  const upper = THREE.MathUtils.smoothstep(h, 0, 1);
  const detail = 1 - 0.72 * upper;
  const radius =
    s *
    (1 +
      0.115 * h +
      0.08 * h * h -
      0.105 * upper +
      0.013 * detail * lobe * s +
      0.018 * detail * Math.sin(2 * a) * s);
  const dip = h > 0 ? 0.31 : 0.115;
  const y =
    h * (1.035 - dip * Math.exp(-12 * s * s)) +
    0.075 * detail * lobe * s * s * h ** 4 +
    0.025 * detail * s * Math.cos(a);
  out.set(radius * Math.cos(a), y, radius * Math.sin(a));
}

// Opposite arcs share the same fractured boundary on each latitude.
function fracture(yaw, material) {
  const axis = new THREE.Vector3(0, 1, 0);
  // Both lips use the same multiscale fracture field, from back (0) to front (1).
  function fault(v, z) {
    const t =
      v + 0.046 * Math.sin(7 * z + 4 * v) + 0.012 * Math.sin(15 * z - 8 * v);
    return (
      0.093 * Math.sin(15 * t + 1.2) +
      0.041 * Math.sin(39 * t + z) +
      0.018 * Math.sin(83 * t - 4 * z) +
      0.009 * Math.sin(173 * t + 9 * z) +
      0.004 * Math.sin(365 * t - 31 * z)
    );
  }
  function point(u, v, out, side) {
    const front = Math.PI - fault(v, 1);
    const back = fault(v, 0);
    const angle =
      side > 0
        ? THREE.MathUtils.lerp(back, front, u)
        : THREE.MathUtils.lerp(front, 2 * Math.PI + back, u);
    surface((angle - Math.PI / 2 + yaw) / (2 * Math.PI), v, out);
    out.applyAxisAngle(axis, yaw);
  }
  // Pale flesh scatters light. Keep relief subtle, even under grazing light.
  const inside = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec3 p, n, face;
      void main(){
        p = position;
        n = normalMatrix * normal;
        face = normalMatrix * vec3(1.,0.,0.);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 p, n, face;
      void main(){
        vec3 axis = normalize(face);
        if(axis.z < 0.) axis = -axis;
        vec3 N = normalize(n);
        if(dot(N,axis)<0.) N = -N;
        vec3 light = normalize(vec3(.86,.48,.24));
        float relief = dot(N,light)*.034;
        float grain = fract(sin(dot(floor(p.yz*210.),vec2(12.9898,78.233)))*43758.5453);
        float tone = .855 + .095*dot(axis,light) + relief + .032*p.y + .03*(grain-.5);
        gl_FragColor = vec4(tone*vec3(1.,.986,.958),1.);
      }`,
  });
  return [-1, 1].map((side) => {
    const half = new THREE.Group();
    const rows = 192;
    const shell = new ParametricGeometry(
      (u, v, p) => point(u, v, p, side),
      80,
      rows,
    );
    const back = new THREE.Vector3();
    const cut = new ParametricGeometry(
      (u, v, p) => {
        point(0, v, p, side);
        point(1, v, back, side);
        p.lerp(back, u);
        const z = side > 0 ? u : 1 - u;
        // Leave the two outer edges untouched so the cut meets the skin exactly.
        const baseline = THREE.MathUtils.lerp(fault(v, 0), fault(v, 1), z);
        p.x += Math.sin(v * Math.PI) * (fault(v, z) - baseline) * 0.42;
      },
      64,
      rows,
    );
    half.add(new THREE.Mesh(shell, material), new THREE.Mesh(cut, inside));
    return half;
  });
}

function makeApple() {
  const group = new THREE.Group();
  const body = new ParametricGeometry(surface, 160, 96);
  // The poles are shared in space but have separate UV vertices.
  for (let i = 0; i <= 160; i++) {
    body.attributes.normal.setXYZ(i, 0, 1, 0);
    body.attributes.normal.setXYZ(
      body.attributes.normal.count - 1 - i,
      0,
      -1,
      0,
    );
  }
  const material = new THREE.ShaderMaterial({
    vertexShader: `
      varying vec3 n, p;
      void main(){
        n = normalMatrix * normal;
        p = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 n, p;
      void main(){
        vec3 N = normalize(n);
        float light = dot(N,normalize(vec3(.86,.48,.24)));
        float tone = .14 + .845 * smoothstep(-.63,1.04,light);
        float bounce = .24 * max(-N.y,0.) + .12 * pow(1.-abs(N.z),3.);
        tone += bounce * (1.-tone);
        float well = smoothstep(.05,.48,length(p.xz));
        tone *= mix(.46,1.,well);
        gl_FragColor = vec4(vec3(tone),1.);
      }`,
  });
  const skin = new THREE.Mesh(body, material);
  group.add(skin);
  const path = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 0.69, 0),
    new THREE.Vector3(-0.025, 0.965, 0),
    new THREE.Vector3(-0.16, 1.075, 0.04),
  );
  const stem = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 1,
  });
  const stalk = new THREE.Group();
  group.add(stalk);
  stalk.add(
    new THREE.Mesh(new THREE.TubeGeometry(path, 24, 0.036, 16, false), stem),
  );
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 12), stem);
  tip.position.copy(path.getPoint(1));
  stalk.add(tip);
  const root = new THREE.Group();
  const pivot = new THREE.Group();
  root.add(pivot);
  pivot.add(group);
  let halves;
  function split(progress, turn, spread) {
    if (!progress) {
      if (!halves) return;
      pivot.scale.setScalar(1);
      group.add(stalk);
      stalk.rotation.y = 0;
      skin.visible = true;
      for (const half of halves) {
        pivot.remove(half);
        for (const mesh of half.children) mesh.geometry.dispose();
      }
      halves[0].children[1].material.dispose();
      halves = null;
      return;
    }
    if (!halves) {
      halves = fracture(group.rotation.y, material);
      skin.visible = false;
      pivot.add(...halves);
      stalk.rotation.y = group.rotation.y;
      halves[Math.cos(group.rotation.y) > 0 ? 0 : 1].add(stalk);
    }
    halves.forEach((half, i) => {
      const side = i ? 1 : -1;
      // Spin around each piece's own center, not the original fruit's axis.
      half.rotation.set(
        0,
        side * (turn + 0.095 * progress),
        -side * 0.14 * progress,
        "ZXY",
      );
      half.position.set(-side * 0.45, 0, 0).applyQuaternion(half.quaternion);
      half.position.x += side * (0.45 + spread * progress);
      half.position.y -= 0.08 * progress;
    });
    pivot.scale.setScalar(1 - (0.2 + (1.83 - spread) * 0.25) * progress);
  }
  return { root, pivot, group, split };
}

// Two tapered halves with a hairline gap, raised central ridges on both faces.
const starSpacingFactor = Math.SQRT2;
const starRows = Math.round(30 / starSpacingFactor);
function makeStars() {
  const vertices = [];
  for (const sign of [-1, 1]) {
    const edge = [
      [0, 1],
      [0.024, 0.48],
      [0.07, 0.21],
      [0.15, 0.11],
      [0.31, 0.05],
      [0, 0.028],
      [-0.31, 0.05],
      [-0.15, 0.11],
      [-0.07, 0.21],
      [-0.024, 0.48],
    ];
    edge.forEach(([x, y], i) => {
      const [a, b] = edge[(i + 1) % edge.length];
      for (const z of [-0.09, 0.09])
        vertices.push(x, y * sign, 0, a, b * sign, 0, 0, 0.145 * sign, z);
    });
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(vertices, 3),
  );
  geometry.computeVertexNormals();
  const stars = new THREE.InstancedMesh(
    geometry,
    new THREE.MeshLambertMaterial({ color: 0x191919, side: THREE.DoubleSide }),
    starRows * 67,
  );
  return stars;
}

export function mountApple(canvas, badge) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 65);
  camera.position.set(0, Math.sin(0.33) * 9, Math.cos(0.33) * 9);
  camera.lookAt(0, 0, 0);
  const { root, pivot, group: apple, split } = makeApple();
  // Keep the lean fixed while rotation.y spins about the tilted local axis.
  pivot.rotation.z = THREE.MathUtils.degToRad(15);
  const stars = makeStars();
  // Keep the star field in camera space so its horizon is independent of the fruit view.
  camera.add(stars);
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(4, 5, 3);
  scene.add(
    root,
    camera,
    key,
    new THREE.HemisphereLight(0xffffff, 0xaaaaaa, 1.3),
  );
  scene.fog = new THREE.Fog(0xffffff, 6, 20);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const render = () => renderer.render(scene, camera);
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 1.5 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const slope = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const scale = Math.min(0.36, (0.55 * w) / h) * 0.75 * 9 * slope;
    root.scale.setScalar(scale);
    // Lay out evenly spaced rows on a plane below the camera.
    // Perspective controls both the projected row spacing and the star size.
    const matrix = new THREE.Matrix4();
    const spacing = Math.max(0.3, camera.aspect * 0.2) * starSpacingFactor;
    const pitch = -0.07;
    let count = 0;
    for (let row = 0; row < starRows; row++) {
      const distance = 4 + row * 0.58 * starSpacingFactor;
      const depth = distance * Math.cos(pitch);
      const y = -0.82 + distance * Math.sin(pitch);
      const columns = Math.ceil((depth * slope * camera.aspect) / spacing);
      for (let column = -columns; column <= columns; column++) {
        matrix
          .makeScale(0.042, 0.046, 0.042)
          .setPosition(column * spacing, y, -depth);
        stars.setMatrixAt(count++, matrix);
      }
    }
    stars.count = count;
    stars.instanceMatrix.needsUpdate = true;
    stars.computeBoundingSphere();
    render();
  }
  let visible = false,
    previous = 0,
    pointer = null,
    lastX = 0;
  const spinSpeed = (2 * Math.PI * 1.5) / 20;
  let progress = 0,
    open = false;
  let turn = 0;
  let badgeAngle = 0;
  function pose() {
    const eased = THREE.MathUtils.smootherstep(progress, 0, 1);
    pivot.rotation.z = THREE.MathUtils.degToRad(15 - 10 * eased);
    split(eased, turn, THREE.MathUtils.clamp(camera.aspect * 2.7, 1.59, 1.83));

    badge.style.transform = `translate(-50%, -50%) rotate(${badgeAngle}rad) scale(var(--reveal, 0))`;
    badge.style.width =
      "calc(var(--diameter) * " +
      THREE.MathUtils.clamp(camera.aspect, 0.6, 0.76) +
      ")";
    badge.style.setProperty(
      "--reveal",
      THREE.MathUtils.smoothstep(eased, 0.14, 0.97),
    );
  }
  function toggle() {
    open = !open;
    canvas.setAttribute("aria-pressed", String(open));
    canvas.setAttribute(
      "aria-label",
      open ? "合拢苹果" : "打开苹果，显示 49 标志",
    );
    if (reduced.matches) {
      turn = badgeAngle = 0;
      progress = Number(open);
      pose();
      render();
    }
  }
  function tick(now) {
    const delta = previous ? Math.min(0.25, (now - previous) / 1000) : 0;
    previous = now;
    const animating = open || progress > 0;
    if (open) {
      progress = Math.min(1, progress + delta / 0.72);
      turn += delta * spinSpeed * progress;
      badgeAngle += delta * 0.36 * progress;
    } else if (progress > 0) {
      // Rejoin only after the complementary cut faces have turned back together.
      const remaining = Math.atan2(Math.sin(turn), Math.cos(turn));
      turn =
        Math.sign(remaining) * Math.max(0, Math.abs(remaining) - delta * 5.8);
      if (Math.abs(turn) < 0.3) progress = Math.max(0, progress - delta / 0.72);
      if (!progress) badgeAngle = 0;
    } else if (pointer === null) {
      apple.rotation.y += delta * spinSpeed;
    } else return;
    if (animating) pose();
    render();
  }
  function playback() {
    previous = 0;
    if (reduced.matches) {
      turn = badgeAngle = 0;
      progress = Number(open);
      pose();
      render();
    }
    renderer.setAnimationLoop(
      visible && !reduced.matches && !document.hidden ? tick : null,
    );
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    playback();
  });
  const sizes = new ResizeObserver(resize);
  const events = new AbortController();
  const options = { signal: events.signal };
  document.addEventListener("visibilitychange", playback, options);
  reduced.addEventListener("change", playback, options);
  let startX, startY, dragged;
  function hit(e) {
    const { left, top, width, height } = canvas.getBoundingClientRect();
    const radius = Math.min(0.135 * height, 0.20625 * width);
    const x = (e.clientX - left - width / 2) / radius;
    const y = (e.clientY - top - height / 2) / radius;
    if (!progress) return Math.hypot(x, y) < 1.04;
    return (
      Math.hypot(x, y) < 0.82 ||
      Math.hypot(Math.abs(x) - 1.8, y + 0.09 * x) < 1.02
    );
  }
  canvas.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (!e.repeat) toggle();
      }
    },
    options,
  );
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (!e.isPrimary || e.button !== 0 || !hit(e)) return;
      canvas.setPointerCapture(e.pointerId);
      pointer = e.pointerId;
      startX = lastX = e.clientX;
      startY = e.clientY;
      dragged = false;
    },
    options,
  );
  canvas.addEventListener(
    "pointermove",
    (e) => {
      canvas.style.cursor = hit(e) ? "pointer" : "";
      if (pointer !== e.pointerId) return;
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 6)
        dragged = true;
      if (dragged && !open && !progress) {
        apple.rotation.y += (e.clientX - lastX) * 0.014;
        render();
      }
      lastX = e.clientX;
    },
    options,
  );
  canvas.addEventListener(
    "pointerup",
    (e) => {
      if (pointer !== e.pointerId) return;
      pointer = null;
      if (
        !dragged &&
        hit(e) &&
        Math.hypot(e.clientX - startX, e.clientY - startY) <= 6
      )
        toggle();
    },
    options,
  );
  canvas.addEventListener(
    "lostpointercapture",
    (e) => {
      if (pointer === e.pointerId) pointer = null;
    },
    options,
  );
  resize();
  sizes.observe(canvas);
  observer.observe(canvas);
  return () => {
    renderer.setAnimationLoop(null);
    events.abort();
    sizes.disconnect();
    observer.disconnect();
    const materials = new Set();
    scene.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.geometry.dispose();
      materials.add(obj.material);
    });
    materials.forEach((m) => m.dispose());
    stars.dispose();
    renderer.dispose();
  };
}
