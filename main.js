import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

let camera, scene, renderer, controls;
let plane, grid;
let composer, toonPass, asciiPass, sobelPass, pixelPass, nightVisionPass, glitchPass;
let filmGrainPass, sepiaPass, crtPass, posterizePass, invertPass, embossPass, crossHatchPass;
let clock = new THREE.Clock();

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

// 4. Pixelation Shader
const PixelShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'resolution': { value: new THREE.Vector2() },
        'pixelSize': { value: 8.0 }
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
        uniform float pixelSize;
        varying vec2 vUv;

        void main() {
            vec2 dxy = pixelSize / resolution;
            vec2 coord = dxy * floor(vUv / dxy);
            gl_FragColor = texture2D(tDiffuse, coord);
        }`
};

// 5. Night Vision Shader
const NightVisionShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'time': { value: 0.0 },
        'noiseAmount': { value: 0.05 },
        'scanlineIntensity': { value: 0.1 }
    },
    vertexShader: /* glsl */`
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,
    fragmentShader: /* glsl */`
        uniform sampler2D tDiffuse;
        uniform float time;
        uniform float noiseAmount;
        uniform float scanlineIntensity;
        varying vec2 vUv;

        float random(vec2 st) {
            return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
        }

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            float luminance = dot(color.rgb, vec3(0.299, 0.587, 0.114));
            vec3 finalColor = vec3(0.0, luminance, 0.1) * 2.0;
            
            float noise = (random(vUv * time) - 0.5) * noiseAmount;
            finalColor += noise;

            float scanline = sin(vUv.y * 700.0) * scanlineIntensity;
            finalColor -= scanline * finalColor;

            gl_FragColor = vec4(clamp(finalColor, 0.0, 1.0), color.a);
        }`
};

// 6. Glitch Shader
const GlitchShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'time': { value: 0.0 },
        'amount': { value: 0.05 }
    },
    vertexShader: /* glsl */`
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,
    fragmentShader: /* glsl */`
        uniform sampler2D tDiffuse;
        uniform float time;
        uniform float amount;
        varying vec2 vUv;

        float random(vec2 st) {
            return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
        }

        void main() {
            vec2 uv = vUv;
            
            // Block displacement
            if (random(vec2(time, 2.0)) > 0.97 - amount * 0.2) {
                float displacement = (random(uv) * 2.0 - 1.0) * 0.1 * amount;
                uv.x += displacement;
            }

            // RGB Split
            float r = texture2D(tDiffuse, uv + vec2(0.01, 0.0) * amount * random(vec2(time * 20.0, 0.0))).r;
            float g = texture2D(tDiffuse, uv).g;
            float b = texture2D(tDiffuse, uv - vec2(0.01, 0.0) * amount * random(vec2(time * 20.0, 0.0))).b;
            
            vec4 finalColor = vec4(r, g, b, 1.0);
            
            // Scanlines
            if(random(vec2(time * 5.0, 5.0)) > 0.99 - amount * 0.1) {
                finalColor.rgb *= 1.0 - random(uv.xx) * 0.5;
            }

            gl_FragColor = finalColor;
        }`
};

// 7. Film Grain Shader
const FilmGrainShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'time': { value: 0.0 },
        'intensity': { value: 0.5 },
        'contrast': { value: 1.2 }
    },
    vertexShader: /* glsl */`
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,
    fragmentShader: /* glsl */`
        uniform sampler2D tDiffuse;
        uniform float time;
        uniform float intensity;
        uniform float contrast;
        varying vec2 vUv;

        float random(vec2 n) {
            return fract(sin(dot(n, vec2(12.9898, 4.1414))) * 43758.5453);
        }

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            
            float grain = random(vUv * time) * intensity;
            color.rgb += grain - intensity * 0.5;
            
            // Apply contrast
            color.rgb = ((color.rgb - 0.5) * contrast) + 0.5;
            
            gl_FragColor = clamp(color, 0.0, 1.0);
        }`
};

