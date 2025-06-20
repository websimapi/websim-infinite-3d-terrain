import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { setupPostProcessing, updatePostProcessingResize, updateTimeBasedShaders } from './postProcessing.js';
import { setupMeshUploader } from './meshUploader.js';
import { createLogger, setupAdminPanelToggle, setupShaderControls } from './adminPanel.js';

let camera, scene, renderer, controls;
let plane, grid;
let composer, passes;
let clock = new THREE.Clock();
let logger;

function init() {
    // Setup logger and admin panel
    logger = createLogger();
    setupAdminPanelToggle(logger);

    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb);
    scene.fog = new THREE.Fog(scene.background, 200, 600);

    // Camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 15, 40);
    camera.lookAt(0, 5, 0);

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    document.body.appendChild(renderer.domElement);

    // Controls
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 5;
    controls.maxDistance = 500;
    controls.maxPolarAngle = Math.PI / 2 - 0.05; // Prevent camera from going below the ground

    // Setup Mesh Uploader
    setupMeshUploader(scene, camera, logger);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
    directionalLight.position.set(-100, 100, 50);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);
    
    // Terrain Plane
    const planeGeometry = new THREE.PlaneGeometry(2000, 2000);
    const planeMaterial = new THREE.MeshStandardMaterial({ color: 0x3c7a4d, roughness: 0.9 });
    plane = new THREE.Mesh(planeGeometry, planeMaterial);
    plane.rotation.x = -Math.PI / 2;
    plane.receiveShadow = true;
    scene.add(plane);

    // Grid Helper
    const gridSize = 2000;
    const gridDivisions = 100;
    grid = new THREE.GridHelper(gridSize, gridDivisions, 0xffffff, 0xffffff);
    grid.material.opacity = 0.2;
    grid.material.transparent = true;
    scene.add(grid);

    // Post-processing
    const postProcessingResult = setupPostProcessing(renderer, scene, camera);
    composer = postProcessingResult.composer;
    passes = postProcessingResult.passes;

    // Setup UI Controls
    setupShaderControls(passes, logger);

    // Window Resize Handler
    window.addEventListener('resize', onWindowResize, false);

    console.log("Scene initialized. Press '~' to open admin panel.");

    animate();
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);

    // Update shader resolutions
    updatePostProcessingResize(passes, window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);

    const deltaTime = clock.getDelta();
    const elapsedTime = clock.getElapsedTime();

    // Update time-based shaders
    updateTimeBasedShaders(passes, elapsedTime);

    controls.update();

    // Move the plane and grid with the camera to create an infinite effect
    const groundPosition = new THREE.Vector3(camera.position.x, 0, camera.position.z);

    // Plane always stays under the camera
    plane.position.copy(groundPosition);

    // Grid snaps to the nearest cell to maintain the illusion of an infinite grid
    const gridCellSize = 2000 / 100; // gridSize / gridDivisions
    grid.position.x = Math.round(camera.position.x / gridCellSize) * gridCellSize;
    grid.position.z = Math.round(camera.position.z / gridCellSize) * gridCellSize;
    grid.position.y = 0.01; // Place grid slightly above the plane to prevent z-fighting

    composer.render();
}

init();