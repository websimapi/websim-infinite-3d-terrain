import * as THREE from 'three';

// Night Vision Shader
export const NightVisionShader = {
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

// Thermal Vision Shader
export const ThermalShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'time': { value: 0.0 },
        'intensity': { value: 1.0 }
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
        varying vec2 vUv;

        vec3 heatmapColor(float t) {
            vec3 c1 = vec3(0.0, 0.0, 1.0); // Blue (cold)
            vec3 c2 = vec3(0.0, 1.0, 1.0); // Cyan
            vec3 c3 = vec3(0.0, 1.0, 0.0); // Green
            vec3 c4 = vec3(1.0, 1.0, 0.0); // Yellow
            vec3 c5 = vec3(1.0, 0.0, 0.0); // Red (hot)
            
            t = clamp(t, 0.0, 1.0);
            
            if (t < 0.25) return mix(c1, c2, t * 4.0);
            else if (t < 0.5) return mix(c2, c3, (t - 0.25) * 4.0);
            else if (t < 0.75) return mix(c3, c4, (t - 0.5) * 4.0);
            else return mix(c4, c5, (t - 0.75) * 4.0);
        }

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            float luminance = dot(color.rgb, vec3(0.299, 0.587, 0.114));
            
            // Add some noise for heat simulation
            float noise = sin(vUv.x * 50.0 + time * 2.0) * sin(vUv.y * 50.0 + time * 1.5) * 0.1;
            luminance += noise;
            
            vec3 thermalColor = heatmapColor(luminance * intensity);
            gl_FragColor = vec4(thermalColor, color.a);
        }`
};

// Radar Sweep Shader
export const RadarShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'time': { value: 0.0 },
        'center': { value: new THREE.Vector2(0.5, 0.5) },
        'sweepColor': { value: new THREE.Color(0x00ff00) },
        'fadeDistance': { value: 0.3 }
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
        uniform vec2 center;
        uniform vec3 sweepColor;
        uniform float fadeDistance;
        varying vec2 vUv;

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            
            vec2 coord = vUv - center;
            float angle = atan(coord.y, coord.x);
            float sweepAngle = mod(time * 2.0, 6.28318);
            
            float angleDiff = mod(sweepAngle - angle + 3.14159, 6.28318) - 3.14159;
            float sweep = 1.0 - smoothstep(0.0, fadeDistance, abs(angleDiff));
            
            vec3 finalColor = mix(color.rgb, sweepColor, sweep * 0.5);
            gl_FragColor = vec4(finalColor, color.a);
        }`
};

// Hologram Shader
export const HologramShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'time': { value: 0.0 },
        'glitchAmount': { value: 0.1 },
        'scanlineSpeed': { value: 10.0 }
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
        uniform float glitchAmount;
        uniform float scanlineSpeed;
        varying vec2 vUv;

        float random(vec2 st) {
            return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
        }

        void main() {
            vec2 uv = vUv;
            
            // Scanlines
            float scanline = sin(uv.y * scanlineSpeed + time * 5.0) * 0.1;
            
            // Glitch effect
            if (random(vec2(time * 0.1, uv.y)) > 0.95) {
                uv.x += (random(vec2(time, uv.y)) - 0.5) * glitchAmount;
            }
            
            vec4 color = texture2D(tDiffuse, uv);
            
            // Hologram blue tint
            color.rgb = mix(color.rgb, vec3(0.0, 0.8, 1.0), 0.3);
            color.rgb += scanline;
            
            // Transparency effect
            color.a *= 0.8;
            
            gl_FragColor = color;
        }`
};

// Vintage TV Shader
export const VintageShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'time': { value: 0.0 },
        'noiseAmount': { value: 0.1 },
        'vignetteStrength': { value: 0.5 }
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
        uniform float vignetteStrength;
        varying vec2 vUv;

        float random(vec2 st) {
            return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
        }

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            
            // Sepia tone
            vec3 sepia = vec3(
                dot(color.rgb, vec3(0.393, 0.769, 0.189)),
                dot(color.rgb, vec3(0.349, 0.686, 0.168)),
                dot(color.rgb, vec3(0.272, 0.534, 0.131))
            );
            
            // Noise
            float noise = random(vUv * time) * noiseAmount;
            sepia += noise;
            
            // Vignette
            vec2 center = vUv - 0.5;
            float vignette = 1.0 - dot(center, center) * vignetteStrength;
            sepia *= vignette;
            
            // Scanlines
            float scanline = sin(vUv.y * 800.0) * 0.1;
            sepia += scanline;
            
            gl_FragColor = vec4(clamp(sepia, 0.0, 1.0), color.a);
        }`
};

