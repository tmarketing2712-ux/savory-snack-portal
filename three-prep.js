/**
 * Savory Snack Portal & 3D Prep Lab - Graphics Engine
 * Uses Three.js to render procedural interactive 3D snack modules,
 * custom physics-like animations, spice particle systems, and cooking effects.
 */

// Global state variables for Three.js instances
let heroScene, heroCamera, heroRenderer, heroSnack;
let prepScene, prepCamera, prepRenderer, prepControls;
let prepSnackGroup = null;
let prepPlate = null;
let particlesSystem = null;
let steamSystem = null;

// Track prep steps
let currentPrepState = {
  snackId: 'bombay-mix',
  baseLoaded: false,
  seasoned: false,
  mixed: false,
  heated: false
};

// Initialize everything on window load
window.addEventListener('DOMContentLoaded', () => {
  initHero3D();
  initPrep3D();
  loadSnack3DBase(currentPrepState.snackId);
  animate();
});

// Window resize handler
window.addEventListener('resize', onWindowResize);

function onWindowResize() {
  // Hero canvas resize
  if (heroCamera && heroRenderer) {
    const heroContainer = document.querySelector('.hero-3d-container');
    if (heroContainer) {
      const width = heroContainer.clientWidth;
      const height = heroContainer.clientHeight;
      heroCamera.aspect = width / height;
      heroCamera.updateProjectionMatrix();
      heroRenderer.setSize(width, height);
    }
  }

  // Prep canvas resize
  if (prepCamera && prepRenderer) {
    const prepContainer = document.querySelector('.canvas-container');
    if (prepContainer) {
      const width = prepContainer.clientWidth;
      const height = prepContainer.clientHeight;
      prepCamera.aspect = width / height;
      prepCamera.updateProjectionMatrix();
      prepRenderer.setSize(width, height);
    }
  }
}

// ----------------------------------------------------
// 1. HERO 3D SCENE (Logo / Rotating Snack Showcase)
// ----------------------------------------------------
function initHero3D() {
  const container = document.querySelector('.hero-3d-container');
  const canvas = document.getElementById('hero-canvas');
  if (!container || !canvas) return;

  const width = container.clientWidth;
  const height = container.clientHeight;

  // Scene & Camera
  heroScene = new THREE.Scene();
  heroCamera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  heroCamera.position.set(0, 0, 10);

  // Renderer
  heroRenderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  heroRenderer.setSize(width, height);
  heroRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Lights
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
  heroScene.add(ambientLight);

  const dirLight1 = new THREE.DirectionalLight(0xf59e0b, 1.5); // Golden
  dirLight1.position.set(5, 5, 5);
  heroScene.add(dirLight1);

  const dirLight2 = new THREE.DirectionalLight(0xef4444, 0.8); // Spicy Red
  dirLight2.position.set(-5, -3, 3);
  heroScene.add(dirLight2);

  // Create a floating gourmet display snack (A giant fancy Pretzel / Ring Snack)
  heroSnack = new THREE.Group();
  
  // Outer torus knot
  const knotGeo = new THREE.TorusKnotGeometry(1.8, 0.5, 120, 16, 2, 3);
  const knotMat = new THREE.MeshStandardMaterial({
    color: 0xd97706, // Baked brown
    roughness: 0.4,
    metalness: 0.1,
    bumpScale: 0.05
  });
  const pretzelMesh = new THREE.Mesh(knotGeo, knotMat);
  heroSnack.add(pretzelMesh);

  // Salt crystals on pretzel
  const saltGeo = new THREE.BoxGeometry(0.12, 0.12, 0.12);
  const saltMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1, transparent: true, opacity: 0.9 });
  
  // Randomly distribute salt crystals on knot surface
  const tempPos = new THREE.Vector3();
  const positionAttr = knotGeo.attributes.position;
  const count = positionAttr.count;
  for (let i = 0; i < 150; i += 2) {
    const index = Math.floor(Math.random() * count);
    tempPos.fromBufferAttribute(positionAttr, index);
    
    // Scale position slightly outward to place on surface
    tempPos.multiplyScalar(1.05);

    const saltMesh = new THREE.Mesh(saltGeo, saltMat);
    saltMesh.position.copy(tempPos);
    saltMesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    heroSnack.add(saltMesh);
  }

  heroScene.add(heroSnack);
  heroSnack.position.set(0, 0.2, 0);
}

