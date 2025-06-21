import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import {
    ToonShader, ASCIIShader, SobelShader, PixelShader, NightVisionShader,
    GlitchShader, FilmGrainShader, SepiaShader, CRTShader, PosterizeShader,
    InvertShader, EmbossShader, CrossHatchShader, OutlineShader, ThermalShader,
    ChromaticAberrationShader, MosaicShader, OilPaintingShader, ColorShiftShader,
    VignetteShader, MatrixShader, BlurShader, SharpenShader, NeonShader,
    WatercolorShader, HalftoneShader, FisheyeShader, BloomShader, GameBoyShader,
    DepthOfFieldShader, WaveShader, GrayscaleShader, DitheringShader, NoiseShader,
    SketchShader, MirrorShader, XRayShader, RadarShader, HologramShader,
    PlasmaShader, PsychedelicShader, VintageShader,
    ContrastShader, BrightnessShader, SaturationShader,
    PencilSketchShader, CharcoalShader, StainedGlassShader, LaplacianShader, HighPassShader,
    UnderwaterShader, FogShader, HeatHazeShader, VHSShader, LCDShader,
    QuantizationShader, FrostedGlassShader, ComicBookShader, PrismShader, InfraredShader,
    SwirlShader, MirrorBallShader, CyberpunkShader, DigitalRainShader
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

    // Outline Pass
    const outlinePass = new ShaderPass(OutlineShader);
    outlinePass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    outlinePass.enabled = false;
    composer.addPass(outlinePass);

    // Thermal Pass
    const thermalPass = new ShaderPass(ThermalShader);
    thermalPass.enabled = false;
    composer.addPass(thermalPass);

    // Chromatic Aberration Pass
    const chromaticPass = new ShaderPass(ChromaticAberrationShader);
    chromaticPass.enabled = false;
    composer.addPass(chromaticPass);

    // Mosaic Pass
    const mosaicPass = new ShaderPass(MosaicShader);
    mosaicPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    mosaicPass.enabled = false;
    composer.addPass(mosaicPass);

    // Oil Painting Pass
    const oilPaintingPass = new ShaderPass(OilPaintingShader);
    oilPaintingPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    oilPaintingPass.enabled = false;
    composer.addPass(oilPaintingPass);

    // Color Shift Pass
    const colorShiftPass = new ShaderPass(ColorShiftShader);
    colorShiftPass.enabled = false;
    composer.addPass(colorShiftPass);

    // Vignette Pass
    const vignettePass = new ShaderPass(VignetteShader);
    vignettePass.enabled = false;
    composer.addPass(vignettePass);

    // Matrix Pass
    const matrixPass = new ShaderPass(MatrixShader);
    matrixPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    matrixPass.enabled = false;
    composer.addPass(matrixPass);

    // Blur Pass
    const blurPass = new ShaderPass(BlurShader);
    blurPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    blurPass.enabled = false;
    composer.addPass(blurPass);

    // Sharpen Pass
    const sharpenPass = new ShaderPass(SharpenShader);
    sharpenPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    sharpenPass.enabled = false;
    composer.addPass(sharpenPass);

    // Neon Pass
    const neonPass = new ShaderPass(NeonShader);
    neonPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    neonPass.enabled = false;
    composer.addPass(neonPass);

    // Watercolor Pass
    const watercolorPass = new ShaderPass(WatercolorShader);
    watercolorPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    watercolorPass.enabled = false;
    composer.addPass(watercolorPass);

    // Halftone Pass
    const halftonePass = new ShaderPass(HalftoneShader);
    halftonePass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    halftonePass.enabled = false;
    composer.addPass(halftonePass);

    // Fisheye Pass
    const fisheyePass = new ShaderPass(FisheyeShader);
    fisheyePass.enabled = false;
    composer.addPass(fisheyePass);

    // Bloom Pass
    const bloomPass = new ShaderPass(BloomShader);
    bloomPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    bloomPass.enabled = false;
    composer.addPass(bloomPass);

    // Game Boy Pass
    const gameboyPass = new ShaderPass(GameBoyShader);
    gameboyPass.enabled = false;
    composer.addPass(gameboyPass);

    // Depth of Field Pass
    const dofPass = new ShaderPass(DepthOfFieldShader);
    dofPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    dofPass.enabled = false;
    composer.addPass(dofPass);

    // Wave Pass
    const wavePass = new ShaderPass(WaveShader);
    wavePass.enabled = false;
    composer.addPass(wavePass);

    // New Passes
    const grayscalePass = new ShaderPass(GrayscaleShader);
    grayscalePass.enabled = false;
    composer.addPass(grayscalePass);

    const ditheringPass = new ShaderPass(DitheringShader);
    ditheringPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    ditheringPass.enabled = false;
    composer.addPass(ditheringPass);

    const noisePass = new ShaderPass(NoiseShader);
    noisePass.enabled = false;
    composer.addPass(noisePass);

    const sketchPass = new ShaderPass(SketchShader);
    sketchPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    sketchPass.enabled = false;
    composer.addPass(sketchPass);

    const mirrorPass = new ShaderPass(MirrorShader);
    mirrorPass.enabled = false;
    composer.addPass(mirrorPass);

    const xrayPass = new ShaderPass(XRayShader);
    xrayPass.enabled = false;
    composer.addPass(xrayPass);

    const radarPass = new ShaderPass(RadarShader);
    radarPass.enabled = false;
    composer.addPass(radarPass);

    const hologramPass = new ShaderPass(HologramShader);
    hologramPass.enabled = false;
    composer.addPass(hologramPass);

    const plasmaPass = new ShaderPass(PlasmaShader);
    plasmaPass.enabled = false;
    composer.addPass(plasmaPass);

    const psychedelicPass = new ShaderPass(PsychedelicShader);
    psychedelicPass.enabled = false;
    composer.addPass(psychedelicPass);

    const vintagePass = new ShaderPass(VintageShader);
    vintagePass.enabled = false;
    composer.addPass(vintagePass);

    // New Shader Passes
    const contrastPass = new ShaderPass(ContrastShader);
    contrastPass.enabled = false;
    composer.addPass(contrastPass);

    const brightnessPass = new ShaderPass(BrightnessShader);
    brightnessPass.enabled = false;
    composer.addPass(brightnessPass);

    const saturationPass = new ShaderPass(SaturationShader);
    saturationPass.enabled = false;
    composer.addPass(saturationPass);

    const pencilSketchPass = new ShaderPass(PencilSketchShader);
    pencilSketchPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    pencilSketchPass.enabled = false;
    composer.addPass(pencilSketchPass);

    const charcoalPass = new ShaderPass(CharcoalShader);
    charcoalPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    charcoalPass.enabled = false;
    composer.addPass(charcoalPass);

    const stainedGlassPass = new ShaderPass(StainedGlassShader);
    stainedGlassPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    stainedGlassPass.enabled = false;
    composer.addPass(stainedGlassPass);

    const laplacianPass = new ShaderPass(LaplacianShader);
    laplacianPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    laplacianPass.enabled = false;
    composer.addPass(laplacianPass);

    const highPassPass = new ShaderPass(HighPassShader);
    highPassPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    highPassPass.enabled = false;
    composer.addPass(highPassPass);

    const underwaterPass = new ShaderPass(UnderwaterShader);
    underwaterPass.enabled = false;
    composer.addPass(underwaterPass);

    const fogPass = new ShaderPass(FogShader);
    fogPass.enabled = false;
    composer.addPass(fogPass);

    const heatHazePass = new ShaderPass(HeatHazeShader);
    heatHazePass.enabled = false;
    composer.addPass(heatHazePass);

    const vhsPass = new ShaderPass(VHSShader);
    vhsPass.enabled = false;
    composer.addPass(vhsPass);

    const lcdPass = new ShaderPass(LCDShader);
    lcdPass.enabled = false;
    composer.addPass(lcdPass);

    // New Shader Passes
    const quantizationPass = new ShaderPass(QuantizationShader);
    quantizationPass.enabled = false;
    composer.addPass(quantizationPass);

    const frostedGlassPass = new ShaderPass(FrostedGlassShader);
    frostedGlassPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    frostedGlassPass.enabled = false;
    composer.addPass(frostedGlassPass);

    const comicBookPass = new ShaderPass(ComicBookShader);
    comicBookPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    comicBookPass.enabled = false;
    composer.addPass(comicBookPass);

    const prismPass = new ShaderPass(PrismShader);
    prismPass.enabled = false;
    composer.addPass(prismPass);

    const infraredPass = new ShaderPass(InfraredShader);
    infraredPass.enabled = false;
    composer.addPass(infraredPass);

    const swirlPass = new ShaderPass(SwirlShader);
    swirlPass.enabled = false;
    composer.addPass(swirlPass);

    const mirrorBallPass = new ShaderPass(MirrorBallShader);
    mirrorBallPass.enabled = false;
    composer.addPass(mirrorBallPass);

    const cyberpunkPass = new ShaderPass(CyberpunkShader);
    cyberpunkPass.enabled = false;
    composer.addPass(cyberpunkPass);

    const digitalRainPass = new ShaderPass(DigitalRainShader);
    digitalRainPass.uniforms['resolution'].value.set(window.innerWidth, window.innerHeight);
    digitalRainPass.enabled = false;
    composer.addPass(digitalRainPass);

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
            crosshatch: crossHatchPass,
            outline: outlinePass,
            thermal: thermalPass,
            chromatic: chromaticPass,
            mosaic: mosaicPass,
            oilpainting: oilPaintingPass,
            colorshift: colorShiftPass,
            vignette: vignettePass,
            matrix: matrixPass,
            blur: blurPass,
            sharpen: sharpenPass,
            neon: neonPass,
            watercolor: watercolorPass,
            halftone: halftonePass,
            fisheye: fisheyePass,
            bloom: bloomPass,
            gameboy: gameboyPass,
            dof: dofPass,
            wave: wavePass,
            grayscale: grayscalePass,
            dithering: ditheringPass,
            noise: noisePass,
            sketch: sketchPass,
            mirror: mirrorPass,
            xray: xrayPass,
            radar: radarPass,
            hologram: hologramPass,
            plasma: plasmaPass,
            psychedelic: psychedelicPass,
            vintage: vintagePass,
            contrast: contrastPass,
            brightness: brightnessPass,
            saturation: saturationPass,
            pencilsketch: pencilSketchPass,
            charcoal: charcoalPass,
            stainedglass: stainedGlassPass,
            laplacian: laplacianPass,
            highpass: highPassPass,
            underwater: underwaterPass,
            fog: fogPass,
            heathaze: heatHazePass,
            vhs: vhsPass,
            lcd: lcdPass,
            quantization: quantizationPass,
            frostedglass: frostedGlassPass,
            comicbook: comicBookPass,
            prism: prismPass,
            infrared: infraredPass,
            swirl: swirlPass,
            mirrorball: mirrorBallPass,
            cyberpunk: cyberpunkPass,
            digitalrain: digitalRainPass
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
    if(passes.outline) passes.outline.uniforms['resolution'].value.set(width, height);
    if(passes.mosaic) passes.mosaic.uniforms['resolution'].value.set(width, height);
    if(passes.oilpainting) passes.oilpainting.uniforms['resolution'].value.set(width, height);
    if(passes.matrix) passes.matrix.uniforms['resolution'].value.set(width, height);
    if(passes.blur) passes.blur.uniforms['resolution'].value.set(width, height);
    if(passes.sharpen) passes.sharpen.uniforms['resolution'].value.set(width, height);
    if(passes.neon) passes.neon.uniforms['resolution'].value.set(width, height);
    if(passes.watercolor) passes.watercolor.uniforms['resolution'].value.set(width, height);
    if(passes.halftone) passes.halftone.uniforms['resolution'].value.set(width, height);
    if(passes.bloom) passes.bloom.uniforms['resolution'].value.set(width, height);
    if(passes.dof) passes.dof.uniforms['resolution'].value.set(width, height);
    if(passes.dithering) passes.dithering.uniforms['resolution'].value.set(width, height);
    if(passes.sketch) passes.sketch.uniforms['resolution'].value.set(width, height);
    if(passes.pencilsketch) passes.pencilsketch.uniforms['resolution'].value.set(width, height);
    if(passes.charcoal) passes.charcoal.uniforms['resolution'].value.set(width, height);
    if(passes.stainedglass) passes.stainedglass.uniforms['resolution'].value.set(width, height);
    if(passes.laplacian) passes.laplacian.uniforms['resolution'].value.set(width, height);
    if(passes.highpass) passes.highpass.uniforms['resolution'].value.set(width, height);
    if(passes.frostedglass) passes.frostedglass.uniforms['resolution'].value.set(width, height);
    if(passes.comicbook) passes.comicbook.uniforms['resolution'].value.set(width, height);
    if(passes.digitalrain) passes.digitalrain.uniforms['resolution'].value.set(width, height);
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
    if (passes.thermal.enabled) {
        passes.thermal.uniforms.time.value = elapsedTime;
    }
    if (passes.colorshift.enabled) {
        passes.colorshift.uniforms.time.value = elapsedTime;
    }
    if (passes.matrix.enabled) {
        passes.matrix.uniforms.time.value = elapsedTime;
    }
    if (passes.wave && passes.wave.enabled) {
        passes.wave.uniforms.time.value = elapsedTime;
    }
    if (passes.noise && passes.noise.enabled) {
        passes.noise.uniforms.time.value = elapsedTime;
    }
    if (passes.radar && passes.radar.enabled) {
        passes.radar.uniforms.time.value = elapsedTime;
    }
    if (passes.hologram && passes.hologram.enabled) {
        passes.hologram.uniforms.time.value = elapsedTime;
    }
    if (passes.plasma && passes.plasma.enabled) {
        passes.plasma.uniforms.time.value = elapsedTime;
    }
    if (passes.psychedelic && passes.psychedelic.enabled) {
        passes.psychedelic.uniforms.time.value = elapsedTime;
    }
    if (passes.vintage && passes.vintage.enabled) {
        passes.vintage.uniforms.time.value = elapsedTime;
    }
    if (passes.underwater && passes.underwater.enabled) {
        passes.underwater.uniforms.time.value = elapsedTime;
    }
    if (passes.fog && passes.fog.enabled) {
        passes.fog.uniforms.time.value = elapsedTime;
    }
    if (passes.heathaze && passes.heathaze.enabled) {
        passes.heathaze.uniforms.time.value = elapsedTime;
    }
    if (passes.vhs && passes.vhs.enabled) {
        passes.vhs.uniforms.time.value = elapsedTime;
    }
    if (passes.cyberpunk && passes.cyberpunk.enabled) {
        passes.cyberpunk.uniforms.time.value = elapsedTime;
    }
    if (passes.digitalrain && passes.digitalrain.enabled) {
        passes.digitalrain.uniforms.time.value = elapsedTime;
    }
}