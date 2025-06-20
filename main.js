import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

let camera, scene, renderer, controls;
let plane, grid;
let composer, toonPass, asciiPass, sobelPass;

// --- Admin Panel & Debug Log ---
const adminPanel = document.getElementById('admin-panel');
const debugLogElement = document.getElementById('debug-log');
const meshUploadInput = document.getElementById('mesh-upload');
const shaderSelect = document.getElementById('shader-select');
const shaderOptionsContainer = document.getElementById('shader-options');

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

// --- SHADER DEFINITIONS ---

// 1. Toon Shader
const ToonShader = {
    uniforms: {
        'tDiffuse': { value: null },
    },
    vertexShader: /* glsl */`
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,
    fragmentShader: /* glsl */`
        uniform sampler2D tDiffuse;
        varying vec2 vUv;
        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            float gray = dot(color.rgb, vec3(0.299, 0.587, 0.114));
            float levels = 4.0; // Number of color levels
            float quantized = floor(gray * levels) / levels;
            gl_FragColor = vec4(vec3(quantized), color.a);
        }`
};

// 2. ASCII Shader
const ASCIIShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'u_resolution': { value: new THREE.Vector2() },
        'u_char_scale': { value: 8.0 }
    },
    vertexShader: /* glsl */`
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,
    fragmentShader: /* glsl */`
        uniform sampler2D tDiffuse;
        uniform vec2 u_resolution;
        uniform float u_char_scale;
        varying vec2 vUv;

        // Simple character map lookup
        float getChar(float brightness) {
            if (brightness > 0.9) return 32.0;  // space
            if (brightness > 0.8) return 46.0;  // .
            if (brightness > 0.7) return 58.0;  // :
            if (brightness > 0.6) return 42.0;  // *
            if (brightness > 0.4) return 43.0;  // +
            if (brightness > 0.2) return 61.0;  // =
            if (brightness > 0.1) return 35.0;  // #
            return 64.0;                        // @
        }

        void main() {
            vec2 cell = floor(vUv * u_resolution / u_char_scale);
            vec2 cell_uv = cell * u_char_scale / u_resolution;
            vec4 sample_color = texture2D(tDiffuse, cell_uv);
            float brightness = dot(sample_color.rgb, vec3(0.299, 0.587, 0.114));

            float char_code = getChar(brightness);
            
            // This is a placeholder; real ASCII rendering is complex.
            // We simulate it by creating a pattern based on the character code.
            float pattern = mod(char_code, 16.0) / 16.0;

            gl_FragColor = vec4(vec3(pattern * sample_color.r, pattern * sample_color.g, pattern * sample_color.b), sample_color.a);
        }`
};

// 3. Sobel Edge Detection Shader
const SobelShader = {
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
            vec2 texel = vec2(1.0 / resolution.x, 1.0 / resolution.y);

            // Sobel kernels
            mat3 Gx = mat3(-1, 0, 1, -2, 0, 2, -1, 0, 1);
            mat3 Gy = mat3(-1, -2, -1, 0, 0, 0, 1, 2, 1);

            float tx0y0 = texture2D(tDiffuse, vUv + texel * vec2(-1, -1)).r;
            float tx1y0 = texture2D(tDiffuse, vUv + texel * vec2( 0, -1)).r;
            float tx2y0 = texture2D(tDiffuse, vUv + texel * vec2( 1, -1)).r;
            float tx0y1 = texture2D(tDiffuse, vUv + texel * vec2(-1,  0)).r;
            float tx1y1 = texture2D(tDiffuse, vUv).r;
            float tx2y1 = texture2D(tDiffuse, vUv + texel * vec2( 1,  0)).r;
            float tx0y2 = texture2D(tDiffuse, vUv + texel * vec2(-1,  1)).r;
            float tx1y2 = texture2D(tDiffuse, vUv + texel * vec2( 0,  1)).r;
            float tx2y2 = texture2D(tDiffuse, vUv + texel * vec2( 1,  1)).r;

            float valueGx = Gx[0][0] * tx0y0 + Gx[1][0] * tx1y0 + Gx[2][0] * tx2y0 +
                            Gx[0][1] * tx0y1 + Gx[1][1] * tx1y1 + Gx[2][1] * tx2y1 +
                            Gx[0][2] * tx0y2 + Gx[1][2] * tx1y2 + Gx[2][2] * tx2y2;
            
            float valueGy = Gy[0][0] * tx0y0 + Gy[1][0] * tx1y0 + Gy[2][0] * tx2y0 +
                            Gy[0][1] * tx0y1 + Gy[1][1] * tx1y1 + Gy[2][1] * tx2y1 +
                            Gy[0][2] * tx0y2 + Gy[1][2] * tx1y2 + Gy[2][2] * tx2y2;

            float g = sqrt(pow(valueGx, 2.0) + pow(valueGy, 2.0));

            gl_FragColor = vec4(vec3(g), 1.0);
        }`
};

function setupPostProcessing() {
    composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    // Toon Pass
    toonPass = new ShaderPass(ToonShader);
    toonPass.enabled = false;
    composer.addPass(toonPass);

    // ASCII Pass
    asciiPass = new ShaderPass(ASCIIShader);
    asciiPass.uniforms['u_resolution'].value.set(window.innerWidth, window.innerHeight);
    asciiPass.enabled = false;
    composer.addPass(asciiPass);

    // Sobel Pass
    sobelPass = new ShaderPass(SobelShader);
    sobelPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    sobelPass.enabled = false;
    composer.addPass(sobelPass);
}

function setupShaderControls() {
    const passes = {
        none: null,
        toon: toonPass,
        ascii: asciiPass,
        sobel: sobelPass
    };

    shaderSelect.addEventListener('change', (event) => {
        const selectedShader = event.target.value;

        // Disable all passes
        Object.values(passes).forEach(pass => {
            if (pass) pass.enabled = false;
        });
        
        // Clear old options
        shaderOptionsContainer.innerHTML = '';

        // Enable the selected pass
        if (passes[selectedShader]) {
            passes[selectedShader].enabled = true;
            log(`Enabled ${selectedShader} shader.`);
        } else {
            log('Shaders disabled.');
        }

        // Add options for specific shaders
        if (selectedShader === 'ascii') {
            const sliderId = 'ascii-size-slider';
            const valueId = 'ascii-size-value';
            const initialValue = asciiPass.uniforms['u_char_scale'].value;
            shaderOptionsContainer.innerHTML = `
                <label for="${sliderId}">Character Size:</label>
                <input type="range" id="${sliderId}" min="4" max="20" value="${initialValue}" style="width: 150px; vertical-align: middle;">
                <span id="${valueId}">${initialValue}</span>
            `;

            document.getElementById(sliderId).addEventListener('input', (e) => {
                const newSize = parseFloat(e.target.value);
                document.getElementById(valueId).textContent = newSize;
                asciiPass.uniforms['u_char_scale'].value = newSize;
                log(`ASCII character size set to ${newSize}.`);
            });
        }
    });
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);

    // Update shader resolutions
    if(sobelPass) sobelPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    if(asciiPass) asciiPass.uniforms['u_resolution'].value.set(window.innerWidth, window.innerHeight);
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