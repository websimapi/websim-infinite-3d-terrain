// This file is now a collection of imports from the separated shader modules
// removed all individual shader definitions - now importing from separate files

export { ToonShader, SepiaShader, InvertShader, PosterizeShader, PixelShader, GameBoyShader, VignetteShader, ChromaticAberrationShader } from './basicShaders.js';
export { OilPaintingShader, WatercolorShader, CrossHatchShader, HalftoneShader, MosaicShader, ASCIIShader } from './artisticShaders.js';
export { SobelShader, EmbossShader, BlurShader, SharpenShader, OutlineShader, DepthOfFieldShader, BloomShader, NeonShader } from './technicalShaders.js';
export { NightVisionShader, GlitchShader, FilmGrainShader, CRTShader, ThermalShader, ColorShiftShader, MatrixShader, FisheyeShader, WaveShader } from './effectShaders.js';