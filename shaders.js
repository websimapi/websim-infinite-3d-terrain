// This file is now a collection of imports from the separated shader modules
// removed all individual shader definitions - now importing from separate files

export { 
  ToonShader, 
  SepiaShader, 
  InvertShader, 
  PosterizeShader, 
  PixelShader, 
  GameBoyShader, 
  VignetteShader, 
  ChromaticAberrationShader, 
  GrayscaleShader, 
  DitheringShader, 
  NoiseShader 
} from './basicShaders.js';

export { 
  OilPaintingShader, 
  WatercolorShader, 
  CrossHatchShader, 
  HalftoneShader, 
  MosaicShader, 
  ASCIIShader, 
  SketchShader, 
  MirrorShader 
} from './artisticShaders.js';

export { 
  SobelShader, 
  EmbossShader, 
  BlurShader, 
  SharpenShader, 
  OutlineShader, 
  DepthOfFieldShader, 
  BloomShader, 
  NeonShader, 
  XRayShader 
} from './technicalShaders.js';

export { 
  NightVisionShader, 
  GlitchShader, 
  FilmGrainShader, 
  CRTShader, 
  ThermalShader, 
  ColorShiftShader, 
  MatrixShader, 
  FisheyeShader, 
  WaveShader, 
  RadarShader, 
  HologramShader, 
  PlasmaShader, 
  PsychedelicShader, 
  VintageShader 
} from './effectShaders.js';