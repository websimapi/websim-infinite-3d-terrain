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

// Outline Shader
export const OutlineShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'resolution': { value: new THREE.Vector2() },
        'thickness': { value: 2.0 },
        'outlineColor': { value: new THREE.Color(0x000000) }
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
        uniform float thickness;
        uniform vec3 outlineColor;
        varying vec2 vUv;

        void main() {
            vec2 texel = vec2(1.0 / resolution.x, 1.0 / resolution.y) * thickness;
            
            vec4 center = texture2D(tDiffuse, vUv);
            vec4 up = texture2D(tDiffuse, vUv + vec2(0.0, texel.y));
            vec4 down = texture2D(tDiffuse, vUv - vec2(0.0, texel.y));
            vec4 left = texture2D(tDiffuse, vUv - vec2(texel.x, 0.0));
            vec4 right = texture2D(tDiffuse, vUv + vec2(texel.x, 0.0));
            
            float edge = length(up.rgb - center.rgb) + 
                        length(down.rgb - center.rgb) + 
                        length(left.rgb - center.rgb) + 
                        length(right.rgb - center.rgb);
            
            edge = smoothstep(0.1, 0.3, edge);
            
            vec3 color = mix(center.rgb, outlineColor, edge);
            gl_FragColor = vec4(color, center.a);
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

// Chromatic Aberration Shader
export const ChromaticAberrationShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'amount': { value: 0.005 }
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
            vec2 offset = (vUv - 0.5) * amount;
            
            float r = texture2D(tDiffuse, vUv + offset).r;
            float g = texture2D(tDiffuse, vUv).g;
            float b = texture2D(tDiffuse, vUv - offset).b;
            
            gl_FragColor = vec4(r, g, b, 1.0);
        }`
};

// Mosaic Shader
export const MosaicShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'resolution': { value: new THREE.Vector2() },
        'tileSize': { value: 20.0 }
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
        uniform float tileSize;
        varying vec2 vUv;

        void main() {
            vec2 tileNum = floor(vUv * resolution / tileSize);
            vec2 tileCenter = (tileNum + 0.5) * tileSize / resolution;
            
            gl_FragColor = texture2D(tDiffuse, tileCenter);
        }`
};

// Oil Painting Shader
export const OilPaintingShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'resolution': { value: new THREE.Vector2() },
        'radius': { value: 4.0 },
        'intensity': { value: 20.0 }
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
        uniform float radius;
        uniform float intensity;
        varying vec2 vUv;

        void main() {
            vec2 src_size = vec2(1.0) / resolution;
            vec2 uv = vUv;
            float n = float((int(radius) + 1) * (int(radius) + 1));
            
            vec3 m[4];
            vec3 s[4];
            for (int k = 0; k < 4; ++k) {
                m[k] = vec3(0.0);
                s[k] = vec3(0.0);
            }
            
            for (int j = -int(radius); j <= 0; ++j)  {
                for (int i = -int(radius); i <= 0; ++i)  {
                    vec3 c = texture2D(tDiffuse, uv + vec2(i, j) * src_size).rgb;
                    m[0] += c;
                    s[0] += c * c;
                }
            }
            
            vec4 color = vec4(m[0] / n, 1.0);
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

// Vignette Shader
export const VignetteShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'darkness': { value: 1.0 },
        'offset': { value: 1.0 }
    },
    vertexShader: /* glsl */`
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,
    fragmentShader: /* glsl */`
        uniform sampler2D tDiffuse;
        uniform float darkness;
        uniform float offset;
        varying vec2 vUv;

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            
            vec2 uv = (vUv - vec2(0.5)) * vec2(offset);
            float vignette = 1.0 - dot(uv, uv);
            vignette = clamp(pow(vignette, darkness), 0.0, 1.0);
            
            color.rgb *= vignette;
            gl_FragColor = color;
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

