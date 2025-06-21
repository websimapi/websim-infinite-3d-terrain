export function setupTechnicalShaderControls(selectedShader, passes, shaderOptionsContainer, logger) {
    if (selectedShader === 'emboss') {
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
    else if (selectedShader === 'xray') {
        const sliderId = 'xray-intensity-slider';
        const valueId = 'xray-intensity-value';
        const initialValue = passes.xray.uniforms['intensity'].value;
        shaderOptionsContainer.innerHTML = `
            <label for="${sliderId}">Intensity:</label>
            <input type="range" id="${sliderId}" min="0.1" max="3" step="0.1" value="${initialValue}" style="width: 150px; vertical-align: middle;">
            <span id="${valueId}">${initialValue.toFixed(1)}</span>
        `;
        document.getElementById(sliderId).addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById(valueId).textContent = value.toFixed(1);
            passes.xray.uniforms['intensity'].value = value;
        });
    }
    else if (selectedShader === 'infrared') {
        shaderOptionsContainer.innerHTML = `
            <div>
                <label for="infrared-intensity-slider">Intensity:</label>
                <input type="range" id="infrared-intensity-slider" min="0.1" max="3" step="0.1" value="1" style="width: 150px; vertical-align: middle;">
                <span id="infrared-intensity-value">1.0</span>
            </div>
            <div>
                <label for="infrared-temp-slider">Base Temperature:</label>
                <input type="range" id="infrared-temp-slider" min="100" max="1000" step="10" value="300" style="width: 150px; vertical-align: middle;">
                <span id="infrared-temp-value">300</span>
            </div>
            <div>
                <label for="infrared-contrast-slider">Contrast:</label>
                <input type="range" id="infrared-contrast-slider" min="0.5" max="3" step="0.1" value="1.5" style="width: 150px; vertical-align: middle;">
                <span id="infrared-contrast-value">1.5</span>
            </div>
        `;
        document.getElementById('infrared-intensity-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('infrared-intensity-value').textContent = value.toFixed(1);
            passes.infrared.uniforms['intensity'].value = value;
        });
        document.getElementById('infrared-temp-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('infrared-temp-value').textContent = value;
            passes.infrared.uniforms['temperature'].value = value;
        });
        document.getElementById('infrared-contrast-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('infrared-contrast-value').textContent = value.toFixed(1);
            passes.infrared.uniforms['contrast'].value = value;
        });
    }
    else {
        return false; // Shader not handled by this module
    }
    return true; // Shader was handled
}