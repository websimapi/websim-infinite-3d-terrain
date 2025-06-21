export function setupVisualEffectShaderControls(selectedShader, passes, shaderOptionsContainer, logger) {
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
    else if (selectedShader === 'cyberpunk') {
        shaderOptionsContainer.innerHTML = `
            <div>
                <label for="cyberpunk-glitch-slider">Glitch Amount:</label>
                <input type="range" id="cyberpunk-glitch-slider" min="0" max="0.5" step="0.01" value="0.1" style="width: 150px; vertical-align: middle;">
                <span id="cyberpunk-glitch-value">0.1</span>
            </div>
            <div>
                <label for="cyberpunk-neon-slider">Neon Intensity:</label>
                <input type="range" id="cyberpunk-neon-slider" min="0.5" max="3" step="0.1" value="1.5" style="width: 150px; vertical-align: middle;">
                <span id="cyberpunk-neon-value">1.5</span>
            </div>
            <div>
                <label for="cyberpunk-scanline-slider">Scanline Speed:</label>
                <input type="range" id="cyberpunk-scanline-slider" min="0.5" max="5" step="0.1" value="2" style="width: 150px; vertical-align: middle;">
                <span id="cyberpunk-scanline-value">2.0</span>
            </div>
        `;
        document.getElementById('cyberpunk-glitch-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('cyberpunk-glitch-value').textContent = value.toFixed(2);
            passes.cyberpunk.uniforms['glitchAmount'].value = value;
        });
        document.getElementById('cyberpunk-neon-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('cyberpunk-neon-value').textContent = value.toFixed(1);
            passes.cyberpunk.uniforms['neonIntensity'].value = value;
        });
        document.getElementById('cyberpunk-scanline-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('cyberpunk-scanline-value').textContent = value.toFixed(1);
            passes.cyberpunk.uniforms['scanlineSpeed'].value = value;
        });
    }
    else if (selectedShader === 'digitalrain') {
        shaderOptionsContainer.innerHTML = `
            <div>
                <label for="digitalrain-density-slider">Density:</label>
                <input type="range" id="digitalrain-density-slider" min="0" max="2" step="0.1" value="0.7" style="width: 150px; vertical-align: middle;">
                <span id="digitalrain-density-value">0.7</span>
            </div>
            <div>
                <label for="digitalrain-speed-slider">Speed:</label>
                <input type="range" id="digitalrain-speed-slider" min="1" max="8" step="0.5" value="3" style="width: 150px; vertical-align: middle;">
                <span id="digitalrain-speed-value">3.0</span>
            </div>
        `;
        document.getElementById('digitalrain-density-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('digitalrain-density-value').textContent = value.toFixed(1);
            passes.digitalrain.uniforms['density'].value = value;
        });
        document.getElementById('digitalrain-speed-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('digitalrain-speed-value').textContent = value.toFixed(1);
            passes.digitalrain.uniforms['speed'].value = value;
        });
    }
    else {
        return false; // Shader not handled by this module
    }
    return true; // Shader was handled
}