// ----------------------------------------------------
// 2. PREP LAB 3D SCENE (Step-by-Step Cooking Simulator)
// ----------------------------------------------------
function initPrep3D() {
  const container = document.querySelector('.canvas-container');
  const canvas = document.getElementById('prep-canvas');
  if (!container || !canvas) return;

  const width = container.clientWidth;
  const height = container.clientHeight;

  // Scene & Camera
  prepScene = new THREE.Scene();
  prepCamera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  prepCamera.position.set(0, 8, 12);

  // Renderer
  prepRenderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
  prepRenderer.setSize(width, height);
  prepRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  prepRenderer.shadowMap.enabled = true;
  prepRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
  
  const isLightTheme = document.body.classList.contains('light-theme');
  prepRenderer.setClearColor(isLightTheme ? 0xe2e8f0 : 0x020304);

  // OrbitControls
  prepControls = new THREE.OrbitControls(prepCamera, prepRenderer.domElement);
  prepControls.enableDamping = true;
  prepControls.dampingFactor = 0.05;
  prepControls.maxPolarAngle = Math.PI / 2 - 0.05; // Don't go under plate
  prepControls.minDistance = 5;
  prepControls.maxDistance = 25;

  // Studio Lights
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.25);
  prepScene.add(ambientLight);

  // Main directional warm light (sun/oven)
  const dirLight = new THREE.DirectionalLight(0xfff3e0, 1.2);
  dirLight.position.set(8, 12, 8);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 1024;
  dirLight.shadow.mapSize.height = 1024;
  dirLight.shadow.bias = -0.001;
  prepScene.add(dirLight);

  // Colored fill light
  const fillLight = new THREE.DirectionalLight(0xf59e0b, 0.5); // Amber glow
  fillLight.position.set(-6, 3, -6);
  prepScene.add(fillLight);

  const rimLight = new THREE.PointLight(0xef4444, 0.6, 15); // Spicy rim light
  rimLight.position.set(0, 5, -5);
  prepScene.add(rimLight);

  // Plate / Roasting Bowl Base
  createSnackPlate();

  // Create empty snack group
  prepSnackGroup = new THREE.Group();
  prepScene.add(prepSnackGroup);
}

// Draw Plate/Bowl
function createSnackPlate() {
  if (prepPlate) prepScene.remove(prepPlate);

  prepPlate = new THREE.Group();

  // Ceramic base plate
  const plateGeo = new THREE.CylinderGeometry(4, 3.5, 0.3, 32);
  const plateMat = new THREE.MeshStandardMaterial({
    color: 0x111827, // Dark slate ceramic
    roughness: 0.15,
    metalness: 0.15
  });
  const plateMesh = new THREE.Mesh(plateGeo, plateMat);
  plateMesh.receiveShadow = true;
  plateMesh.position.y = -0.15;
  prepPlate.add(plateMesh);

  // Inner dish ring
  const ringGeo = new THREE.TorusGeometry(3.9, 0.15, 8, 32);
  const ringMesh = new THREE.Mesh(ringGeo, plateMat);
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.position.y = 0.05;
  prepPlate.add(ringMesh);

  // Gold accent rim
  const rimGeo = new THREE.TorusGeometry(3.95, 0.03, 8, 32);
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b, // Gold
    metalness: 0.8,
    roughness: 0.2
  });
  const rimMesh = new THREE.Mesh(rimGeo, rimMat);
  rimMesh.rotation.x = Math.PI / 2;
  rimMesh.position.y = 0.07;
  prepPlate.add(rimMesh);

  prepScene.add(prepPlate);
}

// ----------------------------------------------------
// 3. PROCEDURAL SNACK MODEL GENERATORS
// ----------------------------------------------------

