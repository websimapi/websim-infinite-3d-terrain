import * as THREE from 'three';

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

// X-Ray Shader
export const XRayShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'intensity': { value: 1.0 },
        'color': { value: new THREE.Color(0x00ff00) }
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
        uniform vec3 color;
        varying vec2 vUv;

        void main() {
            vec4 original = texture2D(tDiffuse, vUv);
            float luminance = dot(original.rgb, vec3(0.299, 0.587, 0.114));
            
            // Invert and apply X-ray effect
            float xray = 1.0 - luminance;
            vec3 xrayColor = color * xray * intensity;
            
            gl_FragColor = vec4(xrayColor, original.a);
        }`
};

// Laplacian Edge Detection Shader
export const LaplacianShader = {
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
            vec2 texel = vec2(1.0) / resolution;
            
            vec4 center = texture2D(tDiffuse, vUv);
            vec4 up = texture2D(tDiffuse, vUv + vec2(0.0, texel.y));
            vec4 down = texture2D(tDiffuse, vUv - vec2(0.0, texel.y));
            vec4 left = texture2D(tDiffuse, vUv - vec2(texel.x, 0.0));
            vec4 right = texture2D(tDiffuse, vUv + vec2(texel.x, 0.0));
            
            // Laplacian kernel: -4 center + 1 each neighbor
            vec4 laplacian = -4.0 * center + up + down + left + right;
            laplacian *= strength;
            
            gl_FragColor = vec4(vec3(length(laplacian.rgb)), center.a);
        }`
};

// High Pass Filter Shader
export const HighPassShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'resolution': { value: new THREE.Vector2() },
        'cutoff': { value: 0.5 }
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
        uniform float cutoff;
        varying vec2 vUv;

        void main() {
            vec2 texel = vec2(1.0) / resolution;
            
            vec4 color = texture2D(tDiffuse, vUv);
            
            // Simple blur for low-pass
            vec4 blur = vec4(0.0);
            for (float x = -2.0; x <= 2.0; x++) {
                for (float y = -2.0; y <= 2.0; y++) {
                    blur += texture2D(tDiffuse, vUv + vec2(x, y) * texel);
                }
            }
            blur /= 25.0;
            
            // High-pass = original - low-pass
            vec4 highpass = color - blur;
            highpass.rgb = (highpass.rgb + 0.5) * cutoff;
            
            gl_FragColor = clamp(highpass, 0.0, 1.0);
        }`
};

// Infrared Shader
export const InfraredShader = {
    uniforms: {
        'tDiffuse': { value: null },
        'intensity': { value: 1.0 },
        'temperature': { value: 300.0 },
        'contrast': { value: 1.5 }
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
        uniform float temperature;
        uniform float contrast;
        varying vec2 vUv;

        vec3 blackbody(float temp) {
            // Simplified blackbody radiation color approximation
            temp = clamp(temp, 1000.0, 12000.0);
            float x = temp / 1000.0;
            
            vec3 color;
            if (x < 6.6) {
                color.r = 1.0;
                color.g = clamp(0.39 * log(x) - 0.63, 0.0, 1.0);
            } else {
                color.r = clamp(1.29 * pow(x, -0.1332) - 0.29, 0.0, 1.0);
                color.g = clamp(1.29 * pow(x, -0.0755) - 0.29, 0.0, 1.0);
            }
            
            if (x >= 2.0) {
                color.b = 1.0;
            } else if (x >= 1.5) {
                color.b = clamp(0.543 * log(x - 0.5) + 0.17, 0.0, 1.0);
            } else {
                color.b = 0.0;
            }
            
            return color;
        }

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            float luminance = dot(color.rgb, vec3(0.299, 0.587, 0.114));
            
            // Map luminance to temperature
            float temp = temperature + (luminance * 4000.0 * intensity);
            temp = ((temp - temperature) * contrast) + temperature;
            
            vec3 infrared = blackbody(temp);
            
            gl_FragColor = vec4(infrared, color.a);
        }`
};