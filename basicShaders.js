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

// Grayscale Shader
export const GrayscaleShader = {
    uniforms: {
        'tDiffuse': { value: null },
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
        uniform float intensity;
        varying vec2 vUv;

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            float gray = dot(color.rgb, vec3(0.299, 0.587, 0.114));
            vec3 grayscale = vec3(gray);
            
            gl_FragColor = vec4(mix(color.rgb, grayscale, intensity), color.a);
        }`
};

// Dithering Shader
export const DitheringShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'resolution': { value: new THREE.Vector2() },
        'levels': { value: 4.0 },
        'ditherStrength': { value: 0.5 }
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
        uniform float levels;
        uniform float ditherStrength;
        varying vec2 vUv;

        float random(vec2 st) {
            return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
        }

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            
            // Bayer dithering pattern
            vec2 coord = vUv * resolution;
            float dither = random(floor(coord / 2.0)) * ditherStrength;
            
            // Quantize colors
            color.r = floor((color.r + dither) * levels) / levels;
            color.g = floor((color.g + dither) * levels) / levels;
            color.b = floor((color.b + dither) * levels) / levels;
            
            gl_FragColor = color;
        }`
};

// Noise Shader
export const NoiseShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'time': { value: 0.0 },
        'amount': { value: 0.1 },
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
        uniform float amount;
        uniform float speed;
        varying vec2 vUv;

        float random(vec2 st) {
            return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
        }

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            
            float noise = random(vUv * time * speed) * amount;
            color.rgb += vec3(noise);
            
            gl_FragColor = clamp(color, 0.0, 1.0);
        }`
};

// Contrast Shader
export const ContrastShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'contrast': { value: 1.0 }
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
            color.rgb = ((color.rgb - 0.5) * contrast) + 0.5;
            gl_FragColor = clamp(color, 0.0, 1.0);
        }`
};

// Brightness Shader
export const BrightnessShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'brightness': { value: 0.0 }
    },
    vertexShader: /* glsl */`
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,
    fragmentShader: /* glsl */`
        uniform sampler2D tDiffuse;
        uniform float brightness;
        varying vec2 vUv;

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            color.rgb += brightness;
            gl_FragColor = clamp(color, 0.0, 1.0);
        }`
};

// Saturation Shader
export const SaturationShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'saturation': { value: 1.0 }
    },
    vertexShader: /* glsl */`
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,
    fragmentShader: /* glsl */`
        uniform sampler2D tDiffuse;
        uniform float saturation;
        varying vec2 vUv;

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            float luminance = dot(color.rgb, vec3(0.299, 0.587, 0.114));
            vec3 grayscale = vec3(luminance);
            color.rgb = mix(grayscale, color.rgb, saturation);
            gl_FragColor = color;
        }`
};

// Quantization Shader (Enhanced)
export const QuantizationShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'levels': { value: 16.0 },
        'gamma': { value: 2.2 }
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
        uniform float gamma;
        varying vec2 vUv;

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            
            // Apply gamma correction
            color.rgb = pow(color.rgb, vec3(1.0 / gamma));
            
            // Quantize
            color.r = floor(color.r * levels) / levels;
            color.g = floor(color.g * levels) / levels;
            color.b = floor(color.b * levels) / levels;
            
            // Apply reverse gamma
            color.rgb = pow(color.rgb, vec3(gamma));
            
            gl_FragColor = color;
        }`
};

// Frosted Glass Shader
export const FrostedGlassShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'resolution': { value: new THREE.Vector2() },
        'distortion': { value: 2.0 },
        'blur': { value: 1.5 }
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
        uniform float distortion;
        uniform float blur;
        varying vec2 vUv;

        float random(vec2 st) {
            return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
        }

        void main() {
            vec2 texelSize = vec2(1.0) / resolution;
            
            // Create frosted glass distortion
            vec2 noise = vec2(
                random(vUv * 100.0) - 0.5,
                random(vUv * 100.0 + 1.0) - 0.5
            ) * distortion * texelSize;
            
            vec2 distortedUV = vUv + noise;
            
            // Sample with blur
            vec4 color = vec4(0.0);
            float totalWeight = 0.0;
            
            for (float x = -blur; x <= blur; x++) {
                for (float y = -blur; y <= blur; y++) {
                    vec2 offset = vec2(x, y) * texelSize;
                    float weight = 1.0 - length(vec2(x, y)) / blur;
                    color += texture2D(tDiffuse, distortedUV + offset) * weight;
                    totalWeight += weight;
                }
            }
            
            gl_FragColor = color / totalWeight;
        }`
};