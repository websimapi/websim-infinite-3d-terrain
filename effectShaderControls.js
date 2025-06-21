// removed setupVisualEffectShaderControls functions - moved to visualEffectShaderControls.js
// removed setupDistortionShaderControls functions - moved to distortionShaderControls.js  
// removed setupFilmEffectShaderControls functions - moved to filmEffectShaderControls.js

import { setupVisualEffectShaderControls } from './visualEffectShaderControls.js';
import { setupDistortionShaderControls } from './distortionShaderControls.js';
import { setupFilmEffectShaderControls } from './filmEffectShaderControls.js';

export function setupEffectShaderControls(selectedShader, passes, shaderOptionsContainer, logger) {
    // Try visual effect shaders first
    if (setupVisualEffectShaderControls(selectedShader, passes, shaderOptionsContainer, logger)) {
        return true;
    }
    
    // Try distortion shaders
    if (setupDistortionShaderControls(selectedShader, passes, shaderOptionsContainer, logger)) {
        return true;
    }
    
    // Try film effect shaders
    if (setupFilmEffectShaderControls(selectedShader, passes, shaderOptionsContainer, logger)) {
        return true;
    }
    
    return false; // Shader not handled by any sub-module
}

