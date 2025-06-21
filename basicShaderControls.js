export function setupBasicShaderControls(selectedShader, passes, shaderOptionsContainer, logger) {
    if (selectedShader === 'pixel') {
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
    else if (selectedShader === 'grayscale') {
        const sliderId = 'grayscale-intensity-slider';
        const valueId = 'grayscale-intensity-value';
        const initialValue = passes.grayscale.uniforms['intensity'].value;
        shaderOptionsContainer.innerHTML = `
            <label for="${sliderId}">Intensity:</label>
            <input type="range" id="${sliderId}" min="0" max="1" step="0.05" value="${initialValue}" style="width: 150px; vertical-align: middle;">
            <span id="${valueId}">${initialValue.toFixed(2)}</span>
        `;
        document.getElementById(sliderId).addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById(valueId).textContent = value.toFixed(2);
            passes.grayscale.uniforms['intensity'].value = value;
        });
    }
    else if (selectedShader === 'dithering') {
        shaderOptionsContainer.innerHTML = `
            <div>
                <label for="dithering-levels-slider">Levels:</label>
                <input type="range" id="dithering-levels-slider" min="2" max="16" step="1" value="4" style="width: 150px; vertical-align: middle;">
                <span id="dithering-levels-value">4</span>
            </div>
            <div>
                <label for="dithering-strength-slider">Strength:</label>
                <input type="range" id="dithering-strength-slider" min="0" max="1" step="0.05" value="0.5" style="width: 150px; vertical-align: middle;">
                <span id="dithering-strength-value">0.5</span>
            </div>
        `;
        document.getElementById('dithering-levels-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('dithering-levels-value').textContent = value;
            passes.dithering.uniforms['levels'].value = value;
        });
        document.getElementById('dithering-strength-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('dithering-strength-value').textContent = value.toFixed(2);
            passes.dithering.uniforms['ditherStrength'].value = value;
        });
    }
    else if (selectedShader === 'noise') {
        shaderOptionsContainer.innerHTML = `
            <div>
                <label for="noise-amount-slider">Amount:</label>
                <input type="range" id="noise-amount-slider" min="0" max="0.5" step="0.01" value="0.1" style="width: 150px; vertical-align: middle;">
                <span id="noise-amount-value">0.1</span>
            </div>
            <div>
                <label for="noise-speed-slider">Speed:</label>
                <input type="range" id="noise-speed-slider" min="0.1" max="3" step="0.1" value="1" style="width: 150px; vertical-align: middle;">
                <span id="noise-speed-value">1.0</span>
            </div>
        `;
        document.getElementById('noise-amount-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('noise-amount-value').textContent = value.toFixed(2);
            passes.noise.uniforms['amount'].value = value;
        });
        document.getElementById('noise-speed-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('noise-speed-value').textContent = value.toFixed(1);
            passes.noise.uniforms['speed'].value = value;
        });
    }
    else if (selectedShader === 'saturation') {
        const sliderId = 'saturation-saturation-slider';
        const valueId = 'saturation-saturation-value';
        const initialValue = passes.saturation.uniforms['saturation'].value;
        shaderOptionsContainer.innerHTML = `
            <label for="${sliderId}">Saturation:</label>
            <input type="range" id="${sliderId}" min="0" max="3" step="0.05" value="${initialValue}" style="width: 150px; vertical-align: middle;">
            <span id="${valueId}">${initialValue.toFixed(2)}</span>
        `;
        document.getElementById(sliderId).addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById(valueId).textContent = value.toFixed(2);
            passes.saturation.uniforms['saturation'].value = value;
        });
    }
    else if (selectedShader === 'quantization') {
        shaderOptionsContainer.innerHTML = `
            <div>
                <label for="quantization-levels-slider">Levels:</label>
                <input type="range" id="quantization-levels-slider" min="2" max="64" step="1" value="16" style="width: 150px; vertical-align: middle;">
                <span id="quantization-levels-value">16</span>
            </div>
            <div>
                <label for="quantization-gamma-slider">Gamma:</label>
                <input type="range" id="quantization-gamma-slider" min="1" max="4" step="0.1" value="2.2" style="width: 150px; vertical-align: middle;">
                <span id="quantization-gamma-value">2.2</span>
            </div>
        `;
        document.getElementById('quantization-levels-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('quantization-levels-value').textContent = value;
            passes.quantization.uniforms['levels'].value = value;
        });
        document.getElementById('quantization-gamma-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('quantization-gamma-value').textContent = value.toFixed(1);
            passes.quantization.uniforms['gamma'].value = value;
        });
    }
    else if (selectedShader === 'frostedglass') {
        shaderOptionsContainer.innerHTML = `
            <div>
                <label for="frosted-distortion-slider">Distortion:</label>
                <input type="range" id="frosted-distortion-slider" min="0.5" max="8" step="0.1" value="2" style="width: 150px; vertical-align: middle;">
                <span id="frosted-distortion-value">2.0</span>
            </div>
            <div>
                <label for="frosted-blur-slider">Blur:</label>
                <input type="range" id="frosted-blur-slider" min="0.5" max="4" step="0.1" value="1.5" style="width: 150px; vertical-align: middle;">
                <span id="frosted-blur-value">1.5</span>
            </div>
        `;
        document.getElementById('frosted-distortion-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('frosted-distortion-value').textContent = value.toFixed(1);
            passes.frostedglass.uniforms['distortion'].value = value;
        });
        document.getElementById('frosted-blur-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('frosted-blur-value').textContent = value.toFixed(1);
            passes.frostedglass.uniforms['blur'].value = value;
        });
    }
    else {
        return false; // Shader not handled by this module
    }
    return true; // Shader was handled
}