// The laptop's aluminum body, hinge and desk shadow in WebGL, drawn under the HTML display and keyboard.
// Two canvases (lid, base) so each can take its own depth-of-field blur. Each frame copies the CSS camera:
// the #rig transform becomes the scene matrix and the projection matches #camera's perspective, so the
// body lines up with the HTML to the pixel. Units are CSS px; y points up (CSS y flipped).
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const W = 1920, H = 1080, PERSPECTIVE = 2000, ORIGIN_Y = 486;
const BASE_THICK = 70, FEET = 5, LID_THICK = 18, LID_ANGLE = 16;
const style = getComputedStyle(document.documentElement);
const cssVar = (name, fallback) => style.getPropertyValue(name).trim() || fallback;

/** A rounded rectangle centered on x, spanning y0..y1, with separate bottom and top corner radii. */
function roundedRect(x0, x1, y0, y1, rBottom, rTop) {
  const s = new THREE.Shape();
  s.moveTo(x0 + rBottom, y0);
  s.lineTo(x1 - rBottom, y0); s.quadraticCurveTo(x1, y0, x1, y0 + rBottom);
  s.lineTo(x1, y1 - rTop); s.quadraticCurveTo(x1, y1, x1 - rTop, y1);
  s.lineTo(x0 + rTop, y1); s.quadraticCurveTo(x0, y1, x0, y1 - rTop);
  s.lineTo(x0, y0 + rBottom); s.quadraticCurveTo(x0, y0, x0 + rBottom, y0);
  return s;
}

/** A slab extruded from a shape with rounded edges; its outline matches the shape and it spans z 0..-thick. */
function slab(shape, thick, bevel) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: thick - 2 * bevel, bevelEnabled: true, bevelThickness: bevel,
    bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 6, curveSegments: 24 });
  g.translate(0, 0, -thick + bevel);
  return g;
}

/** A blurred rounded-rectangle texture for the contact shadow: dark under the base, fading just past its edges. */
function contactTexture() {
  const c = document.createElement("canvas"); c.width = 860; c.height = 640;
  const x = c.getContext("2d");
  x.fillStyle = "#000"; x.fillRect(0, 0, c.width, c.height);
  x.filter = "blur(18px)";
  x.fillStyle = "#fff";
  x.beginPath(); x.roundRect(55, 55, 750, 530, 30); x.fill();
  return new THREE.CanvasTexture(c);
}

/** A renderer on a new canvas inserted before #camera, with a studio environment for reflections. */
function makeRenderer(id) {
  const canvas = document.createElement("canvas");
  canvas.id = id;
  canvas.style.cssText = "position:absolute;left:0;top:0;width:1920px;height:1080px";
  document.getElementById("camera").before(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = Number(cssVar("--body-exposure", "1"));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = Number(cssVar("--body-env", "0.9"));
  const rig = new THREE.Group();
  rig.matrixAutoUpdate = false;
  scene.add(rig);
  return { canvas, renderer, scene, rig };
}

const aluminum = new THREE.MeshPhysicalMaterial({
  color: new THREE.Color(cssVar("--body-color", "#cfd2d6")), metalness: 1, roughness: Number(cssVar("--body-rough", "0.36")),
  clearcoat: 0.15, clearcoatRoughness: 0.5,
});
const dark = new THREE.MeshStandardMaterial({ color: 0x141517, metalness: 0.2, roughness: 0.75 });
const casterOnly = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });

/** The lid shell: aluminum behind the display, 4 px of rim around the glass, tilted back about the hinge. */
function lidMesh(material) {
  const m = new THREE.Mesh(slab(roundedRect(-754, 754, -2, 964, 10, 34), LID_THICK, 5), material);
  m.rotation.x = -LID_ANGLE * Math.PI / 180;
  m.castShadow = true;
  return m;
}

/** The base: top surface at y = 0 running from the hinge (z = 0) toward the viewer, feet below. */
function baseMesh() {
  const g = slab(roundedRect(-750, 750, -1040, 0, 36, 14), BASE_THICK, 7);
  // The slab spans z 0..-thick; turned, it spans y -thick..0 with z 0..1040, top surface at y = 0.
  g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, aluminum);
  m.castShadow = true;
  return m;
}

