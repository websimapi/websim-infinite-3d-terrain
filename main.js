import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

let camera, scene, renderer, controls;
let plane, grid;
let composer, pixelPass;

// --- Admin Panel & Debug Log ---
const adminPanel = document.getElementById('admin-panel');
const debugLogElement = document.getElementById('debug-log');
const meshUploadInput = document.getElementById('mesh-upload');
const pixelShaderToggle = document.getElementById('pixel-shader-toggle');
const pixelShaderOptions = document.getElementById('pixel-shader-options');
const pixelSizeSlider = document.getElementById('pixel-size-slider');
const pixelSizeValue = document.getElementById('pixel-size-value');

function log(message) {
    if (typeof message === 'object') {
        message = JSON.stringify(message, null, 2);
    }
    debugLogElement.textContent += `> ${message}\n`;
    debugLogElement.scrollTop = debugLogElement.scrollHeight;
}

// Redirect console.log to our debug panel
const originalConsoleLog = console.log;
console.log = function(...args) {
    originalConsoleLog.apply(console, args);
    log(args.join(' '));
};

window.addEventListener('keydown', (event) => {
    if (event.key === '`' || event.key === '~') {
        event.preventDefault();
        const isHidden = adminPanel.style.display === 'none';
        adminPanel.style.display = isHidden ? 'block' : 'none';
        log(`Admin panel ${isHidden ? 'opened' : 'closed'}.`);
    }
});
// --- End Admin Panel ---

function init() {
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
    setupMeshUploader();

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
    setupPostProcessing();

    // Setup UI Controls
    setupShaderControls();

    // Window Resize Handler
    window.addEventListener('resize', onWindowResize, false);

    console.log("Scene initialized. Press '~' to open admin panel.");

    animate();
}

function setupMeshUploader() {
    const loader = new GLTFLoader();

    meshUploadInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (!file) {
            return;
        }

        const url = URL.createObjectURL(file);
        console.log(`Loading model: ${file.name}`);

        loader.load(url, (gltf) => {
            console.log("Model loaded successfully.");
            const model = gltf.scene;

            // --- Normalize and Center Model ---
            // 1. Calculate bounding box
            const box = new THREE.Box3().setFromObject(model);
            const size = box.getSize(new THREE.Vector3());
            const center = box.getCenter(new THREE.Vector3());

            // 2. Rescale model to a standard size
            const maxDim = Math.max(size.x, size.y, size.z);
            const desiredSize = 10.0;
            const scale = desiredSize / maxDim;
            model.scale.set(scale, scale, scale);

            // 3. Center the model's geometry at its origin
            // We need to do this *after* scaling to get the new center.
            const newBox = new THREE.Box3().setFromObject(model);
            const newCenter = newBox.getCenter(new THREE.Vector3());
            model.position.sub(newCenter);

            // --- Position Model in Scene ---
            // Place model in front of the camera on the ground plane
            const distance = 25;
            const cameraDirection = new THREE.Vector3();
            camera.getWorldDirection(cameraDirection);
            
            const spawnPoint = new THREE.Vector3().copy(camera.position).add(cameraDirection.multiplyScalar(distance));
            
            // Get final size for correct ground placement
            const finalBox = new THREE.Box3().setFromObject(model);
            const finalSize = finalBox.getSize(new THREE.Vector3());
            
            model.position.copy(spawnPoint);
            model.position.y = finalSize.y / 2; // Adjust for model height to sit on the plane

            // Enable shadows for all meshes in the model
            model.traverse(function (child) {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });

            scene.add(model);
            console.log(`Model ${file.name} added to the scene.`);
            
            URL.revokeObjectURL(url); // Clean up
            meshUploadInput.value = ''; // Reset input
        }, 
        (xhr) => { // onProgress
            if(xhr.lengthComputable) {
                const percentComplete = xhr.loaded / xhr.total * 100;
                console.log(`Model loading: ${Math.round(percentComplete, 2)}% downloaded`);
            }
        }, 
        (error) => {
            console.error('An error happened during model loading:', error);
            URL.revokeObjectURL(url); // Clean up
        });
    });
}

const PixelShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'resolution': { value: new THREE.Vector2() }
    },
    vertexShader: /* glsl */`
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,
    fragmentShader: /* glsl */`
        uniform sampler2D tDiffuse;
        uniform vec2 resolution;
        varying vec2 vUv;

        void main() {
            vec2 newUv = floor(vUv * resolution) / resolution;
            vec4 color = texture2D(tDiffuse, newUv);
            gl_FragColor = color;
        }`
};

function setupPostProcessing() {
    composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    pixelPass = new ShaderPass(PixelShader);
    pixelPass.uniforms['resolution'].value.set(
        window.innerWidth / pixelSizeSlider.value,
        window.innerHeight / pixelSizeSlider.value
    );
    pixelPass.enabled = false;
    composer.addPass(pixelPass);
}

function setupShaderControls() {
    pixelShaderToggle.addEventListener('change', (event) => {
        const enabled = event.target.checked;
        pixelPass.enabled = enabled;
        pixelShaderOptions.style.display = enabled ? 'block' : 'none';
        log(`Pixel shader ${enabled ? 'enabled' : 'disabled'}.`);
    });

    pixelSizeSlider.addEventListener('input', (event) => {
        const pixelSize = parseFloat(event.target.value);
        pixelSizeValue.textContent = pixelSize;
        pixelPass.uniforms['resolution'].value.set(
            window.innerWidth / pixelSize,
            window.innerHeight / pixelSize
        );
        log(`Pixel size set to ${pixelSize}.`);
    });
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);

    const pixelSize = parseFloat(pixelSizeSlider.value);
    pixelPass.uniforms['resolution'].value.set(
        window.innerWidth / pixelSize,
        window.innerHeight / pixelSize
    );
}

function animate() {
    requestAnimationFrame(animate);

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