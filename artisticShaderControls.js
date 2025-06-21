export function setupArtisticShaderControls(selectedShader, passes, shaderOptionsContainer, logger) {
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
    else if (selectedShader === 'sketch') {
        shaderOptionsContainer.innerHTML = `
            <div>
                <label for="sketch-intensity-slider">Intensity:</label>
                <input type="range" id="sketch-intensity-slider" min="0.1" max="5" step="0.1" value="1" style="width: 150px; vertical-align: middle;">
                <span id="sketch-intensity-value">1.0</span>
            </div>
            <div>
                <label for="sketch-width-slider">Line Width:</label>
                <input type="range" id="sketch-width-slider" min="0.5" max="3" step="0.1" value="1" style="width: 150px; vertical-align: middle;">
                <span id="sketch-width-value">1.0</span>
            </div>
        `;
        document.getElementById('sketch-intensity-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('sketch-intensity-value').textContent = value.toFixed(1);
            passes.sketch.uniforms['intensity'].value = value;
        });
        document.getElementById('sketch-width-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('sketch-width-value').textContent = value.toFixed(1);
            passes.sketch.uniforms['lineWidth'].value = value;
        });
    }
    else if (selectedShader === 'mirror') {
        shaderOptionsContainer.innerHTML = `
            <div>
                <label for="mirror-segments-slider">Segments:</label>
                <input type="range" id="mirror-segments-slider" min="3" max="12" step="1" value="6" style="width: 150px; vertical-align: middle;">
                <span id="mirror-segments-value">6</span>
            </div>
            <div>
                <label for="mirror-angle-slider">Angle:</label>
                <input type="range" id="mirror-angle-slider" min="0" max="6.28" step="0.1" value="0" style="width: 150px; vertical-align: middle;">
                <span id="mirror-angle-value">0.0</span>
            </div>
        `;
        document.getElementById('mirror-segments-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('mirror-segments-value').textContent = value;
            passes.mirror.uniforms['segments'].value = value;
        });
        document.getElementById('mirror-angle-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('mirror-angle-value').textContent = value.toFixed(1);
            passes.mirror.uniforms['angle'].value = value;
        });
    }
    else if (selectedShader === 'comicbook') {
        shaderOptionsContainer.innerHTML = `
            <div>
                <label for="comic-outline-slider">Outline Thickness:</label>
                <input type="range" id="comic-outline-slider" min="0.5" max="3" step="0.1" value="1.5" style="width: 150px; vertical-align: middle;">
                <span id="comic-outline-value">1.5</span>
            </div>
            <div>
                <label for="comic-levels-slider">Color Levels:</label>
                <input type="range" id="comic-levels-slider" min="3" max="16" step="1" value="8" style="width: 150px; vertical-align: middle;">
                <span id="comic-levels-value">8</span>
            </div>
        `;
        document.getElementById('comic-outline-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('comic-outline-value').textContent = value.toFixed(1);
            passes.comicbook.uniforms['outlineThickness'].value = value;
        });
        document.getElementById('comic-levels-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('comic-levels-value').textContent = value;
            passes.comicbook.uniforms['colorLevels'].value = value;
        });
    }
    else if (selectedShader === 'prism') {
        shaderOptionsContainer.innerHTML = `
            <div>
                <label for="prism-strength-slider">Strength:</label>
                <input type="range" id="prism-strength-slider" min="0" max="0.1" step="0.002" value="0.02" style="width: 150px; vertical-align: middle;">
                <span id="prism-strength-value">0.02</span>
            </div>
            <div>
                <label for="prism-angle-slider">Angle:</label>
                <input type="range" id="prism-angle-slider" min="0" max="6.28" step="0.1" value="0" style="width: 150px; vertical-align: middle;">
                <span id="prism-angle-value">0.0</span>
            </div>
            <div>
                <label for="prism-rainbow-slider">Rainbow:</label>
                <input type="range" id="prism-rainbow-slider" min="0" max="2" step="0.1" value="1" style="width: 150px; vertical-align: middle;">
                <span id="prism-rainbow-value">1.0</span>
            </div>
        `;
        document.getElementById('prism-strength-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('prism-strength-value').textContent = value.toFixed(3);
            passes.prism.uniforms['strength'].value = value;
        });
        document.getElementById('prism-angle-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('prism-angle-value').textContent = value.toFixed(1);
            passes.prism.uniforms['angle'].value = value;
        });
        document.getElementById('prism-rainbow-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('prism-rainbow-value').textContent = value.toFixed(1);
            passes.prism.uniforms['rainbow'].value = value;
        });
    }
    else {
        return false; // Shader not handled by this module
    }
    return true; // Shader was handled
}