// Underwater Shader
export const UnderwaterShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'time': { value: 0.0 },
        'waveStrength': { value: 0.02 },
        'causticStrength': { value: 0.5 }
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
        uniform float waveStrength;
        uniform float causticStrength;
        varying vec2 vUv;

        void main() {
            vec2 uv = vUv;
            
            // Wave distortion
            float wave1 = sin(uv.x * 20.0 + time * 2.0) * waveStrength;
            float wave2 = cos(uv.y * 15.0 + time * 1.5) * waveStrength * 0.5;
            uv += vec2(wave1, wave2);
            
            vec4 color = texture2D(tDiffuse, uv);
            
            // Blue tint
            color.rgb = mix(color.rgb, vec3(0.0, 0.3, 0.8), 0.3);
            
            // Caustics effect
            float caustics = sin(uv.x * 50.0 + time * 3.0) * sin(uv.y * 40.0 + time * 2.5);
            caustics = (caustics + 1.0) * 0.5 * causticStrength;
            color.rgb += vec3(0.0, 0.1, 0.2) * caustics;
            
            gl_FragColor = clamp(color, 0.0, 1.0);
        }`
};

// Fog Shader
export const FogShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'time': { value: 0.0 },
        'density': { value: 0.5 },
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
        uniform float density;
        uniform float speed;
        varying vec2 vUv;

        float random(vec2 st) {
            return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
        }

        float noise(vec2 st) {
            vec2 i = floor(st);
            vec2 f = fract(st);
            
            float a = random(i);
            float b = random(i + vec2(1.0, 0.0));
            float c = random(i + vec2(0.0, 1.0));
            float d = random(i + vec2(1.0, 1.0));
            
            vec2 u = f * f * (3.0 - 2.0 * f);
            
            return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
        }

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            
            float fog = noise(vUv * 10.0 + time * speed) * density;
            fog = smoothstep(0.2, 0.8, fog);
            
            color.rgb = mix(color.rgb, vec3(0.8, 0.85, 0.9), fog);
            
            gl_FragColor = color;
        }`
};

// Cyberpunk Shader
export const CyberpunkShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'time': { value: 0.0 },
        'glitchAmount': { value: 0.1 },
        'neonIntensity': { value: 1.5 },
        'scanlineSpeed': { value: 2.0 }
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
        uniform float glitchAmount;
        uniform float neonIntensity;
        uniform float scanlineSpeed;
        varying vec2 vUv;

        float random(vec2 st) {
            return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
        }

        vec3 hsv2rgb(vec3 c) {
            vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
            vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
            return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
        }

        void main() {
            vec2 uv = vUv;
            
            // Digital glitch
            if (random(vec2(time * 0.1, floor(uv.y * 20.0))) > 0.95) {
                uv.x += (random(vec2(time, uv.y)) - 0.5) * glitchAmount;
            }
            
            vec4 color = texture2D(tDiffuse, uv);
            
            // Neon enhancement
            float luminance = dot(color.rgb, vec3(0.299, 0.587, 0.114));
            if (luminance > 0.5) {
                float hue = time * 0.1 + uv.x;
                vec3 neon = hsv2rgb(vec3(hue, 1.0, neonIntensity));
                color.rgb = mix(color.rgb, neon * color.rgb, 0.3);
            }
            
            // Scanlines
            float scanline = sin(uv.y * 300.0 + time * scanlineSpeed) * 0.1;
            color.rgb += vec3(0.0, scanline, scanline * 0.5);
            
            // Blue tint
            color.rgb = mix(color.rgb, vec3(0.2, 0.4, 1.0) * color.rgb, 0.1);
            
            gl_FragColor = clamp(color, 0.0, 1.0);
        }`
};

// Digital Rain Enhanced
export const DigitalRainShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'time': { value: 0.0 },
        'resolution': { value: new THREE.Vector2() },
        'density': { value: 0.7 },
        'speed': { value: 3.0 },
        'color': { value: new THREE.Color(0x00ff41) }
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
        uniform float speed;
        uniform vec3 color;
        varying vec2 vUv;

        float random(vec2 st) {
            return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
        }

        float noise(vec2 st) {
            vec2 i = floor(st);
            vec2 f = fract(st);
            
            float a = random(i);
            float b = random(i + vec2(1.0, 0.0));
            float c = random(i + vec2(0.0, 1.0));
            float d = random(i + vec2(1.0, 1.0));
            
            vec2 u = f * f * (3.0 - 2.0 * f);
            
            return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
        }

        void main() {
            vec4 original = texture2D(tDiffuse, vUv);
            
            vec2 grid = floor(vUv * resolution / 8.0);
            float r = random(grid);
            
            // Multiple rain streams
            float rain1 = r * sin(time * speed + r * 50.0);
            float rain2 = r * sin(time * speed * 1.3 + r * 80.0 + 1.0);
            float rain3 = r * cos(time * speed * 0.7 + r * 120.0 + 2.0);
            
            float totalRain = (rain1 + rain2 + rain3) / 3.0;
            totalRain = smoothstep(0.6, 1.0, totalRain) * density;
            
            // Character-like patterns
            float pattern = noise(grid + time * 0.1);
            totalRain *= smoothstep(0.3, 0.7, pattern);
            
            vec3 rainColor = color * totalRain;
            vec3 finalColor = mix(original.rgb * 0.2, rainColor, totalRain);
            
            gl_FragColor = vec4(finalColor, original.a);
        }`
};