// Lid canvas: the shell only.
const lidLayer = makeRenderer("glLid");
lidLayer.rig.add(lidMesh(aluminum));

// Base canvas: base, hinge, floor shadow, and an invisible lid so the lid's shadow falls on the desk.
const baseLayer = makeRenderer("glBase");
baseLayer.rig.add(baseMesh());
const hinge = new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 1440, 32), dark);
hinge.rotation.z = Math.PI / 2;
hinge.position.set(0, -14, -8);
baseLayer.rig.add(hinge);
baseLayer.rig.add(lidMesh(casterOnly));

const floorY = -BASE_THICK - FEET;
const lights = [];
const floor = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), new THREE.ShadowMaterial({ opacity: Number(cssVar("--shadow", "0.28")) }));
floor.rotation.x = -Math.PI / 2;
floor.position.y = floorY;
floor.receiveShadow = true;
baseLayer.rig.add(floor);
const contact = new THREE.Mesh(new THREE.PlaneGeometry(1720, 1280),
  new THREE.MeshBasicMaterial({ alphaMap: contactTexture(), transparent: true, opacity: 0.6, depthWrite: false, color: 0x000000 }));
contact.rotation.x = -Math.PI / 2;
contact.position.set(0, floorY + 0.5, 520);
baseLayer.rig.add(contact);

// Lights: a soft key from front left and above casting the desk shadow, a cool rim from behind right.
for (const layer of [lidLayer, baseLayer]) {
  const key = new THREE.DirectionalLight(0xfff4e8, 1.6);
  key.position.set(-900, 3400, 1500);
  key.target.position.set(0, 0, 400);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 18;
  key.shadow.blurSamples = 20;
  key.shadow.bias = -0.0004;
  Object.assign(key.shadow.camera, { left: -1600, right: 1600, top: 1600, bottom: -1600, near: 100, far: 7000 });
  layer.rig.add(key, key.target);
  lights.push([layer, key]);
  const rim = new THREE.DirectionalLight(0xdfe8ff, 0.7);
  rim.position.set(1600, 900, -1800);
  layer.rig.add(rim);
}

// The CSS camera: eye PERSPECTIVE px in front of the z = 0 plane, looking straight in, principal point at (960, 486).
const camera = new THREE.PerspectiveCamera();
camera.position.set(W / 2, -ORIGIN_Y, PERSPECTIVE);
camera.updateMatrixWorld();
const near = 10, far = 30000, k = near / PERSPECTIVE;
camera.projectionMatrix.makePerspective(-W / 2 * k, W / 2 * k, ORIGIN_Y * k, -(H - ORIGIN_Y) * k, near, far);
camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

const flip = new THREE.Matrix4().makeScale(1, -1, 1);
const rigMatrix = new THREE.Matrix4();

const ENV = Number(cssVar("--body-env", "0.9"));

/** Draws the body for the current #rig transform, blurring each canvas like the CSS lid and deck.
    `light` (0..1, default 1) scales the reflections and the key light, so steep top-down shots that face the
    studio's bright ceiling keep the dark finish. */
function renderBody(light = 1) {
  for (const [layer, key] of lights) { layer.scene.environmentIntensity = ENV * light; key.intensity = 1.6 * light; }
  const css = new DOMMatrix(getComputedStyle(document.getElementById("rig")).transform);
  rigMatrix.fromArray(css.toFloat32Array());
  // CSS space is y-down; the scenes are y-up: world = F * rig * F.
  rigMatrix.premultiply(flip).multiply(flip);
  for (const layer of [lidLayer, baseLayer]) {
    layer.rig.matrix.copy(rigMatrix);
    layer.rig.matrixWorldNeedsUpdate = true;
    layer.renderer.render(layer.scene, camera);
  }
  lidLayer.canvas.style.filter = document.getElementById("lid").style.filter;
  baseLayer.canvas.style.filter = document.getElementById("deck").style.filter;
}

window.renderBody = renderBody;
renderBody();