// 8. Sepia Shader
const SepiaShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'amount': { value: 1.0 }
    },
    vertexShader: /* glsl */`
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,
    fragmentShader: /* glsl */`
        uniform sampler2D tDiffuse;
        uniform float amount;
        varying vec2 vUv;

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            
            vec3 sepia = vec3(
                dot(color.rgb, vec3(0.393, 0.769, 0.189)),
                dot(color.rgb, vec3(0.349, 0.686, 0.168)),
                dot(color.rgb, vec3(0.272, 0.534, 0.131))
            );
            
            gl_FragColor = vec4(mix(color.rgb, sepia, amount), color.a);
        }`
};

// 9. CRT Monitor Shader
const CRTShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'resolution': { value: new THREE.Vector2() },
        'curvature': { value: 2.0 },
        'scanlineOpacity': { value: 0.4 },
        'vignetteOpacity': { value: 0.3 }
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
        uniform float curvature;
        uniform float scanlineOpacity;
        uniform float vignetteOpacity;
        varying vec2 vUv;

        vec2 curveRemapUV(vec2 uv) {
            uv = uv * 2.0 - 1.0;
            vec2 offset = abs(uv.yx) / vec2(curvature, curvature);
            uv = uv + uv * offset * offset;
            uv = uv * 0.5 + 0.5;
            return uv;
        }

        void main() {
            vec2 remappedUV = curveRemapUV(vUv);
            vec4 color = texture2D(tDiffuse, remappedUV);
            
            // Vignette
            vec2 vigUV = remappedUV * (1.0 - remappedUV.yx);
            float vig = vigUV.x * vigUV.y * 15.0;
            vig = pow(vig, vignetteOpacity);
            
            // Scanlines
            float scanline = clamp(0.95 + 0.05 * cos(3.14159 * (remappedUV.y + 0.008) * resolution.y * 1.0), 0.0, 1.0);
            float grille = 0.85 + 0.15 * clamp(1.5 * cos(3.14159 * remappedUV.x * resolution.x * 1.0), 0.0, 1.0);
            
            color.rgb *= scanline * grille * vig;
            color.rgb *= (1.0 - scanlineOpacity * 0.5);
            
            gl_FragColor = color;
        }`
};

// 10. Posterization Shader
const PosterizeShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'levels': { value: 8.0 }
    },
    vertexShader: /* glsl */`
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,
    fragmentShader: /* glsl */`
        uniform sampler2D tDiffuse;
        uniform float levels;
        varying vec2 vUv;

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            
            color.r = floor(color.r * levels) / levels;
            color.g = floor(color.g * levels) / levels;
            color.b = floor(color.b * levels) / levels;
            
            gl_FragColor = color;
        }`
};

// 11. Invert Colors Shader
const InvertShader = {
    uniforms: {
        'tDiffuse': { value: null }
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
            gl_FragColor = vec4(1.0 - color.rgb, color.a);
        }`
};

