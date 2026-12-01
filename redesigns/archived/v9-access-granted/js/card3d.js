import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function roundedRectPath(path, x, y, w, h, r) {
  path.moveTo(x + r, y);
  path.lineTo(x + w - r, y);
  path.quadraticCurveTo(x + w, y, x + w, y + r);
  path.lineTo(x + w, y + h - r);
  path.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  path.lineTo(x + r, y + h);
  path.quadraticCurveTo(x, y + h, x, y + h - r);
  path.lineTo(x, y + r);
  path.quadraticCurveTo(x, y, x + r, y);
  return path;
}

function planarUVs(geometry, x0, y0, w, h) {
  const pos = geometry.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) - x0) / w;
    uv[i * 2 + 1] = (pos.getY(i) - y0) / h;
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

export function makeTexture(canvas, renderer) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}

export function holoMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vV = normalize(-mv.xyz);
        vN = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        float f = dot(normalize(vN), normalize(vV));
        float t = f * 3.2 + vUv.y * 2.4 + vUv.x * 1.3 + vN.x * 1.8 + vN.y * 1.2 + uTime * 0.03;
        vec3 rainbow = 0.5 + 0.5 * cos(6.28318 * (t + vec3(0.0, 0.33, 0.67)));
        vec2 c = vUv - 0.5;
        float rings = 0.5 + 0.5 * sin(length(c * vec2(1.0, 2.2)) * 150.0 + sin(atan(c.y, c.x) * 9.0) * 2.5);
        float lines = 0.5 + 0.5 * sin((vUv.x * 0.6 + vUv.y) * 260.0);
        vec3 base = vec3(0.86, 0.88, 0.90);
        vec3 col = mix(base, rainbow, 0.42) * (0.78 + 0.22 * rings) * (0.92 + 0.08 * lines);
        col += pow(max(f, 0.0), 14.0) * 0.18;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function setupStage(renderer, scene) {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xffffff, 0xc9d1c8, 0.9));
}

export function buildCard({ w, h, depth, radius, slot, origin, front, back, overlays = [], renderer, holo, chipTex }) {
  const x0 = -origin.x;
  const y0 = -origin.y;
  const outline = roundedRectPath(new THREE.Shape(), x0, y0, w, h, radius);
  const hole = roundedRectPath(new THREE.Path(), slot.x - origin.x, slot.y - origin.y, slot.w, slot.h, Math.min(slot.w, slot.h) / 2);
  outline.holes.push(hole);

  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outline, { depth, bevelEnabled: false, curveSegments: 10 }),
    new THREE.MeshPhysicalMaterial({ color: 0xeef0ea, roughness: 0.45, clearcoat: 0.6 }),
  );
  body.position.z = -depth / 2;
  body.castShadow = true;
  group.add(body);

  const faceGeo = new THREE.ShapeGeometry(outline, 10);
  planarUVs(faceGeo, x0, y0, w, h);
  const pvc = (map) =>
    new THREE.MeshPhysicalMaterial({
      map,
      roughness: 0.5,
      clearcoat: 0.55,
      clearcoatRoughness: 0.22,
      envMapIntensity: 0.32,
    });
  const frontMesh = new THREE.Mesh(faceGeo, pvc(makeTexture(front, renderer)));
  frontMesh.position.z = depth / 2 + 0.002;
  group.add(frontMesh);

  const backGeo = backFace(faceGeo, x0, w);
  const backMesh = new THREE.Mesh(backGeo, pvc(makeTexture(back, renderer)));
  backMesh.position.z = -depth / 2 - 0.002;
  group.add(backMesh);

  for (const o of overlays) {
    const cx = x0 + o.x + o.w / 2;
    const cy = y0 + h - (o.y + o.h / 2);
    if (o.type === 'holo') {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(o.w, o.h), holo);
      m.position.set(cx, cy, depth / 2 + 0.006);
      group.add(m);
    }
    if (o.type === 'chip') {
      const mat = new THREE.MeshStandardMaterial({
        map: chipTex,
        bumpMap: chipTex,
        bumpScale: 2,
        metalness: 1,
        roughness: 0.28,
        envMapIntensity: 1.2,
      });
      const m = new THREE.Mesh(new THREE.BoxGeometry(o.w, o.h, 0.025), mat);
      m.position.set(cx, cy, depth / 2 + 0.006);
      group.add(m);
    }
  }

  group.userData.faces = [frontMesh, backMesh, body];
  return group;
}

function backFace(faceGeo, x0, w) {
  const geo = faceGeo.clone();
  const idx = geo.index.array;
  for (let i = 0; i < idx.length; i += 3) {
    const t = idx[i + 1];
    idx[i + 1] = idx[i + 2];
    idx[i + 2] = t;
  }
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const normal = geo.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    uv.setX(i, (x0 + w - pos.getX(i)) / w);
    normal.setXYZ(i, 0, 0, -1);
  }
  return geo;
}
