export function createLogger() {
    const debugLogElement = document.getElementById('debug-log');
    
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

    return { log };
}

export function setupAdminPanelToggle(logger) {
    const adminPanel = document.getElementById('admin-panel');
    
    window.addEventListener('keydown', (event) => {
        if (event.key === '`' || event.key === '~') {
            event.preventDefault();
            const isHidden = adminPanel.style.display === 'none';
            adminPanel.style.display = isHidden ? 'block' : 'none';
            logger.log(`Admin panel ${isHidden ? 'opened' : 'closed'}.`);
        }
    });
}

export function setupShaderControls(passes, logger) {
    const shaderSelect = document.getElementById('shader-select');
    const shaderOptionsContainer = document.getElementById('shader-options');

    const passMap = {
        none: null,
        toon: passes.toon,
        ascii: passes.ascii,
        sobel: passes.sobel,
        pixel: passes.pixel,
        nightvision: passes.nightvision,
        glitch: passes.glitch,
        filmgrain: passes.filmgrain,
        sepia: passes.sepia,
        crt: passes.crt,
        posterize: passes.posterize,
        invert: passes.invert,
        emboss: passes.emboss,
        crosshatch: passes.crosshatch,
        outline: passes.outline,
        thermal: passes.thermal,
        chromatic: passes.chromatic,
        mosaic: passes.mosaic,
        oilpainting: passes.oilpainting,
        colorshift: passes.colorshift,
        vignette: passes.vignette,
        matrix: passes.matrix,
        blur: passes.blur,
        sharpen: passes.sharpen,
        neon: passes.neon,
        watercolor: passes.watercolor,
        halftone: passes.halftone,
        fisheye: passes.fisheye,
        bloom: passes.bloom,
        gameboy: passes.gameboy,
        dof: passes.dof,
        wave: passes.wave
    };

    shaderSelect.addEventListener('change', (event) => {
        const selectedShader = event.target.value;

        // Disable all passes
        Object.values(passMap).forEach(pass => {
            if (pass) pass.enabled = false;
        });
        
        // Clear old options
        shaderOptionsContainer.innerHTML = '';

        // Enable the selected pass
        if (passMap[selectedShader]) {
            passMap[selectedShader].enabled = true;
            logger.log(`Enabled ${selectedShader} shader.`);
        } else {
            logger.log('Shaders disabled.');
        }

        // Add options for specific shaders
        if (selectedShader === 'ascii') {
            const sliderId = 'ascii-size-slider';
            const valueId = 'ascii-size-value';
            const initialValue = passes.ascii.uniforms['u_char_scale'].value;
            shaderOptionsContainer.innerHTML = `
                <label for="${sliderId}">Character Size:</label>
                <input type="range" id="${sliderId}" min="4" max="20" value="${initialValue}" style="width: 150px; vertical-align: middle;">
                <span id="${valueId}">${initialValue}</span>
            `;

            document.getElementById(sliderId).addEventListener('input', (e) => {
                const newSize = parseFloat(e.target.value);
                document.getElementById(valueId).textContent = newSize;
                passes.ascii.uniforms['u_char_scale'].value = newSize;
                logger.log(`ASCII character size set to ${newSize}.`);
            });
        }
        // Add options for pixel shader
        else if (selectedShader === 'pixel') {
            const sliderId = 'pixel-size-slider';
            const valueId = 'pixel-size-value';
            const initialValue = passes.pixel.uniforms['pixelSize'].value;
            shaderOptionsContainer.innerHTML = `
                <label for="${sliderId}">Pixel Size:</label>
                <input type="range" id="${sliderId}" min="2" max="32" step="1" value="${initialValue}" style="width: 150px; vertical-align: middle;">
                <span id="${valueId}">${initialValue}</span>
            `;
            document.getElementById(sliderId).addEventListener('input', (e) => {
                const newSize = parseFloat(e.target.value);
                document.getElementById(valueId).textContent = newSize;
                passes.pixel.uniforms['pixelSize'].value = newSize;
                logger.log(`Pixel size set to ${newSize}.`);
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
                passes.nightvision.uniforms['noiseAmount'].value = value;
            });
            document.getElementById('nv-scanline-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('nv-scanline-value').textContent = value.toFixed(2);
                passes.nightvision.uniforms['scanlineIntensity'].value = value;
            });
        }
        // Add options for glitch shader
        else if (selectedShader === 'glitch') {
            const sliderId = 'glitch-amount-slider';
            const valueId = 'glitch-amount-value';
            const initialValue = passes.glitch.uniforms['amount'].value;
            shaderOptionsContainer.innerHTML = `
                <label for="${sliderId}">Amount:</label>
                <input type="range" id="${sliderId}" min="0" max="0.3" step="0.01" value="${initialValue}" style="width: 150px; vertical-align: middle;">
                <span id="${valueId}">${initialValue.toFixed(2)}</span>
            `;
            document.getElementById(sliderId).addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById(valueId).textContent = value.toFixed(2);
                passes.glitch.uniforms['amount'].value = value;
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
                passes.filmgrain.uniforms['intensity'].value = value;
            });
            document.getElementById('grain-contrast-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('grain-contrast-value').textContent = value.toFixed(1);
                passes.filmgrain.uniforms['contrast'].value = value;
            });
        }
        // Add options for sepia shader
        else if (selectedShader === 'sepia') {
            const sliderId = 'sepia-amount-slider';
            const valueId = 'sepia-amount-value';
            const initialValue = passes.sepia.uniforms['amount'].value;
            shaderOptionsContainer.innerHTML = `
                <label for="${sliderId}">Amount:</label>
                <input type="range" id="${sliderId}" min="0" max="1" step="0.05" value="${initialValue}" style="width: 150px; vertical-align: middle;">
                <span id="${valueId}">${initialValue.toFixed(2)}</span>
            `;
            document.getElementById(sliderId).addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById(valueId).textContent = value.toFixed(2);
                passes.sepia.uniforms['amount'].value = value;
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
                passes.crt.uniforms['curvature'].value = value;
            });
            document.getElementById('crt-scanline-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('crt-scanline-value').textContent = value.toFixed(1);
                passes.crt.uniforms['scanlineOpacity'].value = value;
            });
        }
        // Add options for posterize shader
        else if (selectedShader === 'posterize') {
            const sliderId = 'posterize-levels-slider';
            const valueId = 'posterize-levels-value';
            const initialValue = passes.posterize.uniforms['levels'].value;
            shaderOptionsContainer.innerHTML = `
                <label for="${sliderId}">Color Levels:</label>
                <input type="range" id="${sliderId}" min="2" max="32" step="1" value="${initialValue}" style="width: 150px; vertical-align: middle;">
                <span id="${valueId}">${initialValue}</span>
            `;
            document.getElementById(sliderId).addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById(valueId).textContent = value;
                passes.posterize.uniforms['levels'].value = value;
            });
        }
        // Add options for emboss shader
        else if (selectedShader === 'emboss') {
            const sliderId = 'emboss-strength-slider';
            const valueId = 'emboss-strength-value';
            const initialValue = passes.emboss.uniforms['strength'].value;
            shaderOptionsContainer.innerHTML = `
                <label for="${sliderId}">Strength:</label>
                <input type="range" id="${sliderId}" min="0.1" max="3" step="0.1" value="${initialValue}" style="width: 150px; vertical-align: middle;">
                <span id="${valueId}">${initialValue.toFixed(1)}</span>
            `;
            document.getElementById(sliderId).addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById(valueId).textContent = value.toFixed(1);
                passes.emboss.uniforms['strength'].value = value;
            });
        }
        // Add options for cross hatch shader
        else if (selectedShader === 'crosshatch') {
            const sliderId = 'crosshatch-y-slider';
            const valueId = 'crosshatch-y-value';
            const initialValue = passes.crosshatch.uniforms['hatchingY'].value;
            shaderOptionsContainer.innerHTML = `
                <label for="${sliderId}">Hatching Offset:</label>
                <input type="range" id="${sliderId}" min="0" max="20" step="1" value="${initialValue}" style="width: 150px; vertical-align: middle;">
                <span id="${valueId}">${initialValue}</span>
            `;
            document.getElementById(sliderId).addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById(valueId).textContent = value;
                passes.crosshatch.uniforms['hatchingY'].value = value;
            });
        }
        // Add options for outline shader
        else if (selectedShader === 'outline') {
            shaderOptionsContainer.innerHTML = `
                <div>
                    <label for="outline-thickness-slider">Thickness:</label>
                    <input type="range" id="outline-thickness-slider" min="0.5" max="5" step="0.1" value="2" style="width: 150px; vertical-align: middle;">
                    <span id="outline-thickness-value">2.0</span>
                </div>
            `;
            document.getElementById('outline-thickness-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('outline-thickness-value').textContent = value.toFixed(1);
                passes.outline.uniforms['thickness'].value = value;
            });
        }
        // Add options for thermal shader
        else if (selectedShader === 'thermal') {
            const sliderId = 'thermal-intensity-slider';
            const valueId = 'thermal-intensity-value';
            const initialValue = passes.thermal.uniforms['intensity'].value;
            shaderOptionsContainer.innerHTML = `
                <label for="${sliderId}">Intensity:</label>
                <input type="range" id="${sliderId}" min="0.1" max="3" step="0.1" value="${initialValue}" style="width: 150px; vertical-align: middle;">
                <span id="${valueId}">${initialValue.toFixed(1)}</span>
            `;
            document.getElementById(sliderId).addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById(valueId).textContent = value.toFixed(1);
                passes.thermal.uniforms['intensity'].value = value;
            });
        }
        // Add options for chromatic aberration shader
        else if (selectedShader === 'chromatic') {
            const sliderId = 'chromatic-amount-slider';
            const valueId = 'chromatic-amount-value';
            const initialValue = passes.chromatic.uniforms['amount'].value;
            shaderOptionsContainer.innerHTML = `
                <label for="${sliderId}">Amount:</label>
                <input type="range" id="${sliderId}" min="0" max="0.02" step="0.001" value="${initialValue}" style="width: 150px; vertical-align: middle;">
                <span id="${valueId}">${initialValue.toFixed(3)}</span>
            `;
            document.getElementById(sliderId).addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById(valueId).textContent = value.toFixed(3);
                passes.chromatic.uniforms['amount'].value = value;
            });
        }
        // Add options for mosaic shader
        else if (selectedShader === 'mosaic') {
            const sliderId = 'mosaic-size-slider';
            const valueId = 'mosaic-size-value';
            const initialValue = passes.mosaic.uniforms['tileSize'].value;
            shaderOptionsContainer.innerHTML = `
                <label for="${sliderId}">Tile Size:</label>
                <input type="range" id="${sliderId}" min="5" max="100" step="1" value="${initialValue}" style="width: 150px; vertical-align: middle;">
                <span id="${valueId}">${initialValue}</span>
            `;
            document.getElementById(sliderId).addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById(valueId).textContent = value;
                passes.mosaic.uniforms['tileSize'].value = value;
            });
        }
        // Add options for oil painting shader
        else if (selectedShader === 'oilpainting') {
            const sliderId = 'oil-radius-slider';
            const valueId = 'oil-radius-value';
            const initialValue = passes.oilpainting.uniforms['radius'].value;
            shaderOptionsContainer.innerHTML = `
                <label for="${sliderId}">Brush Radius:</label>
                <input type="range" id="${sliderId}" min="1" max="10" step="1" value="${initialValue}" style="width: 150px; vertical-align: middle;">
                <span id="${valueId}">${initialValue}</span>
            `;
            document.getElementById(sliderId).addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById(valueId).textContent = value;
                passes.oilpainting.uniforms['radius'].value = value;
            });
        }
        // Add options for color shift shader
        else if (selectedShader === 'colorshift') {
            shaderOptionsContainer.innerHTML = `
                <div>
                    <label for="colorshift-speed-slider">Speed:</label>
                    <input type="range" id="colorshift-speed-slider" min="0.1" max="3" step="0.1" value="1" style="width: 150px; vertical-align: middle;">
                    <span id="colorshift-speed-value">1.0</span>
                </div>
                <div>
                    <label for="colorshift-amount-slider">Amount:</label>
                    <input type="range" id="colorshift-amount-slider" min="0" max="1" step="0.05" value="0.5" style="width: 150px; vertical-align: middle;">
                    <span id="colorshift-amount-value">0.5</span>
                </div>
            `;
            document.getElementById('colorshift-speed-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('colorshift-speed-value').textContent = value.toFixed(1);
                passes.colorshift.uniforms['speed'].value = value;
            });
            document.getElementById('colorshift-amount-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('colorshift-amount-value').textContent = value.toFixed(2);
                passes.colorshift.uniforms['amount'].value = value;
            });
        }
        // Add options for vignette shader
        else if (selectedShader === 'vignette') {
            shaderOptionsContainer.innerHTML = `
                <div>
                    <label for="vignette-darkness-slider">Darkness:</label>
                    <input type="range" id="vignette-darkness-slider" min="0.1" max="3" step="0.1" value="1" style="width: 150px; vertical-align: middle;">
                    <span id="vignette-darkness-value">1.0</span>
                </div>
                <div>
                    <label for="vignette-offset-slider">Size:</label>
                    <input type="range" id="vignette-offset-slider" min="0.1" max="2" step="0.1" value="1" style="width: 150px; vertical-align: middle;">
                    <span id="vignette-offset-value">1.0</span>
                </div>
            `;
            document.getElementById('vignette-darkness-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('vignette-darkness-value').textContent = value.toFixed(1);
                passes.vignette.uniforms['darkness'].value = value;
            });
            document.getElementById('vignette-offset-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('vignette-offset-value').textContent = value.toFixed(1);
                passes.vignette.uniforms['offset'].value = value;
            });
        }
        // Add options for matrix shader
        else if (selectedShader === 'matrix') {
            const sliderId = 'matrix-density-slider';
            const valueId = 'matrix-density-value';
            const initialValue = passes.matrix.uniforms['density'].value;
            shaderOptionsContainer.innerHTML = `
                <label for="${sliderId}">Rain Density:</label>
                <input type="range" id="${sliderId}" min="0" max="2" step="0.1" value="${initialValue}" style="width: 150px; vertical-align: middle;">
                <span id="${valueId}">${initialValue.toFixed(1)}</span>
            `;
            document.getElementById(sliderId).addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById(valueId).textContent = value.toFixed(1);
                passes.matrix.uniforms['density'].value = value;
            });
        }
        // Add options for blur shader
        else if (selectedShader === 'blur') {
            const sliderId = 'blur-amount-slider';
            const valueId = 'blur-amount-value';
            const initialValue = passes.blur.uniforms['blurAmount'].value;
            shaderOptionsContainer.innerHTML = `
                <label for="${sliderId}">Blur Amount:</label>
                <input type="range" id="${sliderId}" min="0.5" max="8" step="0.5" value="${initialValue}" style="width: 150px; vertical-align: middle;">
                <span id="${valueId}">${initialValue.toFixed(1)}</span>
            `;
            document.getElementById(sliderId).addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById(valueId).textContent = value.toFixed(1);
                passes.blur.uniforms['blurAmount'].value = value;
            });
        }
        // Add options for sharpen shader
        else if (selectedShader === 'sharpen') {
            const sliderId = 'sharpen-strength-slider';
            const valueId = 'sharpen-strength-value';
            const initialValue = passes.sharpen.uniforms['strength'].value;
            shaderOptionsContainer.innerHTML = `
                <label for="${sliderId}">Strength:</label>
                <input type="range" id="${sliderId}" min="0.1" max="3" step="0.1" value="${initialValue}" style="width: 150px; vertical-align: middle;">
                <span id="${valueId}">${initialValue.toFixed(1)}</span>
            `;
            document.getElementById(sliderId).addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById(valueId).textContent = value.toFixed(1);
                passes.sharpen.uniforms['strength'].value = value;
            });
        }
        // Add options for neon shader
        else if (selectedShader === 'neon') {
            shaderOptionsContainer.innerHTML = `
                <div>
                    <label for="neon-threshold-slider">Threshold:</label>
                    <input type="range" id="neon-threshold-slider" min="0.1" max="1" step="0.05" value="0.5" style="width: 150px; vertical-align: middle;">
                    <span id="neon-threshold-value">0.5</span>
                </div>
                <div>
                    <label for="neon-intensity-slider">Intensity:</label>
                    <input type="range" id="neon-intensity-slider" min="0.5" max="5" step="0.1" value="2" style="width: 150px; vertical-align: middle;">
                    <span id="neon-intensity-value">2.0</span>
                </div>
            `;
            document.getElementById('neon-threshold-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('neon-threshold-value').textContent = value.toFixed(2);
                passes.neon.uniforms['threshold'].value = value;
            });
            document.getElementById('neon-intensity-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('neon-intensity-value').textContent = value.toFixed(1);
                passes.neon.uniforms['intensity'].value = value;
            });
        }
        // Add options for watercolor shader
        else if (selectedShader === 'watercolor') {
            shaderOptionsContainer.innerHTML = `
                <div>
                    <label for="watercolor-paintiness-slider">Paintiness:</label>
                    <input type="range" id="watercolor-paintiness-slider" min="1" max="8" step="0.5" value="3" style="width: 150px; vertical-align: middle;">
                    <span id="watercolor-paintiness-value">3.0</span>
                </div>
                <div>
                    <label for="watercolor-colors-slider">Color Levels:</label>
                    <input type="range" id="watercolor-colors-slider" min="2" max="16" step="1" value="8" style="width: 150px; vertical-align: middle;">
                    <span id="watercolor-colors-value">8</span>
                </div>
            `;
            document.getElementById('watercolor-paintiness-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('watercolor-paintiness-value').textContent = value.toFixed(1);
                passes.watercolor.uniforms['paintiness'].value = value;
            });
            document.getElementById('watercolor-colors-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('watercolor-colors-value').textContent = value;
                passes.watercolor.uniforms['colorReduction'].value = value;
            });
        }
        // Add options for halftone shader
        else if (selectedShader === 'halftone') {
            shaderOptionsContainer.innerHTML = `
                <div>
                    <label for="halftone-size-slider">Dot Size:</label>
                    <input type="range" id="halftone-size-slider" min="2" max="16" step="0.5" value="4" style="width: 150px; vertical-align: middle;">
                    <span id="halftone-size-value">4.0</span>
                </div>
                <div>
                    <label for="halftone-angle-slider">Angle:</label>
                    <input type="range" id="halftone-angle-slider" min="0" max="6.28" step="0.1" value="0.785" style="width: 150px; vertical-align: middle;">
                    <span id="halftone-angle-value">0.8</span>
                </div>
            `;
            document.getElementById('halftone-size-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('halftone-size-value').textContent = value.toFixed(1);
                passes.halftone.uniforms['dotSize'].value = value;
            });
            document.getElementById('halftone-angle-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('halftone-angle-value').textContent = value.toFixed(1);
                passes.halftone.uniforms['angle'].value = value;
            });
        }
        // Add options for fisheye shader
        else if (selectedShader === 'fisheye') {
            shaderOptionsContainer.innerHTML = `
                <div>
                    <label for="fisheye-strength-slider">Strength:</label>
                    <input type="range" id="fisheye-strength-slider" min="0.1" max="2" step="0.1" value="0.5" style="width: 150px; vertical-align: middle;">
                    <span id="fisheye-strength-value">0.5</span>
                </div>
                <div>
                    <label for="fisheye-cylindrical-slider">Cylindrical:</label>
                    <input type="range" id="fisheye-cylindrical-slider" min="0" max="1" step="0.1" value="0" style="width: 150px; vertical-align: middle;">
                    <span id="fisheye-cylindrical-value">0.0</span>
                </div>
            `;
            document.getElementById('fisheye-strength-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('fisheye-strength-value').textContent = value.toFixed(1);
                passes.fisheye.uniforms['strength'].value = value;
            });
            document.getElementById('fisheye-cylindrical-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('fisheye-cylindrical-value').textContent = value.toFixed(1);
                passes.fisheye.uniforms['cylindrical'].value = value;
            });
        }
        // Add options for bloom shader
        else if (selectedShader === 'bloom') {
            shaderOptionsContainer.innerHTML = `
                <div>
                    <label for="bloom-threshold-slider">Threshold:</label>
                    <input type="range" id="bloom-threshold-slider" min="0.1" max="1" step="0.05" value="0.8" style="width: 150px; vertical-align: middle;">
                    <span id="bloom-threshold-value">0.8</span>
                </div>
                <div>
                    <label for="bloom-intensity-slider">Intensity:</label>
                    <input type="range" id="bloom-intensity-slider" min="0.5" max="4" step="0.1" value="1.5" style="width: 150px; vertical-align: middle;">
                    <span id="bloom-intensity-value">1.5</span>
                </div>
                <div>
                    <label for="bloom-radius-slider">Radius:</label>
                    <input type="range" id="bloom-radius-slider" min="1" max="8" step="0.5" value="3" style="width: 150px; vertical-align: middle;">
                    <span id="bloom-radius-value">3.0</span>
                </div>
            `;
            document.getElementById('bloom-threshold-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('bloom-threshold-value').textContent = value.toFixed(2);
                passes.bloom.uniforms['threshold'].value = value;
            });
            document.getElementById('bloom-intensity-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('bloom-intensity-value').textContent = value.toFixed(1);
                passes.bloom.uniforms['intensity'].value = value;
            });
            document.getElementById('bloom-radius-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('bloom-radius-value').textContent = value.toFixed(1);
                passes.bloom.uniforms['radius'].value = value;
            });
        }
        // Add options for game boy shader
        else if (selectedShader === 'gameboy') {
            const sliderId = 'gameboy-contrast-slider';
            const valueId = 'gameboy-contrast-value';
            const initialValue = passes.gameboy.uniforms['contrast'].value;
            shaderOptionsContainer.innerHTML = `
                <label for="${sliderId}">Contrast:</label>
                <input type="range" id="${sliderId}" min="0.5" max="3" step="0.1" value="${initialValue}" style="width: 150px; vertical-align: middle;">
                <span id="${valueId}">${initialValue.toFixed(1)}</span>
            `;
            document.getElementById(sliderId).addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById(valueId).textContent = value.toFixed(1);
                passes.gameboy.uniforms['contrast'].value = value;
            });
        }
        // Add options for depth of field shader
        else if (selectedShader === 'dof') {
            shaderOptionsContainer.innerHTML = `
                <div>
                    <label for="dof-focus-slider">Focus Distance:</label>
                    <input type="range" id="dof-focus-slider" min="0" max="1" step="0.05" value="0.5" style="width: 150px; vertical-align: middle;">
                    <span id="dof-focus-value">0.5</span>
                </div>
                <div>
                    <label for="dof-range-slider">Focus Range:</label>
                    <input type="range" id="dof-range-slider" min="0.1" max="1" step="0.05" value="0.3" style="width: 150px; vertical-align: middle;">
                    <span id="dof-range-value">0.3</span>
                </div>
                <div>
                    <label for="dof-blur-slider">Blur Amount:</label>
                    <input type="range" id="dof-blur-slider" min="1" max="8" step="0.5" value="3" style="width: 150px; vertical-align: middle;">
                    <span id="dof-blur-value">3.0</span>
                </div>
            `;
            document.getElementById('dof-focus-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('dof-focus-value').textContent = value.toFixed(2);
                passes.dof.uniforms['focusDistance'].value = value;
            });
            document.getElementById('dof-range-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('dof-range-value').textContent = value.toFixed(2);
                passes.dof.uniforms['focusRange'].value = value;
            });
            document.getElementById('dof-blur-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('dof-blur-value').textContent = value.toFixed(1);
                passes.dof.uniforms['blurAmount'].value = value;
            });
        }
        // Add options for wave shader
        else if (selectedShader === 'wave') {
            shaderOptionsContainer.innerHTML = `
                <div>
                    <label for="wave-frequency-slider">Frequency:</label>
                    <input type="range" id="wave-frequency-slider" min="5" max="50" step="1" value="10" style="width: 150px; vertical-align: middle;">
                    <span id="wave-frequency-value">10</span>
                </div>
                <div>
                    <label for="wave-amplitude-slider">Amplitude:</label>
                    <input type="range" id="wave-amplitude-slider" min="0.005" max="0.1" step="0.005" value="0.02" style="width: 150px; vertical-align: middle;">
                    <span id="wave-amplitude-value">0.02</span>
                </div>
                <div>
                    <label for="wave-speed-slider">Speed:</label>
                    <input type="range" id="wave-speed-slider" min="0.5" max="5" step="0.1" value="2" style="width: 150px; vertical-align: middle;">
                    <span id="wave-speed-value">2.0</span>
                </div>
            `;
            document.getElementById('wave-frequency-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('wave-frequency-value').textContent = value;
                passes.wave.uniforms['frequency'].value = value;
            });
            document.getElementById('wave-amplitude-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('wave-amplitude-value').textContent = value.toFixed(3);
                passes.wave.uniforms['amplitude'].value = value;
            });
            document.getElementById('wave-speed-slider').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                document.getElementById('wave-speed-value').textContent = value.toFixed(1);
                passes.wave.uniforms['speed'].value = value;
            });
        }
    });
}