// Generate Bombay Snack Mix (Sev, Peanuts, Lentils)
function generateBombayMixModel(group) {
  // 1. Chickpea Sev (Yellow curvy short strings)
  const sevCount = 180;
  const sevMat = new THREE.MeshStandardMaterial({
    color: 0xeab308, // Golden yellow
    roughness: 0.7,
    bumpScale: 0.05
  });

  for (let i = 0; i < sevCount; i++) {
    // Generate curved line paths for each sev piece
    const r = Math.random() * 2.8;
    const theta = Math.random() * Math.PI * 2;
    const x = Math.cos(theta) * r;
    const z = Math.sin(theta) * r;
    
    // Curved path
    const points = [];
    const height = 0.1 + Math.random() * 0.2;
    points.push(new THREE.Vector3(x, 0, z));
    points.push(new THREE.Vector3(x + (Math.random()-0.5)*0.3, height, z + (Math.random()-0.5)*0.3));
    points.push(new THREE.Vector3(x + (Math.random()-0.5)*0.6, 0.02, z + (Math.random()-0.5)*0.6));

    const curve = new THREE.CatmullRomCurve3(points);
    const tubeGeo = new THREE.TubeGeometry(curve, 4, 0.05 + Math.random() * 0.02, 6, false);
    const sevMesh = new THREE.Mesh(tubeGeo, sevMat);
    sevMesh.castShadow = true;
    sevMesh.receiveShadow = true;
    
    // Custom properties for animation
    sevMesh.userData = {
      originalPos: sevMesh.position.clone(),
      originalY: sevMesh.position.y,
      scale: 1.0,
      tossOffset: new THREE.Vector3((Math.random()-0.5)*0.8, Math.random()*1.5, (Math.random()-0.5)*0.8)
    };
    
    group.add(sevMesh);
  }

  // 2. Peanuts (Red-Brown Ellipsoids)
  const peanutCount = 35;
  const peanutMat = new THREE.MeshStandardMaterial({
    color: 0x92400e, // Warm reddish peanut skin
    roughness: 0.8,
    bumpScale: 0.08
  });

  for (let i = 0; i < peanutCount; i++) {
    const peanutGeo = new THREE.SphereGeometry(0.2, 16, 16);
    peanutGeo.scale(1.6, 1.1, 1.1); // Make it an ellipsoid
    
    const peanutMesh = new THREE.Mesh(peanutGeo, peanutMat);
    peanutMesh.castShadow = true;
    peanutMesh.receiveShadow = true;

    // Distribute randomly
    const r = Math.random() * 2.5;
    const theta = Math.random() * Math.PI * 2;
    peanutMesh.position.set(
      Math.cos(theta) * r,
      0.15 + (Math.random() - 0.5) * 0.1,
      Math.sin(theta) * r
    );
    peanutMesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    
    peanutMesh.userData = {
      originalPos: peanutMesh.position.clone(),
      originalY: peanutMesh.position.y,
      scale: 1.0,
      tossOffset: new THREE.Vector3((Math.random()-0.5)*1.2, Math.random()*2.0, (Math.random()-0.5)*1.2)
    };

    group.add(peanutMesh);
  }

  // 3. Lentils (Green / Brown small disc spheres)
  const lentilCount = 70;
  const lentilMat = new THREE.MeshStandardMaterial({
    color: 0x4d7c0f, // Green lentil
    roughness: 0.6
  });

  for (let i = 0; i < lentilCount; i++) {
    const lentilGeo = new THREE.SphereGeometry(0.12, 8, 8);
    lentilGeo.scale(1.2, 0.6, 1.2); // Squished M&M shape
    
    const lentilMesh = new THREE.Mesh(lentilGeo, Math.random() > 0.4 ? lentilMat : new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.7 }));
    lentilMesh.castShadow = true;
    lentilMesh.receiveShadow = true;

    const r = Math.random() * 2.6;
    const theta = Math.random() * Math.PI * 2;
    lentilMesh.position.set(
      Math.cos(theta) * r,
      0.1 + (Math.random() - 0.5) * 0.05,
      Math.sin(theta) * r
    );
    lentilMesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);

    lentilMesh.userData = {
      originalPos: lentilMesh.position.clone(),
      originalY: lentilMesh.position.y,
      scale: 1.0,
      tossOffset: new THREE.Vector3((Math.random()-0.5)*0.6, Math.random()*1.8, (Math.random()-0.5)*0.6)
    };

    group.add(lentilMesh);
  }
}

