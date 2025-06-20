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
    else {
        return false; // Shader not handled by this module
    }
    return true; // Shader was handled
}