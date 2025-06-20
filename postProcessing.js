import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import {
    ToonShader, ASCIIShader, SobelShader, PixelShader, NightVisionShader,
    GlitchShader, FilmGrainShader, SepiaShader, CRTShader, PosterizeShader,
    InvertShader, EmbossShader, CrossHatchShader
} from './shaders.js';

export function setupPostProcessing(renderer, scene, camera) {
    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    // Toon Pass
    const toonPass = new ShaderPass(ToonShader);
    toonPass.enabled = false;
    composer.addPass(toonPass);

    // ASCII Pass
    const asciiPass = new ShaderPass(ASCIIShader);
    asciiPass.uniforms['u_resolution'].value.set(window.innerWidth, window.innerHeight);
    asciiPass.enabled = false;
    composer.addPass(asciiPass);

    // Sobel Pass
    const sobelPass = new ShaderPass(SobelShader);
    sobelPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    sobelPass.enabled = false;
    composer.addPass(sobelPass);

    // Pixel Pass
    const pixelPass = new ShaderPass(PixelShader);
    pixelPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    pixelPass.enabled = false;
    composer.addPass(pixelPass);
    
    // Night Vision Pass
    const nightVisionPass = new ShaderPass(NightVisionShader);
    nightVisionPass.enabled = false;
    composer.addPass(nightVisionPass);

    // Glitch Pass
    const glitchPass = new ShaderPass(GlitchShader);
    glitchPass.enabled = false;
    composer.addPass(glitchPass);

    // Film Grain Pass
    const filmGrainPass = new ShaderPass(FilmGrainShader);
    filmGrainPass.enabled = false;
    composer.addPass(filmGrainPass);

    // Sepia Pass
    const sepiaPass = new ShaderPass(SepiaShader);
    sepiaPass.enabled = false;
    composer.addPass(sepiaPass);

    // CRT Pass
    const crtPass = new ShaderPass(CRTShader);
    crtPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    crtPass.enabled = false;
    composer.addPass(crtPass);

    // Posterize Pass
    const posterizePass = new ShaderPass(PosterizeShader);
    posterizePass.enabled = false;
    composer.addPass(posterizePass);

    // Invert Pass
    const invertPass = new ShaderPass(InvertShader);
    invertPass.enabled = false;
    composer.addPass(invertPass);

    // Emboss Pass
    const embossPass = new ShaderPass(EmbossShader);
    embossPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    embossPass.enabled = false;
    composer.addPass(embossPass);

    // Cross Hatch Pass
    const crossHatchPass = new ShaderPass(CrossHatchShader);
    crossHatchPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    crossHatchPass.enabled = false;
    composer.addPass(crossHatchPass);

    return {
        composer,
        passes: {
            toon: toonPass,
            ascii: asciiPass,
            sobel: sobelPass,
            pixel: pixelPass,
            nightvision: nightVisionPass,
            glitch: glitchPass,
            filmgrain: filmGrainPass,
            sepia: sepiaPass,
            crt: crtPass,
            posterize: posterizePass,
            invert: invertPass,
            emboss: embossPass,
            crosshatch: crossHatchPass
        }
    };
}

export function updatePostProcessingResize(passes, width, height) {
    if(passes.sobel) passes.sobel.uniforms['resolution'].value.set(width, height);
    if(passes.ascii) passes.ascii.uniforms['u_resolution'].value.set(width, height);
    if(passes.pixel) passes.pixel.uniforms['resolution'].value.set(width, height);
    if(passes.crt) passes.crt.uniforms['resolution'].value.set(width, height);
    if(passes.emboss) passes.emboss.uniforms['resolution'].value.set(width, height);
    if(passes.crosshatch) passes.crosshatch.uniforms['resolution'].value.set(width, height);
}

export function updateTimeBasedShaders(passes, elapsedTime) {
    if (passes.nightvision.enabled) {
        passes.nightvision.uniforms.time.value = elapsedTime;
    }
    if (passes.glitch.enabled) {
        passes.glitch.uniforms.time.value = elapsedTime;
    }
    if (passes.filmgrain.enabled) {
        passes.filmgrain.uniforms.time.value = elapsedTime;
    }
}