import * as THREE from 'three';

// Film Grain Shader
export const FilmGrainShader = {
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

// CRT Monitor Shader
export const CRTShader = {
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

// Color Shift Shader
export const ColorShiftShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'time': { value: 0.0 },
        'speed': { value: 1.0 },
        'amount': { value: 0.5 }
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
        uniform float speed;
        uniform float amount;
        varying vec2 vUv;

        vec3 hsv2rgb(vec3 c) {
            vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
            vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
            return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
        }

        vec3 rgb2hsv(vec3 c) {
            vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
            vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
            vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
            float d = q.x - min(q.w, q.y);
            float e = 1.0e-10;
            return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + e)), d / (q.x + e), q.x);
        }

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            vec3 hsv = rgb2hsv(color.rgb);
            
            hsv.x += time * speed * amount;
            hsv.x = mod(hsv.x, 1.0);
            
            vec3 shifted = hsv2rgb(hsv);
            gl_FragColor = vec4(shifted, color.a);
        }`
};