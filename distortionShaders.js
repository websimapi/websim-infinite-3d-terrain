import * as THREE from 'three';

// Glitch Shader
export const GlitchShader = {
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

// Matrix Digital Rain Shader
export const MatrixShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'time': { value: 0.0 },
        'resolution': { value: new THREE.Vector2() },
        'density': { value: 0.8 }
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
        uniform vec2 resolution;
        uniform float density;
        varying vec2 vUv;

        float random(vec2 st) {
            return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
        }

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            
            vec2 grid = floor(vUv * resolution / 20.0);
            float r = random(grid);
            
            float rain = r * sin(time * 3.0 + r * 100.0);
            rain = smoothstep(0.7, 1.0, rain) * density;
            
            vec3 matrixColor = vec3(0.0, rain, 0.0);
            vec3 finalColor = mix(color.rgb * 0.3, matrixColor, rain);
            
            gl_FragColor = vec4(finalColor, color.a);
        }`
};

// Fisheye Shader
export const FisheyeShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'strength': { value: 0.5 },
        'cylindrical': { value: 0.0 }
    },
    vertexShader: /* glsl */`
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,
    fragmentShader: /* glsl */`
        uniform sampler2D tDiffuse;
        uniform float strength;
        uniform float cylindrical;
        varying vec2 vUv;

        void main() {
            vec2 coord = vUv * 2.0 - 1.0;
            float distance = length(coord);
            
            if (distance < 1.0) {
                float distortion = pow(distance, strength);
                coord = coord * distortion;
                coord = coord * 0.5 + 0.5;
                
                // Add cylindrical distortion
                if (cylindrical > 0.0) {
                    coord.x = mix(coord.x, pow(coord.x, 1.0 + cylindrical), abs(coord.y - 0.5) * 2.0);
                }
                
                gl_FragColor = texture2D(tDiffuse, coord);
            } else {
                gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
            }
        }`
};

// Wave Distortion Shader
export const WaveShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'time': { value: 0.0 },
        'frequency': { value: 10.0 },
        'amplitude': { value: 0.02 },
        'speed': { value: 2.0 }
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
        uniform float frequency;
        uniform float amplitude;
        uniform float speed;
        varying vec2 vUv;

        void main() {
            vec2 uv = vUv;
            
            // Create wave distortion
            float wave1 = sin(uv.x * frequency + time * speed) * amplitude;
            float wave2 = cos(uv.y * frequency * 0.7 + time * speed * 1.3) * amplitude * 0.5;
            
            uv.x += wave1;
            uv.y += wave2;
            
            gl_FragColor = texture2D(tDiffuse, uv);
        }`
};

// Plasma Shader
export const PlasmaShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'time': { value: 0.0 },
        'intensity': { value: 1.0 },
        'speed': { value: 1.0 }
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
        uniform float speed;
        varying vec2 vUv;

        vec3 hsv2rgb(vec3 c) {
            vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
            vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
            return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
        }

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            
            float plasma = sin(vUv.x * 10.0 + time * speed) * 
                          sin(vUv.y * 10.0 + time * speed * 0.8) * 
                          sin((vUv.x + vUv.y) * 10.0 + time * speed * 0.6);
            
            plasma = (plasma + 1.0) * 0.5; // Normalize to 0-1
            
            vec3 plasmaColor = hsv2rgb(vec3(plasma + time * 0.1, 1.0, 1.0));
            
            vec3 finalColor = mix(color.rgb, plasmaColor, intensity * 0.5);
            gl_FragColor = vec4(finalColor, color.a);
        }`
};

// Psychedelic Shader
export const PsychedelicShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'time': { value: 0.0 },
        'intensity': { value: 1.0 },
        'waveAmount': { value: 0.02 }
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
        uniform float waveAmount;
        varying vec2 vUv;

        vec3 hsv2rgb(vec3 c) {
            vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
            vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
            return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
        }

        void main() {
            vec2 uv = vUv;
            
            // Wave distortion
            uv.x += sin(uv.y * 20.0 + time * 2.0) * waveAmount;
            uv.y += cos(uv.x * 20.0 + time * 1.5) * waveAmount;
            
            vec4 color = texture2D(tDiffuse, uv);
            
            // Color shifting
            float hueShift = sin(time + length(uv - 0.5) * 10.0) * intensity;
            vec3 shifted = hsv2rgb(vec3(hueShift, 1.0, 1.0));
            
            color.rgb = mix(color.rgb, shifted * color.rgb, intensity * 0.5);
            
            gl_FragColor = color;
        }`
};

// Heat Haze Shader
export const HeatHazeShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'time': { value: 0.0 },
        'strength': { value: 0.01 },
        'speed': { value: 2.0 }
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
        uniform float strength;
        uniform float speed;
        varying vec2 vUv;

        void main() {
            vec2 uv = vUv;
            
            // Heat distortion
            float heatWave = sin(uv.y * 50.0 + time * speed) * strength;
            heatWave += sin(uv.y * 30.0 + time * speed * 1.3) * strength * 0.5;
            
            uv.x += heatWave;
            
            gl_FragColor = texture2D(tDiffuse, uv);
        }`
};

// Swirl Shader
export const SwirlShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'center': { value: new THREE.Vector2(0.5, 0.5) },
        'angle': { value: 2.0 },
        'radius': { value: 0.5 }
    },
    vertexShader: /* glsl */`
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,
    fragmentShader: /* glsl */`
        uniform sampler2D tDiffuse;
        uniform vec2 center;
        uniform float angle;
        uniform float radius;
        varying vec2 vUv;

        void main() {
            vec2 coord = vUv - center;
            float distance = length(coord);
            
            if (distance < radius) {
                float swirlAngle = angle * (radius - distance) / radius;
                float cosA = cos(swirlAngle);
                float sinA = sin(swirlAngle);
                
                coord = vec2(
                    coord.x * cosA - coord.y * sinA,
                    coord.x * sinA + coord.y * cosA
                );
            }
            
            gl_FragColor = texture2D(tDiffuse, coord + center);
        }`
};

// Mirror Ball Shader
export const MirrorBallShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'sphereRadius': { value: 0.3 },
        'reflection': { value: 0.8 },
        'distortion': { value: 1.5 }
    },
    vertexShader: /* glsl */`
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,
    fragmentShader: /* glsl */`
        uniform sampler2D tDiffuse;
        uniform float sphereRadius;
        uniform float reflection;
        uniform float distortion;
        varying vec2 vUv;

        void main() {
            vec2 center = vec2(0.5, 0.5);
            vec2 coord = vUv - center;
            float distance = length(coord);
            
            if (distance < sphereRadius) {
                // Create spherical reflection
                float z = sqrt(sphereRadius * sphereRadius - distance * distance);
                vec3 normal = normalize(vec3(coord, z));
                
                // Reflect ray
                vec3 reflected = reflect(vec3(0.0, 0.0, -1.0), normal);
                
                // Convert to UV coordinates
                vec2 reflectedUV = vec2(
                    atan(reflected.y, reflected.x) / 6.28318 + 0.5,
                    acos(reflected.z) / 3.14159
                );
                
                reflectedUV *= distortion;
                reflectedUV = mod(reflectedUV, 1.0);
                
                vec4 reflectedColor = texture2D(tDiffuse, reflectedUV);
                vec4 originalColor = texture2D(tDiffuse, vUv);
                
                gl_FragColor = mix(originalColor, reflectedColor, reflection);
            } else {
                gl_FragColor = texture2D(tDiffuse, vUv);
            }
        }`
};