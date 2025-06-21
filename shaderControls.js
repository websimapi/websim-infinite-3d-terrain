import { setupBasicShaderControls } from './basicShaderControls.js';
import { setupArtisticShaderControls } from './artisticShaderControls.js';
import { setupTechnicalShaderControls } from './technicalShaderControls.js';
import { setupEffectShaderControls } from './effectShaderControls.js';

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
        wave: passes.wave,
        grayscale: passes.grayscale,
        dithering: passes.dithering,
        noise: passes.noise,
        sketch: passes.sketch,
        mirror: passes.mirror,
        xray: passes.xray,
        radar: passes.radar,
        hologram: passes.hologram,
        plasma: passes.plasma,
        psychedelic: passes.psychedelic,
        vintage: passes.vintage,
        contrast: passes.contrast,
        brightness: passes.brightness,
        saturation: passes.saturation,
        pencilsketch: passes.pencilsketch,
        charcoal: passes.charcoal,
        stainedglass: passes.stainedglass,
        laplacian: passes.laplacian,
        highpass: passes.highpass,
        underwater: passes.underwater,
        fog: passes.fog,
        heathaze: passes.heathaze,
        vhs: passes.vhs,
        lcd: passes.lcd,
        quantization: passes.quantization,
        frostedglass: passes.frostedglass,
        comicbook: passes.comicbook,
        prism: passes.prism,
        infrared: passes.infrared,
        swirl: passes.swirl,
        mirrorball: passes.mirrorball,
        cyberpunk: passes.cyberpunk,
        digitalrain: passes.digitalrain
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

        // Try to setup controls using the specialized modules
        let handled = false;
        
        // Try basic shaders first
        if (!handled) {
            handled = setupBasicShaderControls(selectedShader, passes, shaderOptionsContainer, logger);
        }
        
        // Try artistic shaders
        if (!handled) {
            handled = setupArtisticShaderControls(selectedShader, passes, shaderOptionsContainer, logger);
        }
        
        // Try technical shaders
        if (!handled) {
            handled = setupTechnicalShaderControls(selectedShader, passes, shaderOptionsContainer, logger);
        }
        
        // Try effect shaders
        if (!handled) {
            handled = setupEffectShaderControls(selectedShader, passes, shaderOptionsContainer, logger);
        }
        
        // Log if no controls were found
        if (!handled && selectedShader !== 'none') {
            logger.log(`No custom controls available for ${selectedShader} shader.`);
        }
    });
}