export function setupEffectShaderControls(selectedShader, passes, shaderOptionsContainer, logger) {
    if (selectedShader === 'nightvision') {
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
    else if (selectedShader === 'radar') {
        const sliderId = 'radar-fade-slider';
        const valueId = 'radar-fade-value';
        const initialValue = passes.radar.uniforms['fadeDistance'].value;
        shaderOptionsContainer.innerHTML = `
            <label for="${sliderId}">Fade Distance:</label>
            <input type="range" id="${sliderId}" min="0.1" max="1" step="0.05" value="${initialValue}" style="width: 150px; vertical-align: middle;">
            <span id="${valueId}">${initialValue.toFixed(2)}</span>
        `;
        document.getElementById(sliderId).addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById(valueId).textContent = value.toFixed(2);
            passes.radar.uniforms['fadeDistance'].value = value;
        });
    }
    else if (selectedShader === 'hologram') {
        shaderOptionsContainer.innerHTML = `
            <div>
                <label for="hologram-glitch-slider">Glitch Amount:</label>
                <input type="range" id="hologram-glitch-slider" min="0" max="0.5" step="0.01" value="0.1" style="width: 150px; vertical-align: middle;">
                <span id="hologram-glitch-value">0.1</span>
            </div>
            <div>
                <label for="hologram-scanline-slider">Scanline Speed:</label>
                <input type="range" id="hologram-scanline-slider" min="5" max="30" step="1" value="10" style="width: 150px; vertical-align: middle;">
                <span id="hologram-scanline-value">10</span>
            </div>
        `;
        document.getElementById('hologram-glitch-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('hologram-glitch-value').textContent = value.toFixed(2);
            passes.hologram.uniforms['glitchAmount'].value = value;
        });
        document.getElementById('hologram-scanline-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('hologram-scanline-value').textContent = value;
            passes.hologram.uniforms['scanlineSpeed'].value = value;
        });
    }
    else if (selectedShader === 'plasma') {
        shaderOptionsContainer.innerHTML = `
            <div>
                <label for="plasma-intensity-slider">Intensity:</label>
                <input type="range" id="plasma-intensity-slider" min="0" max="2" step="0.1" value="1" style="width: 150px; vertical-align: middle;">
                <span id="plasma-intensity-value">1.0</span>
            </div>
            <div>
                <label for="plasma-speed-slider">Speed:</label>
                <input type="range" id="plasma-speed-slider" min="0.1" max="3" step="0.1" value="1" style="width: 150px; vertical-align: middle;">
                <span id="plasma-speed-value">1.0</span>
            </div>
        `;
        document.getElementById('plasma-intensity-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('plasma-intensity-value').textContent = value.toFixed(1);
            passes.plasma.uniforms['intensity'].value = value;
        });
        document.getElementById('plasma-speed-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('plasma-speed-value').textContent = value.toFixed(1);
            passes.plasma.uniforms['speed'].value = value;
        });
    }
    else if (selectedShader === 'psychedelic') {
        shaderOptionsContainer.innerHTML = `
            <div>
                <label for="psychedelic-intensity-slider">Intensity:</label>
                <input type="range" id="psychedelic-intensity-slider" min="0" max="2" step="0.1" value="1" style="width: 150px; vertical-align: middle;">
                <span id="psychedelic-intensity-value">1.0</span>
            </div>
            <div>
                <label for="psychedelic-wave-slider">Wave Amount:</label>
                <input type="range" id="psychedelic-wave-slider" min="0" max="0.1" step="0.005" value="0.02" style="width: 150px; vertical-align: middle;">
                <span id="psychedelic-wave-value">0.02</span>
            </div>
        `;
        document.getElementById('psychedelic-intensity-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('psychedelic-intensity-value').textContent = value.toFixed(1);
            passes.psychedelic.uniforms['intensity'].value = value;
        });
        document.getElementById('psychedelic-wave-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('psychedelic-wave-value').textContent = value.toFixed(3);
            passes.psychedelic.uniforms['waveAmount'].value = value;
        });
    }
    else if (selectedShader === 'vintage') {
        shaderOptionsContainer.innerHTML = `
            <div>
                <label for="vintage-noise-slider">Noise Amount:</label>
                <input type="range" id="vintage-noise-slider" min="0" max="0.5" step="0.01" value="0.1" style="width: 150px; vertical-align: middle;">
                <span id="vintage-noise-value">0.1</span>
            </div>
            <div>
                <label for="vintage-vignette-slider">Vignette Strength:</label>
                <input type="range" id="vintage-vignette-slider" min="0" max="2" step="0.1" value="0.5" style="width: 150px; vertical-align: middle;">
                <span id="vintage-vignette-value">0.5</span>
            </div>
        `;
        document.getElementById('vintage-noise-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('vintage-noise-value').textContent = value.toFixed(2);
            passes.vintage.uniforms['noiseAmount'].value = value;
        });
        document.getElementById('vintage-vignette-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('vintage-vignette-value').textContent = value.toFixed(1);
            passes.vintage.uniforms['vignetteStrength'].value = value;
        });
    }
    else {
        return false; // Shader not handled by this module
    }
    return true; // Shader was handled
}