// Generate Rosemary Garlic Almonds
function generateAlmondsModel(group) {
  // 1. Almonds (Spheroids with pointy tips)
  const almondCount = 60;
  const almondMat = new THREE.MeshStandardMaterial({
    color: 0x854d0e, // Roasted almond brown
    roughness: 0.7,
    bumpScale: 0.06
  });

  for (let i = 0; i < almondCount; i++) {
    const almondGeo = new THREE.SphereGeometry(0.3, 16, 16);
    
    // Stretch and taper one end to make it a realistic almond shape
    const pos = almondGeo.attributes.position;
    for (let j = 0; j < pos.count; j++) {
      let x = pos.getX(j);
      let y = pos.getY(j);
      let z = pos.getZ(j);

      // Stretches along Z axis
      z *= 1.8;
      // Tapers at +Z
      if (z > 0) {
        x *= (1 - z*0.18);
        y *= (1 - z*0.18);
      }
      
      pos.setXYZ(j, x, y, z);
    }
    almondGeo.computeVertexNormals();

    const almondMesh = new THREE.Mesh(almondGeo, almondMat);
    almondMesh.castShadow = true;
    almondMesh.receiveShadow = true;

    // Distribute almond pile
    const r = Math.random() * 2.2;
    const theta = Math.random() * Math.PI * 2;
    almondMesh.position.set(
      Math.cos(theta) * r,
      0.2 + (Math.random() - 0.5) * 0.12,
      Math.sin(theta) * r
    );
    almondMesh.rotation.set(
      Math.random() * Math.PI, 
      Math.random() * Math.PI, 
      Math.random() * Math.PI
    );

    almondMesh.userData = {
      originalPos: almondMesh.position.clone(),
      originalY: almondMesh.position.y,
      scale: 1.0,
      tossOffset: new THREE.Vector3((Math.random()-0.5)*1.2, Math.random()*2.2, (Math.random()-0.5)*1.2)
    };

    group.add(almondMesh);
  }

  // 2. Garlic Cloves (White-cream small segments)
  const garlicCount = 8;
  const garlicMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a, // Garlic cream white
    roughness: 0.4,
    metalness: 0.05
  });

  for (let i = 0; i < garlicCount; i++) {
    const garlicGeo = new THREE.SphereGeometry(0.25, 8, 8);
    // Warp garlic shapes
    garlicGeo.scale(0.8, 1.4, 0.6);
    
    const garlicMesh = new THREE.Mesh(garlicGeo, garlicMat);
    garlicMesh.castShadow = true;
    garlicMesh.receiveShadow = true;

    const r = Math.random() * 2.0;
    const theta = Math.random() * Math.PI * 2;
    garlicMesh.position.set(
      Math.cos(theta) * r,
      0.25,
      Math.sin(theta) * r
    );
    garlicMesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);

    garlicMesh.userData = {
      originalPos: garlicMesh.position.clone(),
      originalY: garlicMesh.position.y,
      scale: 1.0,
      tossOffset: new THREE.Vector3((Math.random()-0.5)*1.0, Math.random()*1.8, (Math.random()-0.5)*1.0)
    };

    group.add(garlicMesh);
  }

  // 3. Rosemary Pine Needles (Thin green cylinders)
  const rosemaryCount = 40;
  const rosemaryMat = new THREE.MeshStandardMaterial({
    color: 0x14532d, // Deep needle green
    roughness: 0.9
  });

  for (let i = 0; i < rosemaryCount; i++) {
    const rosemaryGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.6, 4);
    const rosemaryMesh = new THREE.Mesh(rosemaryGeo, rosemaryMat);
    rosemaryMesh.castShadow = true;

    const r = Math.random() * 2.4;
    const theta = Math.random() * Math.PI * 2;
    roviewMesh = rosemaryMesh; // local ref
    roviewMesh.position.set(
      Math.cos(theta) * r,
      0.35 + (Math.random()-0.5)*0.1,
      Math.sin(theta) * r
    );
    roviewMesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);

    roviewMesh.userData = {
      originalPos: roviewMesh.position.clone(),
      originalY: roviewMesh.position.y,
      scale: 1.0,
      tossOffset: new THREE.Vector3((Math.random()-0.5)*0.5, Math.random()*1.5, (Math.random()-0.5)*0.5)
    };

    group.add(roviewMesh);
  }
}