// 12. Emboss Shader
const EmbossShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'resolution': { value: new THREE.Vector2() },
        'strength': { value: 1.0 }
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
        uniform float strength;
        varying vec2 vUv;

        void main() {
            vec2 texel = vec2(1.0 / resolution.x, 1.0 / resolution.y);
            
            vec4 color = texture2D(tDiffuse, vUv);
            
            float tl = texture2D(tDiffuse, vUv + texel * vec2(-1.0, -1.0)).r;
            float tm = texture2D(tDiffuse, vUv + texel * vec2( 0.0, -1.0)).r;
            float tr = texture2D(tDiffuse, vUv + texel * vec2( 1.0, -1.0)).r;
            float ml = texture2D(tDiffuse, vUv + texel * vec2(-1.0,  0.0)).r;
            float mm = texture2D(tDiffuse, vUv).r;
            float mr = texture2D(tDiffuse, vUv + texel * vec2( 1.0,  0.0)).r;
            float bl = texture2D(tDiffuse, vUv + texel * vec2(-1.0,  1.0)).r;
            float bm = texture2D(tDiffuse, vUv + texel * vec2( 0.0,  1.0)).r;
            float br = texture2D(tDiffuse, vUv + texel * vec2( 1.0,  1.0)).r;
            
            float emboss = (-2.0 * tl - tm + tr - ml + mm + mr - bl + bm + 2.0 * br) * strength;
            
            gl_FragColor = vec4(vec3(emboss + 0.5), color.a);
        }`
};

// 13. Cross Hatch Shader
const CrossHatchShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'resolution': { value: new THREE.Vector2() },
        'hatchingY': { value: 5.0 },
        'linesWidth': { value: 1.0 }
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
        uniform float hatchingY;
        uniform float linesWidth;
        varying vec2 vUv;

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            float lum = dot(color.rgb, vec3(0.299, 0.587, 0.114));
            
            vec3 tc = vec3(1.0, 1.0, 1.0);
            
            if (lum < 1.00) {
                if (mod(gl_FragCoord.x + gl_FragCoord.y, 10.0) == 0.0) {
                    tc = vec3(0.0, 0.0, 0.0);
                }
            }
            
            if (lum < 0.75) {
                if (mod(gl_FragCoord.x - gl_FragCoord.y, 10.0) == 0.0) {
                    tc = vec3(0.0, 0.0, 0.0);
                }
            }
            
            if (lum < 0.50) {
                if (mod(gl_FragCoord.x + gl_FragCoord.y - hatchingY, 10.0) == 0.0) {
                    tc = vec3(0.0, 0.0, 0.0);
                }
            }
            
            if (lum < 0.3) {
                if (mod(gl_FragCoord.x - gl_FragCoord.y - hatchingY, 10.0) == 0.0) {
                    tc = vec3(0.0, 0.0, 0.0);
                }
            }
            
            gl_FragColor = vec4(tc, color.a);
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

    // Pixel Pass
    pixelPass = new ShaderPass(PixelShader);
    pixelPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    pixelPass.enabled = false;
    composer.addPass(pixelPass);
    
    // Night Vision Pass
    nightVisionPass = new ShaderPass(NightVisionShader);
    nightVisionPass.enabled = false;
    composer.addPass(nightVisionPass);

    // Glitch Pass
    glitchPass = new ShaderPass(GlitchShader);
    glitchPass.enabled = false;
    composer.addPass(glitchPass);

    // Film Grain Pass
    filmGrainPass = new ShaderPass(FilmGrainShader);
    filmGrainPass.enabled = false;
    composer.addPass(filmGrainPass);

    // Sepia Pass
    sepiaPass = new ShaderPass(SepiaShader);
    sepiaPass.enabled = false;
    composer.addPass(sepiaPass);

    // CRT Pass
    crtPass = new ShaderPass(CRTShader);
    crtPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    crtPass.enabled = false;
    composer.addPass(crtPass);

    // Posterize Pass
    posterizePass = new ShaderPass(PosterizeShader);
    posterizePass.enabled = false;
    composer.addPass(posterizePass);

    // Invert Pass
    invertPass = new ShaderPass(InvertShader);
    invertPass.enabled = false;
    composer.addPass(invertPass);

    // Emboss Pass
    embossPass = new ShaderPass(EmbossShader);
    embossPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    embossPass.enabled = false;
    composer.addPass(embossPass);

    // Cross Hatch Pass
    crossHatchPass = new ShaderPass(CrossHatchShader);
    crossHatchPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    crossHatchPass.enabled = false;
    composer.addPass(crossHatchPass);
}

function setupShaderControls() {
    const passes = {
        none: null,
        toon: toonPass,
        ascii: asciiPass,
        sobel: sobelPass,
        pixel: pixelPass,
        nightvision: nightVisionPass,
        glitch: glitchPass,
        filmgrain: filmGrainPass,
        sepia: sepiaPass,
        crt: crtPass,
        posterize: posterizePass,
        invert: invertPass,
        emboss: embossPass,
        crosshatch: crossHatchPass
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
        // Add options for pixel shader
        else if (selectedShader === 'pixel') {
            const sliderId = 'pixel-size-slider';
            const valueId = 'pixel-size-value';
            const initialValue = pixelPass.uniforms['pixelSize'].value;
            shaderOptionsContainer.innerHTML = `
                <label for="${sliderId}">Pixel Size:</label>
                <input type="range" id="${sliderId}" min="2" max="32" step="1" value="${initialValue}" style="width: 150px; vertical-align: middle;">
                <span id="${valueId}">${initialValue}</span>
            `;
            document.getElementById(sliderId).addEventListener('input', (e) => {
                const newSize = parseFloat(e.target.value);
                document.getElementById(valueId).textContent = newSize;
                pixelPass.uniforms['pixelSize'].value = newSize;
                log(`Pixel size set to ${newSize}.`);
            });
        }
        // Add options for night vision shader
        else if (selectedShader === 'nightvision') {
            shaderOptionsContainer.innerHTML = `
                <div>
                    <label for="nv-noise-slider">Noise:</label>
                    <input type="range" id="nv-noise-slider" min="0" max="0.5" step="0.01" value="0.05" style="width: 150px; vertical-align: middle;">
                    <span id="nv-noise-value">0.05</span>
                </div>
                <div>
                    <label for="nv-scanline-slider">Scanlines:</label>
                    <input type="range" id="nv-scanline-slider" min="0" max="1" step="0.05" value="0.1" style="width: 150px; vertical-align: middle;">
                    <span id="nv-scanline-value">0.1</span>
                </div>
            `;
            document.getElementById('nv-noise-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('nv-noise-value').textContent = value.toFixed(2);
                nightVisionPass.uniforms['noiseAmount'].value = value;
            });
            document.getElementById('nv-scanline-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('nv-scanline-value').textContent = value.toFixed(2);
                nightVisionPass.uniforms['scanlineIntensity'].value = value;
            });
        }
        // Add options for glitch shader
        else if (selectedShader === 'glitch') {
            const sliderId = 'glitch-amount-slider';
            const valueId = 'glitch-amount-value';
            const initialValue = glitchPass.uniforms['amount'].value;
            shaderOptionsContainer.innerHTML = `
                <label for="${sliderId}">Amount:</label>
                <input type="range" id="${sliderId}" min="0" max="0.3" step="0.01" value="${initialValue}" style="width: 150px; vertical-align: middle;">
                <span id="${valueId}">${initialValue.toFixed(2)}</span>
            `;
            document.getElementById(sliderId).addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById(valueId).textContent = value.toFixed(2);
                glitchPass.uniforms['amount'].value = value;
            });
        }
        // Add options for film grain shader
        else if (selectedShader === 'filmgrain') {
            shaderOptionsContainer.innerHTML = `
                <div>
                    <label for="grain-intensity-slider">Intensity:</label>
                    <input type="range" id="grain-intensity-slider" min="0" max="1" step="0.05" value="0.5" style="width: 150px; vertical-align: middle;">
                    <span id="grain-intensity-value">0.5</span>
                </div>
                <div>
                    <label for="grain-contrast-slider">Contrast:</label>
                    <input type="range" id="grain-contrast-slider" min="0.5" max="2" step="0.1" value="1.2" style="width: 150px; vertical-align: middle;">
                    <span id="grain-contrast-value">1.2</span>
                </div>
            `;
            document.getElementById('grain-intensity-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('grain-intensity-value').textContent = value.toFixed(2);
                filmGrainPass.uniforms['intensity'].value = value;
            });
            document.getElementById('grain-contrast-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('grain-contrast-value').textContent = value.toFixed(1);
                filmGrainPass.uniforms['contrast'].value = value;
            });
        }
        // Add options for sepia shader
        else if (selectedShader === 'sepia') {
            const sliderId = 'sepia-amount-slider';
            const valueId = 'sepia-amount-value';
            const initialValue = sepiaPass.uniforms['amount'].value;
            shaderOptionsContainer.innerHTML = `
                <label for="${sliderId}">Amount:</label>
                <input type="range" id="${sliderId}" min="0" max="1" step="0.05" value="${initialValue}" style="width: 150px; vertical-align: middle;">
                <span id="${valueId}">${initialValue.toFixed(2)}</span>
            `;
            document.getElementById(sliderId).addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById(valueId).textContent = value.toFixed(2);
                sepiaPass.uniforms['amount'].value = value;
            });
        }
        // Add options for CRT shader
        else if (selectedShader === 'crt') {
            shaderOptionsContainer.innerHTML = `
                <div>
                    <label for="crt-curvature-slider">Curvature:</label>
                    <input type="range" id="crt-curvature-slider" min="1" max="10" step="0.5" value="2" style="width: 150px; vertical-align: middle;">
                    <span id="crt-curvature-value">2</span>
                </div>
                <div>
                    <label for="crt-scanline-slider">Scanlines:</label>
                    <input type="range" id="crt-scanline-slider" min="0" max="1" step="0.1" value="0.4" style="width: 150px; vertical-align: middle;">
                    <span id="crt-scanline-value">0.4</span>
                </div>
            `;
            document.getElementById('crt-curvature-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('crt-curvature-value').textContent = value.toFixed(1);
                crtPass.uniforms['curvature'].value = value;
            });
            document.getElementById('crt-scanline-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('crt-scanline-value').textContent = value.toFixed(1);
                crtPass.uniforms['scanlineOpacity'].value = value;
            });
        }
        // Add options for posterize shader
        else if (selectedShader === 'posterize') {
            const sliderId = 'posterize-levels-slider';
            const valueId = 'posterize-levels-value';
            const initialValue = posterizePass.uniforms['levels'].value;
            shaderOptionsContainer.innerHTML = `
                <label for="${sliderId}">Color Levels:</label>
                <input type="range" id="${sliderId}" min="2" max="32" step="1" value="${initialValue}" style="width: 150px; vertical-align: middle;">
                <span id="${valueId}">${initialValue}</span>
            `;
            document.getElementById(sliderId).addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById(valueId).textContent = value;
                posterizePass.uniforms['levels'].value = value;
            });
        }
        // Add options for emboss shader
        else if (selectedShader === 'emboss') {
            const sliderId = 'emboss-strength-slider';
            const valueId = 'emboss-strength-value';
            const initialValue = embossPass.uniforms['strength'].value;
            shaderOptionsContainer.innerHTML = `
                <label for="${sliderId}">Strength:</label>
                <input type="range" id="${sliderId}" min="0.1" max="3" step="0.1" value="${initialValue}" style="width: 150px; vertical-align: middle;">
                <span id="${valueId}">${initialValue.toFixed(1)}</span>
            `;
            document.getElementById(sliderId).addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById(valueId).textContent = value.toFixed(1);
                embossPass.uniforms['strength'].value = value;
            });
        }
        // Add options for cross hatch shader
        else if (selectedShader === 'crosshatch') {
            const sliderId = 'crosshatch-y-slider';
            const valueId = 'crosshatch-y-value';
            const initialValue = crossHatchPass.uniforms['hatchingY'].value;
            shaderOptionsContainer.innerHTML = `
                <label for="${sliderId}">Hatching Offset:</label>
                <input type="range" id="${sliderId}" min="0" max="20" step="1" value="${initialValue}" style="width: 150px; vertical-align: middle;">
                <span id="${valueId}">${initialValue}</span>
            `;
            document.getElementById(sliderId).addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById(valueId).textContent = value;
                crossHatchPass.uniforms['hatchingY'].value = value;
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
    if(pixelPass) pixelPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    if(crtPass) crtPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    if(embossPass) embossPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    if(crossHatchPass) crossHatchPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);

    const deltaTime = clock.getDelta();
    const elapsedTime = clock.getElapsedTime();

    // Update time-based shaders
    if (nightVisionPass.enabled) {
        nightVisionPass.uniforms.time.value = elapsedTime;
    }
    if (glitchPass.enabled) {
        glitchPass.uniforms.time.value = elapsedTime;
    }
    if (filmGrainPass.enabled) {
        filmGrainPass.uniforms.time.value = elapsedTime;
    }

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