// Blur Shader
export const BlurShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'resolution': { value: new THREE.Vector2() },
        'blurAmount': { value: 2.0 }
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
        uniform float blurAmount;
        varying vec2 vUv;

        void main() {
            vec2 texelSize = vec2(1.0) / resolution;
            vec4 color = vec4(0.0);
            float total = 0.0;
            
            for (float x = -blurAmount; x <= blurAmount; x++) {
                for (float y = -blurAmount; y <= blurAmount; y++) {
                    vec2 offset = vec2(x, y) * texelSize;
                    float weight = 1.0 - (abs(x) + abs(y)) / (blurAmount * 2.0);
                    color += texture2D(tDiffuse, vUv + offset) * weight;
                    total += weight;
                }
            }
            
            gl_FragColor = color / total;
        }`
};

// Sharpen Shader
export const SharpenShader = {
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
            vec2 texelSize = vec2(1.0) / resolution;
            
            vec4 center = texture2D(tDiffuse, vUv);
            vec4 up = texture2D(tDiffuse, vUv + vec2(0.0, texelSize.y));
            vec4 down = texture2D(tDiffuse, vUv - vec2(0.0, texelSize.y));
            vec4 left = texture2D(tDiffuse, vUv - vec2(texelSize.x, 0.0));
            vec4 right = texture2D(tDiffuse, vUv + vec2(texelSize.x, 0.0));
            
            vec4 sharpened = center * (1.0 + 4.0 * strength) - (up + down + left + right) * strength;
            
            gl_FragColor = clamp(sharpened, 0.0, 1.0);
        }`
};

// Neon Glow Shader
export const NeonShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'resolution': { value: new THREE.Vector2() },
        'glowColor': { value: new THREE.Color(0x00ffff) },
        'intensity': { value: 2.0 },
        'threshold': { value: 0.5 }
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
        uniform vec3 glowColor;
        uniform float intensity;
        uniform float threshold;
        varying vec2 vUv;

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            float luminance = dot(color.rgb, vec3(0.299, 0.587, 0.114));
            
            vec2 texelSize = vec2(1.0) / resolution;
            vec4 glow = vec4(0.0);
            
            if (luminance > threshold) {
                for (float x = -2.0; x <= 2.0; x++) {
                    for (float y = -2.0; y <= 2.0; y++) {
                        vec2 offset = vec2(x, y) * texelSize * 2.0;
                        glow += texture2D(tDiffuse, vUv + offset) * 0.04;
                    }
                }
                glow *= intensity;
                glow.rgb *= glowColor;
            }
            
            gl_FragColor = color + glow;
        }`
};

// Watercolor Shader
export const WatercolorShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'resolution': { value: new THREE.Vector2() },
        'paintiness': { value: 3.0 },
        'colorReduction': { value: 8.0 }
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
        uniform float paintiness;
        uniform float colorReduction;
        varying vec2 vUv;

        float random(vec2 st) {
            return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
        }

        void main() {
            vec2 texelSize = vec2(1.0) / resolution;
            vec4 color = vec4(0.0);
            float totalWeight = 0.0;
            
            for (float x = -paintiness; x <= paintiness; x++) {
                for (float y = -paintiness; y <= paintiness; y++) {
                    vec2 offset = vec2(x, y) * texelSize * random(vUv + vec2(x, y));
                    float weight = 1.0 - length(vec2(x, y)) / paintiness;
                    color += texture2D(tDiffuse, vUv + offset) * weight;
                    totalWeight += weight;
                }
            }
            
            color /= totalWeight;
            
            // Color reduction for watercolor effect
            color.r = floor(color.r * colorReduction) / colorReduction;
            color.g = floor(color.g * colorReduction) / colorReduction;
            color.b = floor(color.b * colorReduction) / colorReduction;
            
            gl_FragColor = color;
        }`
};