// Generate Sea Salt Potato Crisps (Hyperbolic Paraboloid Pringles formula)
function generateCrispsModel(group) {
  const crispCount = 30;
  const crispMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b, // Golden yellow chips
    roughness: 0.65,
    side: THREE.DoubleSide
  });

  for (let i = 0; i < crispCount; i++) {
    // Custom geometry for a bent potato chip
    // We model z = 0.12 * (x^2 - y^2) on a small grid
    const chipGeo = new THREE.PlaneGeometry(1.2, 0.9, 10, 10);
    const pos = chipGeo.attributes.position;
    for (let j = 0; j < pos.count; j++) {
      const x = pos.getX(j);
      const y = pos.getY(j);
      // Math formula for Pringles chip curvature
      const z = 0.15 * (x*x - y*y);
      pos.setZ(j, z);
    }
    chipGeo.computeVertexNormals();

    const chipMesh = new THREE.Mesh(chipGeo, crispMat);
    chipMesh.castShadow = true;
    chipMesh.receiveShadow = true;

    // Stack them up in a messy overlapping stack in the center
    const height = 0.2 + (i * 0.12);
    // Slight random offset to make it look hand-tumbled
    chipMesh.position.set(
      (Math.random() - 0.5) * 0.4,
      height,
      (Math.random() - 0.5) * 0.4
    );
    chipMesh.rotation.set(
      Math.PI / 2 + (Math.random() - 0.5) * 0.25,
      (Math.random() - 0.5) * 0.5,
      Math.random() * Math.PI
    );

    chipMesh.userData = {
      originalPos: chipMesh.position.clone(),
      originalY: chipMesh.position.y,
      scale: 1.0,
      tossOffset: new THREE.Vector3((Math.random()-0.5)*1.5, Math.random()*2.5, (Math.random()-0.5)*1.5)
    };

    group.add(chipMesh);
  }
}

// Generate Popcorn (Yellow seeds turning into bumpy popped spheres)
function generatePopcornModel(group, popped = false) {
  const popcornCount = 65;
  
  // Seed material (golden yellow, shiny)
  const seedMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.2,
    metalness: 0.1
  });

  // Popped material (creamy white and yellow center)
  const poppedMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.9,
    metalness: 0.0
  });
  const coreYellowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a, // butter core yellow
    roughness: 0.7
  });

  for (let i = 0; i < popcornCount; i++) {
    const pGroup = new THREE.Group();
    
    // We create both a kernel seed and popped version
    // If not popped, we render the tiny seed.
    // If popped, we render the big fluffy popcorn.
    if (!popped) {
      // Tiny teardrop seed geometry
      const seedGeo = new THREE.SphereGeometry(0.12, 8, 8);
      seedGeo.scale(1.0, 1.8, 1.0);
      const seedMesh = new THREE.Mesh(seedGeo, seedMat);
      seedMesh.castShadow = true;
      pGroup.add(seedMesh);
      pGroup.userData = { isPoppedState: false };
    } else {
      // Fluffy popcorn (made of 4-5 overlapping bumpy spheres)
      const coreGeo = new THREE.SphereGeometry(0.15, 8, 8);
      const core = new THREE.Mesh(coreGeo, coreYellowMat);
      pGroup.add(core);

      const bumpCount = 4 + Math.floor(Math.random() * 3);
      for (let b = 0; b < bumpCount; b++) {
        const bumpGeo = new THREE.SphereGeometry(0.15 + Math.random()*0.1, 8, 8);
        const bumpMesh = new THREE.Mesh(bumpGeo, poppedMat);
        
        // Random offset positions to make it look organic
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        const r = 0.12;
        bumpMesh.position.set(
          Math.sin(phi)*Math.cos(theta)*r,
          Math.sin(phi)*Math.sin(theta)*r,
          Math.cos(phi)*r
        );
        pGroup.add(bumpMesh);
      }
      pGroup.scale.set(1.5, 1.5, 1.5);
      pGroup.userData = { isPoppedState: true };
    }

    // Pile positioning
    const r = Math.random() * 2.2;
    const theta = Math.random() * Math.PI * 2;
    pGroup.position.set(
      Math.cos(theta) * r,
      popped ? 0.3 + (Math.random()-0.5)*0.2 : 0.1 + (Math.random()-0.5)*0.05,
      Math.sin(theta) * r
    );
    pGroup.rotation.set(Math.random()*Math.PI, Math.random()*Math.PI, 0);

    pGroup.userData.originalPos = pGroup.position.clone();
    pGroup.userData.originalY = pGroup.position.y;
    pGroup.userData.scale = popped ? 1.5 : 1.0;
    pGroup.userData.tossOffset = new THREE.Vector3((Math.random()-0.5)*1.0, Math.random()*2.0, (Math.random()-0.5)*1.0);

    group.add(pGroup);
  }
}

