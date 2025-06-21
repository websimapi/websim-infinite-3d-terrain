import * as THREE from 'three';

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

// Sketch Shader
export const SketchShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'resolution': { value: new THREE.Vector2() },
        'intensity': { value: 1.0 },
        'lineWidth': { value: 1.0 }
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
        uniform float intensity;
        uniform float lineWidth;
        varying vec2 vUv;

        void main() {
            vec2 texel = vec2(1.0 / resolution.x, 1.0 / resolution.y) * lineWidth;
            
            vec4 color = texture2D(tDiffuse, vUv);
            
            // Sample surrounding pixels
            vec4 up = texture2D(tDiffuse, vUv + vec2(0.0, texel.y));
            vec4 down = texture2D(tDiffuse, vUv - vec2(0.0, texel.y));
            vec4 left = texture2D(tDiffuse, vUv - vec2(texel.x, 0.0));
            vec4 right = texture2D(tDiffuse, vUv + vec2(texel.x, 0.0));
            
            // Calculate edges
            vec4 edge = abs(up - down) + abs(left - right);
            float edgeStrength = dot(edge.rgb, vec3(0.299, 0.587, 0.114));
            
            // Create sketch effect
            vec3 sketch = vec3(1.0 - edgeStrength * intensity);
            
            gl_FragColor = vec4(sketch, color.a);
        }`
};

// Mirror/Kaleidoscope Shader
export const MirrorShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'segments': { value: 6.0 },
        'angle': { value: 0.0 }
    },
    vertexShader: /* glsl */`
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,
    fragmentShader: /* glsl */`
        uniform sampler2D tDiffuse;
        uniform float segments;
        uniform float angle;
        varying vec2 vUv;

        void main() {
            vec2 center = vec2(0.5, 0.5);
            vec2 coord = vUv - center;
            
            float radius = length(coord);
            float theta = atan(coord.y, coord.x) + angle;
            
            // Create kaleidoscope effect
            theta = mod(theta, 6.28318 / segments);
            if (mod(floor(theta / (6.28318 / segments)), 2.0) == 1.0) {
                theta = (6.28318 / segments) - theta;
            }
            
            vec2 newCoord = vec2(cos(theta), sin(theta)) * radius + center;
            
            gl_FragColor = texture2D(tDiffuse, newCoord);
        }`
};

// Pencil Sketch Shader
export const PencilSketchShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'resolution': { value: new THREE.Vector2() },
        'intensity': { value: 1.0 },
        'texture': { value: 0.5 }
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
        uniform float intensity;
        uniform float texture;
        varying vec2 vUv;

        float random(vec2 st) {
            return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
        }

        void main() {
            vec2 texel = vec2(1.0) / resolution;
            
            vec4 color = texture2D(tDiffuse, vUv);
            float luminance = dot(color.rgb, vec3(0.299, 0.587, 0.114));
            
            // Edge detection
            vec4 up = texture2D(tDiffuse, vUv + vec2(0.0, texel.y));
            vec4 down = texture2D(tDiffuse, vUv - vec2(0.0, texel.y));
            vec4 left = texture2D(tDiffuse, vUv - vec2(texel.x, 0.0));
            vec4 right = texture2D(tDiffuse, vUv + vec2(texel.x, 0.0));
            
            float edge = length(up.rgb - color.rgb) + length(down.rgb - color.rgb) + 
                        length(left.rgb - color.rgb) + length(right.rgb - color.rgb);
            
            // Paper texture
            float paper = random(vUv * 100.0) * texture;
            
            float pencil = 1.0 - (edge * intensity + paper);
            pencil = smoothstep(0.3, 0.8, pencil);
            
            gl_FragColor = vec4(vec3(pencil), color.a);
        }`
};

// Charcoal Shader
export const CharcoalShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'resolution': { value: new THREE.Vector2() },
        'darkness': { value: 1.5 },
        'roughness': { value: 0.3 }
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
        uniform float darkness;
        uniform float roughness;
        varying vec2 vUv;

        float random(vec2 st) {
            return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
        }

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            float luminance = dot(color.rgb, vec3(0.299, 0.587, 0.114));
            
            // Invert and darken
            float charcoal = 1.0 - pow(luminance, darkness);
            
            // Add texture
            float noise = random(vUv * 200.0) * roughness;
            charcoal = mix(charcoal, charcoal * noise, 0.5);
            
            gl_FragColor = vec4(vec3(charcoal), color.a);
        }`
};

