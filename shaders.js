import * as THREE from 'three';

// Toon Shader
export const ToonShader = {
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

// ASCII Shader
export const ASCIIShader = {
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

// Sobel Edge Detection Shader
export const SobelShader = {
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

// Pixelation Shader
export const PixelShader = {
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

// Sepia Shader
export const SepiaShader = {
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

// Posterization Shader
export const PosterizeShader = {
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

// Invert Colors Shader
export const InvertShader = {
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

// Emboss Shader
export const EmbossShader = {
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

// Cross Hatch Shader
export const CrossHatchShader = {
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