// ----------------------------------------------------
// 4. ANIMATION LOOPS & CONTROLLERS
// ----------------------------------------------------

let clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();
  const time = clock.getElapsedTime();

  // 1. Hero visual updates
  if (heroSnack) {
    heroSnack.rotation.y = time * 0.25;
    heroSnack.rotation.x = Math.sin(time * 0.5) * 0.15;
    heroRenderer.render(heroScene, heroCamera);
  }

  // 2. Prep Lab update
  if (prepRenderer && prepScene && prepCamera) {
    
    // Update orbit controls
    prepControls.update();

    // Custom animation for prep physics (e.g. tossing, seasoning, heating)
    updatePrepPhysics(time, delta);

    prepRenderer.render(prepScene, prepCamera);
  }
}

// Handles custom state animations inside the 3D lab
function updatePrepPhysics(time, delta) {
  if (!prepSnackGroup || prepSnackGroup.children.length === 0) return;

  // Update particles if seasoning active
  if (particlesSystem) {
    const posArr = particlesSystem.geometry.attributes.position.array;
    const count = posArr.length;
    for (let i = 1; i < count; i += 3) {
      // y-coordinate
      posArr[i] -= delta * 3.5; // fall speed
      if (posArr[i] < 0.1) {
        // hit the plate
        posArr[i] = 4.0; // wrap back up
      }
    }
    particlesSystem.geometry.attributes.position.needsUpdate = true;
    particlesSystem.rotation.y += delta * 0.1;
  }

  // Update steam if heating active
  if (steamSystem) {
    const posArr = steamSystem.geometry.attributes.position.array;
    const count = posArr.length;
    for (let i = 1; i < count; i += 3) {
      posArr[i] += delta * 1.2; // rise speed
      // fade out / wrap
      if (posArr[i] > 3.0) {
        posArr[i] = 0.2; // restart near plate
      }
    }
    steamSystem.geometry.attributes.position.needsUpdate = true;
    steamSystem.rotation.y += delta * 0.25;
  }
}

// ----------------------------------------------------
// 5. STEP-BY-STEP USER TRIGGERED ACTIONS
// ----------------------------------------------------

// Load the selected snack into the 3D viewport
function loadSnack3DBase(snackId) {
  // Clear any existing models
  clearPrepLab3D();
  
  currentPrepState.snackId = snackId;
  currentPrepState.baseLoaded = true;
  currentPrepState.seasoned = false;
  currentPrepState.mixed = false;
  currentPrepState.heated = false;

  // Update indicators
  updateUIIndicators();

  // Create corresponding snack model
  if (snackId === 'bombay-mix') {
    generateBombayMixModel(prepSnackGroup);
  } else if (snackId === 'garlic-almonds') {
    generateAlmondsModel(prepSnackGroup);
  } else if (snackId === 'potato-crisps') {
    generateCrispsModel(prepSnackGroup);
  } else if (snackId === 'salty-popcorn') {
    generatePopcornModel(prepSnackGroup, false); // start as unpopped yellow kernels
  }

  // Animate items dropping onto the plate
  prepSnackGroup.children.forEach(child => {
    child.position.y += 3.5; // drop height
    child.scale.set(0.01, 0.01, 0.01);
    
    // Smooth drop animation
    let targetY = child.userData.originalY;
    let targetScale = child.userData.scale || 1.0;
    
    // Staggered drop using JS timing
    setTimeout(() => {
      let t = 0;
      const dropInterval = setInterval(() => {
        t += 0.06;
        if (t >= 1) {
          child.position.y = targetY;
          child.scale.set(targetScale, targetScale, targetScale);
          clearInterval(dropInterval);
        } else {
          // Bounce ease out
          const bounce = Math.abs(Math.sin(t * Math.PI * 1.5)) * (1 - t);
          child.position.y = targetY + (3.5 * (1 - t)) + bounce;
          const s = targetScale * t;
          child.scale.set(s, s, s);
        }
      }, 20);
    }, Math.random() * 200);
  });
}

