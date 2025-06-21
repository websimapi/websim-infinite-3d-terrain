export function setupFilmEffectShaderControls(selectedShader, passes, shaderOptionsContainer, logger) {
    if (selectedShader === 'filmgrain') {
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
    else {
        return false; // Shader not handled by this module
    }
    return true; // Shader was handled
}