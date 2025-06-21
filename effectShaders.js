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