// Clear scene of details, steam, particles
function clearPrepLab3D() {
  // Reset group children
  if (prepSnackGroup) {
    while (prepSnackGroup.children.length > 0) {
      const obj = prepSnackGroup.children[0];
      prepSnackGroup.remove(obj);
    }
  }

  // Clear seasoning particles
  if (particlesSystem) {
    prepScene.remove(particlesSystem);
    particlesSystem = null;
  }

  // Clear steam
  if (steamSystem) {
    prepScene.remove(steamSystem);
    steamSystem = null;
  }

  // Reset lights
  const rim = prepScene.getObjectByName('cookingGlow');
  if (rim) prepScene.remove(rim);
}

// Trigger step 2: Season (shower particles and shift snack colors)
function trigger3DSeason() {
  if (currentPrepState.seasoned) return;
  currentPrepState.seasoned = true;
  updateUIIndicators();

  // Create seasoning particle shower
  const particleCount = 200;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  
  // Set random seed points showering above plate
  for (let i = 0; i < particleCount * 3; i += 3) {
    const r = Math.random() * 3.0;
    const theta = Math.random() * Math.PI * 2;
    positions[i] = Math.cos(theta) * r;     // x
    positions[i + 1] = Math.random() * 4.0; // y
    positions[i + 2] = Math.sin(theta) * r; // z
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  // Determine spice color based on snack type
  let color = 0x991b1b; // Red chili for bombay mix
  if (currentPrepState.snackId === 'garlic-almonds') color = 0x14532d; // Green herbs
  if (currentPrepState.snackId === 'potato-crisps') color = 0xffffff; // White sea salt
  if (currentPrepState.snackId === 'salty-popcorn') color = 0xeab308; // Butter gold

  const material = new THREE.PointsMaterial({
    color: color,
    size: 0.08,
    transparent: true,
    opacity: 0.95
  });

  particlesSystem = new THREE.Points(geometry, material);
  prepScene.add(particlesSystem);

  // Stop particle shower after 2.5 seconds, and color coat the snacks
  setTimeout(() => {
    if (particlesSystem) {
      prepScene.remove(particlesSystem);
      particlesSystem = null;
    }

    // Color coat animation
    prepSnackGroup.children.forEach(child => {
      // Find meshes in child to apply flavor tint
      child.traverse(mesh => {
        if (mesh.isMesh && mesh.material) {
          // Clone material to avoid modifying global
          mesh.material = mesh.material.clone();
          mesh.material.color.lerp(new THREE.Color(color), 0.25); // blend 25% spice color
        }
      });
    });
  }, 2500);
}

// Trigger step 3: Toss & Mix physics animation
function trigger3DMix() {
  if (currentPrepState.mixed) return;
  currentPrepState.mixed = true;
  updateUIIndicators();

  // Make elements jump up and down to simulate shaking/tossing
  let startTime = Date.now();
  const shakeDuration = 1500; // ms

  const shakeInterval = setInterval(() => {
    const elapsed = Date.now() - startTime;
    if (elapsed >= shakeDuration) {
      clearInterval(shakeInterval);
      // Re-settle to original positions but slightly scrambled
      prepSnackGroup.children.forEach(child => {
        child.position.copy(child.userData.originalPos);
      });
    } else {
      const progress = elapsed / shakeDuration;
      // Oscillating plate shake rotation
      prepPlate.rotation.z = Math.sin(progress * Math.PI * 16) * 0.08;
      prepPlate.rotation.x = Math.cos(progress * Math.PI * 16) * 0.04;

      // Make snack items leap and scatter based on progress
      prepSnackGroup.children.forEach(child => {
        const offset = child.userData.tossOffset;
        const heightMultiplier = Math.sin(progress * Math.PI);
        
        child.position.y = child.userData.originalY + (offset.y * heightMultiplier);
        child.position.x = child.userData.originalPos.x + (offset.x * heightMultiplier * 0.2);
        child.position.z = child.userData.originalPos.z + (offset.z * heightMultiplier * 0.2);
        child.rotation.x += 0.2;
      });
    }
  }, 20);

  // Reset plate angle after shake
  setTimeout(() => {
    prepPlate.rotation.set(0, 0, 0);
  }, shakeDuration + 50);
}

// Trigger step 4: Roast / Bake or Pop kernels
function trigger3DHeat() {
  if (currentPrepState.heated) return;
  currentPrepState.heated = true;
  updateUIIndicators();

  // If Popcorn, trigger kernel POPPING (morph seeds to fluffy white)
  if (currentPrepState.snackId === 'salty-popcorn') {
    // Clear unpopped seeds
    while (prepSnackGroup.children.length > 0) {
      prepSnackGroup.remove(prepSnackGroup.children[0]);
    }
    // Generate popped version
    generatePopcornModel(prepSnackGroup, true);

    // Bounce them up when they pop
    prepSnackGroup.children.forEach(child => {
      child.scale.set(0.1, 0.1, 0.1);
      
      setTimeout(() => {
        let t = 0;
        const popInterval = setInterval(() => {
          t += 0.08;
          if (t >= 1) {
            child.scale.set(1.5, 1.5, 1.5);
            clearInterval(popInterval);
          } else {
            const size = 0.1 + (1.4 * t) + Math.sin(t*Math.PI)*0.3;
            child.scale.set(size, size, size);
            child.position.y = child.userData.originalY + Math.sin(t*Math.PI)*1.2;
          }
        }, 20);
      }, Math.random() * 600);
    });
  } else {
    // Other snacks: Bake / roast visual glow
    prepSnackGroup.children.forEach(child => {
      child.traverse(mesh => {
        if (mesh.isMesh && mesh.material) {
          mesh.material = mesh.material.clone();
          // Lerp to a slightly darker roasted golden tone
          mesh.material.color.lerp(new THREE.Color(0xb45309), 0.15);
        }
      });
    });
  }

  // Heat Glow Light (Orange)
  const glowLight = new THREE.PointLight(0xff6b00, 2.5, 12);
  glowLight.name = 'cookingGlow';
  glowLight.position.set(0, 0.5, 0);
  prepScene.add(glowLight);

  // Steam particle system
  const steamCount = 30;
  const steamGeo = new THREE.BufferGeometry();
  const steamPos = new Float32Array(steamCount * 3);
  for (let i = 0; i < steamCount * 3; i += 3) {
    steamPos[i] = (Math.random() - 0.5) * 4.0;
    steamPos[i + 1] = 0.2 + Math.random() * 2.0;
    steamPos[i + 2] = (Math.random() - 0.5) * 4.0;
  }
  steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPos, 3));

  const steamMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.18,
    transparent: true,
    opacity: 0.25
  });
  steamSystem = new THREE.Points(steamGeo, steamMat);
  prepScene.add(steamSystem);

  // Slowly dim down cook lights and clean steam after 6 seconds
  let glowIntensity = 2.5;
  const coolDown = setInterval(() => {
    glowIntensity -= 0.1;
    const l = prepScene.getObjectByName('cookingGlow');
    if (l) {
      l.intensity = glowIntensity;
    }
    if (glowIntensity <= 0) {
      clearInterval(coolDown);
      const activeGlow = prepScene.getObjectByName('cookingGlow');
      if (activeGlow) prepScene.remove(activeGlow);
      if (steamSystem) {
        prepScene.remove(steamSystem);
        steamSystem = null;
      }
    }
  }, 200);
}

