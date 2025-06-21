export function setupDistortionShaderControls(selectedShader, passes, shaderOptionsContainer, logger) {
    if (selectedShader === 'glitch') {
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
    else if (selectedShader === 'swirl') {
        shaderOptionsContainer.innerHTML = `
            <div>
                <label for="swirl-angle-slider">Angle:</label>
                <input type="range" id="swirl-angle-slider" min="0" max="10" step="0.1" value="2" style="width: 150px; vertical-align: middle;">
                <span id="swirl-angle-value">2.0</span>
            </div>
            <div>
                <label for="swirl-radius-slider">Radius:</label>
                <input type="range" id="swirl-radius-slider" min="0.1" max="1" step="0.05" value="0.5" style="width: 150px; vertical-align: middle;">
                <span id="swirl-radius-value">0.5</span>
            </div>
        `;
        document.getElementById('swirl-angle-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('swirl-angle-value').textContent = value.toFixed(1);
            passes.swirl.uniforms['angle'].value = value;
        });
        document.getElementById('swirl-radius-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('swirl-radius-value').textContent = value.toFixed(2);
            passes.swirl.uniforms['radius'].value = value;
        });
    }
    else if (selectedShader === 'mirrorball') {
        shaderOptionsContainer.innerHTML = `
            <div>
                <label for="mirrorball-radius-slider">Sphere Radius:</label>
                <input type="range" id="mirrorball-radius-slider" min="0.1" max="0.8" step="0.05" value="0.3" style="width: 150px; vertical-align: middle;">
                <span id="mirrorball-radius-value">0.3</span>
            </div>
            <div>
                <label for="mirrorball-reflection-slider">Reflection:</label>
                <input type="range" id="mirrorball-reflection-slider" min="0" max="1" step="0.05" value="0.8" style="width: 150px; vertical-align: middle;">
                <span id="mirrorball-reflection-value">0.8</span>
            </div>
            <div>
                <label for="mirrorball-distortion-slider">Distortion:</label>
                <input type="range" id="mirrorball-distortion-slider" min="0.5" max="3" step="0.1" value="1.5" style="width: 150px; vertical-align: middle;">
                <span id="mirrorball-distortion-value">1.5</span>
            </div>
        `;
        document.getElementById('mirrorball-radius-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('mirrorball-radius-value').textContent = value.toFixed(2);
            passes.mirrorball.uniforms['sphereRadius'].value = value;
        });
        document.getElementById('mirrorball-reflection-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('mirrorball-reflection-value').textContent = value.toFixed(2);
            passes.mirrorball.uniforms['reflection'].value = value;
        });
        document.getElementById('mirrorball-distortion-slider').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('mirrorball-distortion-value').textContent = value.toFixed(1);
            passes.mirrorball.uniforms['distortion'].value = value;
        });
    }
    else {
        return false; // Shader not handled by this module
    }
    return true; // Shader was handled
}