// Halftone Shader
export const HalftoneShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'resolution': { value: new THREE.Vector2() },
        'dotSize': { value: 4.0 },
        'angle': { value: 0.785398 } // 45 degrees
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
        uniform float dotSize;
        uniform float angle;
        varying vec2 vUv;

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            float luminance = dot(color.rgb, vec3(0.299, 0.587, 0.114));
            
            vec2 rotatedUV = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * (vUv * resolution);
            vec2 grid = floor(rotatedUV / dotSize);
            vec2 gridUV = mod(rotatedUV, dotSize) / dotSize;
            
            float dist = distance(gridUV, vec2(0.5));
            float radius = luminance * 0.5;
            
            float halftone = smoothstep(radius, radius + 0.1, dist);
            
            gl_FragColor = vec4(vec3(halftone), color.a);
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

// Bloom Shader
export const BloomShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'resolution': { value: new THREE.Vector2() },
        'threshold': { value: 0.8 },
        'intensity': { value: 1.5 },
        'radius': { value: 3.0 }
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
        uniform float threshold;
        uniform float intensity;
        uniform float radius;
        varying vec2 vUv;

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            vec4 bloom = vec4(0.0);
            
            vec2 texelSize = vec2(1.0) / resolution;
            
            for (float x = -radius; x <= radius; x++) {
                for (float y = -radius; y <= radius; y++) {
                    vec2 offset = vec2(x, y) * texelSize;
                    vec4 sample = texture2D(tDiffuse, vUv + offset);
                    float luminance = dot(sample.rgb, vec3(0.299, 0.587, 0.114));
                    
                    if (luminance > threshold) {
                        float weight = 1.0 - length(vec2(x, y)) / radius;
                        bloom += sample * weight * intensity;
                    }
                }
            }
            
            gl_FragColor = color + bloom * 0.1;
        }`
};

// Game Boy Shader
export const GameBoyShader = {
    uniforms: {
        'tDiffuse': { value: null },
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
        uniform float contrast;
        varying vec2 vUv;

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            float luminance = dot(color.rgb, vec3(0.299, 0.587, 0.114));
            
            // Game Boy green palette
            vec3 color1 = vec3(0.06, 0.22, 0.06);  // Dark green
            vec3 color2 = vec3(0.18, 0.38, 0.18);  // Medium dark green
            vec3 color3 = vec3(0.42, 0.58, 0.42);  // Medium light green
            vec3 color4 = vec3(0.73, 0.83, 0.73);  // Light green
            
            luminance = ((luminance - 0.5) * contrast) + 0.5;
            
            vec3 finalColor;
            if (luminance < 0.25) finalColor = color1;
            else if (luminance < 0.5) finalColor = color2;
            else if (luminance < 0.75) finalColor = color3;
            else finalColor = color4;
            
            gl_FragColor = vec4(finalColor, color.a);
        }`
};

// Depth of Field Shader
export const DepthOfFieldShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'resolution': { value: new THREE.Vector2() },
        'focusDistance': { value: 0.5 },
        'focusRange': { value: 0.3 },
        'blurAmount': { value: 3.0 }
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
        uniform float focusDistance;
        uniform float focusRange;
        uniform float blurAmount;
        varying vec2 vUv;

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            
            // Simple depth approximation based on luminance and distance from center
            float depth = length(vUv - vec2(0.5)) * 2.0;
            float blur = abs(depth - focusDistance) / focusRange;
            blur = clamp(blur, 0.0, 1.0) * blurAmount;
            
            if (blur > 0.1) {
                vec2 texelSize = vec2(1.0) / resolution;
                vec4 blurColor = vec4(0.0);
                float total = 0.0;
                
                for (float x = -blur; x <= blur; x++) {
                    for (float y = -blur; y <= blur; y++) {
                        vec2 offset = vec2(x, y) * texelSize;
                        float weight = 1.0 - length(vec2(x, y)) / blur;
                        blurColor += texture2D(tDiffuse, vUv + offset) * weight;
                        total += weight;
                    }
                }
                
                color = blurColor / total;
            }
            
            gl_FragColor = color;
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