// Update DOM elements on indicator checks
function updateUIIndicators() {
  const indBase = document.getElementById('ind-base');
  const indSeason = document.getElementById('ind-season');
  const indMix = document.getElementById('ind-mix');
  const indHeat = document.getElementById('ind-heat');

  const btnSeason = document.getElementById('btn-step-season');
  const btnMix = document.getElementById('btn-step-mix');
  const btnHeat = document.getElementById('btn-step-heat');

  if (currentPrepState.baseLoaded) {
    indBase.classList.add('active');
    btnSeason.disabled = false;
  } else {
    indBase.classList.remove('active');
    btnSeason.disabled = true;
  }

  if (currentPrepState.seasoned) {
    indSeason.classList.add('active');
    btnMix.disabled = false;
  } else {
    indSeason.classList.remove('active');
    btnMix.disabled = true;
  }

  if (currentPrepState.mixed) {
    indMix.classList.add('active');
    btnHeat.disabled = false;
  } else {
    indMix.classList.remove('active');
    btnHeat.disabled = true;
  }

  if (currentPrepState.heated) {
    indHeat.classList.add('active');
  } else {
    indHeat.classList.remove('active');
  }
}

// Update 3D clear color based on theme
function update3DTheme(isLight) {
  if (prepRenderer) {
    prepRenderer.setClearColor(isLight ? 0xe2e8f0 : 0x020304);
  }
}