// Stained Glass Shader
export const StainedGlassShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'resolution': { value: new THREE.Vector2() },
        'cellSize': { value: 20.0 },
        'lineWidth': { value: 2.0 }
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
        uniform float cellSize;
        uniform float lineWidth;
        varying vec2 vUv;

        void main() {
            vec2 cell = floor(vUv * resolution / cellSize);
            vec2 cellCenter = (cell + 0.5) * cellSize / resolution;
            
            vec4 color = texture2D(tDiffuse, cellCenter);
            
            // Create cell boundaries
            vec2 cellUV = mod(vUv * resolution, cellSize);
            float border = min(min(cellUV.x, cellSize - cellUV.x), min(cellUV.y, cellSize - cellUV.y));
            
            if (border < lineWidth) {
                color.rgb *= 0.3; // Darken borders
            } else {
                color.rgb = pow(color.rgb, vec3(0.8)); // Enhance saturation
            }
            
            gl_FragColor = color;
        }`
};

// Comic Book Shader
export const ComicBookShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'resolution': { value: new THREE.Vector2() },
        'outlineThickness': { value: 1.5 },
        'colorLevels': { value: 8.0 }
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
        uniform float outlineThickness;
        uniform float colorLevels;
        varying vec2 vUv;

        void main() {
            vec2 texel = vec2(1.0) / resolution * outlineThickness;
            
            vec4 color = texture2D(tDiffuse, vUv);
            
            // Edge detection for outlines
            vec4 up = texture2D(tDiffuse, vUv + vec2(0.0, texel.y));
            vec4 down = texture2D(tDiffuse, vUv - vec2(0.0, texel.y));
            vec4 left = texture2D(tDiffuse, vUv - vec2(texel.x, 0.0));
            vec4 right = texture2D(tDiffuse, vUv + vec2(texel.x, 0.0));
            
            float edge = length(up.rgb - down.rgb) + length(left.rgb - right.rgb);
            edge = smoothstep(0.1, 0.3, edge);
            
            // Posterize colors for comic book effect
            color.r = floor(color.r * colorLevels) / colorLevels;
            color.g = floor(color.g * colorLevels) / colorLevels;
            color.b = floor(color.b * colorLevels) / colorLevels;
            
            // Apply black outlines
            color.rgb = mix(color.rgb, vec3(0.0), edge);
            
            gl_FragColor = color;
        }`
};

// Prism Shader
export const PrismShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'strength': { value: 0.02 },
        'angle': { value: 0.0 },
        'rainbow': { value: 1.0 }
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
        uniform float angle;
        uniform float rainbow;
        varying vec2 vUv;

        vec3 hsv2rgb(vec3 c) {
            vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
            vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
            return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
        }

        void main() {
            vec2 center = vec2(0.5, 0.5);
            vec2 coord = vUv - center;
            
            // Rotate coordinates
            float cosA = cos(angle);
            float sinA = sin(angle);
            coord = vec2(coord.x * cosA - coord.y * sinA, coord.x * sinA + coord.y * cosA);
            
            // Prism dispersion effect
            float r = texture2D(tDiffuse, vUv + coord * strength * 1.0).r;
            float g = texture2D(tDiffuse, vUv + coord * strength * 0.5).g;
            float b = texture2D(tDiffuse, vUv + coord * strength * 0.0).b;
            
            vec3 dispersed = vec3(r, g, b);
            
            // Add rainbow effect based on position
            if (rainbow > 0.0) {
                float hue = length(coord) * 2.0;
                vec3 rainbowColor = hsv2rgb(vec3(hue, 1.0, 1.0));
                dispersed = mix(dispersed, rainbowColor * dispersed, rainbow * 0.3);
            }
            
            gl_FragColor = vec4(dispersed, 1.0);
        }`
};