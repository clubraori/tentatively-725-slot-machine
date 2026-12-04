let THREE;

const stage = document.querySelector('#cabinet-stage');
const mount = document.querySelector('#cabinet-render');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function roundedRect(width, height, radius) {
  const x = -width / 2;
  const y = -height / 2;
  const path = new THREE.Shape();
  path.moveTo(x + radius, y);
  path.lineTo(x + width - radius, y);
  path.quadraticCurveTo(x + width, y, x + width, y + radius);
  path.lineTo(x + width, y + height - radius);
  path.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  path.lineTo(x + radius, y + height);
  path.quadraticCurveTo(x, y + height, x, y + height - radius);
  path.lineTo(x, y + radius);
  path.quadraticCurveTo(x, y, x + radius, y);
  return path;
}

function installCabinet(context) {
  const renderer = new THREE.WebGLRenderer({canvas: context.canvas, context, alpha: true, antialias: true});
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(max-width: 640px)').matches ? 1.45 : 1.8));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;
  mount.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-5.25, 5.25, 2.85, -2.85, 0.1, 60);
  camera.position.set(0, 0, 16);
  scene.add(new THREE.HemisphereLight(0xffecf8, 0x3c1158, 2.15));
  const key = new THREE.DirectionalLight(0xffefce, 2.7);
  key.position.set(-4, 6, 6);
  scene.add(key);
  const bounce = new THREE.DirectionalLight(0xca8d83, 0.62);
  bounce.position.set(4, -2, 2);
  scene.add(bounce);
  const cabinet = new THREE.Group();
  scene.add(cabinet);

  const finish = (color, metalness = 0.05, roughness = 0.44) => new THREE.MeshStandardMaterial({color, metalness, roughness});
  const shell = finish(0xe3c39f, 0.03, 0.58);
  const rear = finish(0x504351, 0.04, 0.73);
  const back = finish(0x302932, 0.08, 0.67);
  const mauve = finish(0x85677a);
  const inset = finish(0x383436);
  const rubber = finish(0x211d21, 0.03, 0.65);
  const brass = finish(0x785038, 0.24);
  const chrome = finish(0xb5a69d, 0.43, 0.31);
  const red = finish(0xab443c, 0.08, 0.26);

  function slab(parent, x, y, z, width, height, depth, radius, material, bevel = 0.06) {
    const geometry = new THREE.ExtrudeGeometry(roundedRect(width, height, radius), {
      depth, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: bevel, bevelThickness: bevel, curveSegments: 8
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  // A stepped rear housing leaves room for the picture tube behind the faceplate.
  slab(cabinet, -0.14, -0.06, -1.26, 8.21, 3.88, 0.62, 0.34, back, 0.13);
  slab(cabinet, -0.27, -0.09, -0.72, 8.48, 4.07, 0.93, 0.35, rear, 0.15);
  slab(cabinet, -0.54, -2.15, -0.20, 8.22, 0.28, 0.77, 0.12, rubber, 0.045);
  slab(cabinet, -0.52, 0.02, 0.22, 8.23, 4.11, 0.36, 0.35, shell, 0.15);
  slab(cabinet, -0.52, 1.73, 0.75, 7.55, 0.33, 0.02, 0.12, brass, 0.025);
  slab(cabinet, -0.52, 0.10, 0.61, 7.85, 2.86, 0.16, 0.42, inset, 0.09);
  slab(cabinet, -0.52, 0.10, 0.78, 7.59, 2.66, 0.07, 0.36, rubber, 0.045);

  // A convex picture tube behind the accessible HTML reels.
  const glassGeometry = new THREE.PlaneGeometry(7.48, 2.55, 32, 16);
  const surface = glassGeometry.attributes.position;
  for (let i = 0; i < surface.count; i += 1) {
    const x = surface.getX(i) / 3.74;
    const y = surface.getY(i) / 1.275;
    surface.setZ(i, 0.26 * (1 - x * x) * (1 - y * y));
  }
  glassGeometry.computeVertexNormals();
  const glass = new THREE.Mesh(glassGeometry, finish(0x15211b, 0.15, 0.32));
  glass.position.set(-0.52, 0.10, 0.88);
  cabinet.add(glass);
  slab(cabinet, -0.53, -1.68, 0.75, 7.55, 0.37, 0.035, 0.13, mauve, 0.035);

  for (let index = 0; index < 8; index += 1) {
    slab(cabinet, 2.06 + index * 0.14, -1.68, 0.80, 0.065, 0.16, 0.012, 0.028, inset, 0.008);
  }

  // The faceplate is fixed to the cabinet with recessed slotted screws.
  const screwHead = new THREE.CylinderGeometry(0.056, 0.056, 0.036, 12);
  const screwSeat = new THREE.CylinderGeometry(0.076, 0.076, 0.022, 16);
  const screwSlot = new THREE.BoxGeometry(0.069, 0.011, 0.005);
  for (const [x, y, slotAngle] of [[-4.15, 1.72, .53], [3.12, 1.72, -.36], [-4.15, -1.68, -.46], [3.12, -1.68, .27]]) {
    const seat = new THREE.Mesh(screwSeat, inset);
    seat.rotation.x = Math.PI / 2;
    seat.position.set(x, y, 0.81);
    cabinet.add(seat);
    const head = new THREE.Mesh(screwHead, chrome);
    head.rotation.x = Math.PI / 2;
    head.position.set(x, y, 0.823);
    cabinet.add(head);
    const slot = new THREE.Mesh(screwSlot, inset);
    slot.rotation.z = slotAngle;
    slot.position.set(x, y, 0.844);
    cabinet.add(slot);
  }

  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.55, 24), chrome);
  axle.rotation.z = Math.PI / 2;
  axle.position.set(3.89, -1.09, 0.14);
  scene.add(axle);
  const lever = new THREE.Group();
  lever.position.set(4.18, -1.09, 0.14);
  scene.add(lever);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.069, 0.096, 1.91, 20), chrome);
  shaft.position.set(0, 0.95, 0);
  lever.add(shaft);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.30, 28, 18), red);
  knob.position.y = 1.99;
  lever.add(knob);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 14), chrome);
  lever.add(cap);
  lever.rotation.z = -0.15;

  let lost = false;
  let animation = 0;
  let returning = false;
  function draw() {
    if (!lost) renderer.render(scene, camera);
  }
  function resize() {
    if (stage.clientWidth && stage.clientHeight && !lost) {
      renderer.setSize(stage.clientWidth, stage.clientHeight, false);
      draw();
    }
  }
  new ResizeObserver(resize).observe(stage);
  context.canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    lost = true;
    returning = false;
    cancelAnimationFrame(animation);
    stage.classList.remove('rendered');
  });
  context.canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    lever.rotation.set(0, 0, -0.15);
    resize();
    stage.classList.add('rendered');
  });
  let travel = 0;
  function setTravel(amount) {
    travel = amount;
    lever.rotation.z = -0.15 - amount * 0.64;
    lever.rotation.x = amount * 1.18;
    draw();
  }

  function moveLever(from, to, duration, easing, complete) {
    cancelAnimationFrame(animation);
    const start = performance.now();
    function frame(now) {
      const phase = Math.min((now - start) / duration, 1);
      setTravel(from + (to - from) * easing(phase));
      if (phase < 1) animation = requestAnimationFrame(frame);
      else complete?.();
    }
    animation = requestAnimationFrame(frame);
  }

  const spring = phase => 1 - Math.cos(phase * Math.PI * 2.4) * Math.pow(1 - phase, 3);
  function release() {
    returning = true;
    moveLever(travel, 0, 415, spring, () => { returning = false; });
  }

  document.addEventListener('machine:lever-travel', ({detail}) => {
    if (lost || reducedMotion.matches || document.body.classList.contains('motion-paused')) return;
    if (detail === 0 && returning) return;
    if (detail === 0 && travel > 0) {
      release();
      return;
    }
    cancelAnimationFrame(animation);
    returning = false;
    setTravel(Math.pow(detail, 1.35));
  });

  document.addEventListener('machine:spin', ({detail}) => {
    if (lost || !detail.animate) return;
    returning = true;
    if (detail.dragged) release();
    else moveLever(travel, 1, 188, phase => phase * phase, release);
  });
  resize();
  stage.classList.add('rendered');
}

try {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', {alpha: true, antialias: true});
  if (context) {
    THREE = await import('./vendor/three.module.js');
    installCabinet(context);
  }
} catch (error) {
  console.warn('Cabinet preview unavailable. The machine controls are still ready.', error);
}
