export type EnvironmentType =
  | 'prison'
  | 'icecrown'
  | 'blackTemple'
  | 'holyHall'
  | 'voidStarfield'
  | 'quelthalas'
  | 'sunwell'
  | 'lordaeronThrone'
  | 'undercity'
  | 'wrathgate'
  | 'burningTree'
  | 'shatteredSky'
  | 'crackedIceReflection'
  | 'silvermoonWall'
  | 'mawAbyss'
  | 'shadowlandsHall'
  | 'soulAbyss'
  | 'armsFactoryWarm'
  | 'armsFactoryFire'
  | 'whiteSandOrphanage'
  | 'asylumElectro'
  | 'oletusManor'
  | 'rocketChairGarden'
  | 'armsFactoryRuins'
  | 'lorenzLab'
  | 'labExplosion'
  | 'labAshes'
  | 'lectureHall'
  | 'cityStreetNews'
  | 'courtroom'
  | 'gallows'
  | 'prisonCellStone'
  | 'cultistChapel'
  | 'stormManor'
  | 'blueprintVoid'
  | 'dalaranCouncil'
  | 'dalaranDungeonLab'
  | 'northrendGlacier'
  | 'andorhalPlague'
  | 'sunwellCorrupted'
  | 'dalaranSummoning'
  | 'naxxramasSky'
  | 'naxxramasThrone'
  | 'phylacteryVault'
  | 'dragonblightSnow'
  | 'maldraxxusCitadel'
  | 'sanctumDomination'
  | 'asylumMistManor'
  | 'whistleCloseupVoid'
  | 'splitPropsBoard'
  | 'ringTouchVoid'
  | 'lectureRejection'
  | 'studyDeskLamp'
  | 'dogPitCage'
  | 'dogPitHoundsPov'
  | 'asylumRainGate'
  | 'electroWard'
  | 'asylumDoorBeam'
  | 'asylumWardCalm'
  | 'observationDesk'
  | 'hypnosisRoom'
  | 'asylumCorridorMoon'
  | 'restraintCutNight'
  | 'asylumEscapeRun'
  | 'warmClinicRoom'
  | 'clinicWindowShadow'
  | 'twilightCorridor'
  | 'clinicFreezeShift'
  | 'memoryFractureAbyss'
  | 'clinicDoorNovelist'
  | 'archiveCabinet'
  | 'rainAlleyDeal'
  | 'manorFogChase'
  | 'manorWallLeap'
  | 'splitTimelineMerge'
  | 'diegeticGoldQuote'
  | 'manorDawnCorridor';

export type TransitionType =
  | 'flash'
  | 'wipeLeft'
  | 'wipeRight'
  | 'slashCut'
  | 'irisOpen'
  | 'zoomSnap'
  | 'whiteFlash';

export type VfxType =
  | 'magicCircle'
  | 'chains'
  | 'chainShatter'
  | 'clashSparks'
  | 'hudTarget'
  | 'felFlames'
  | 'snow'
  | 'shockwave'
  | 'bansheeWail'
  | 'shadowArrows'
  | 'plagueMist'
  | 'embers'
  | 'tyndallRays'
  | 'goldenLeaves'
  | 'undeadHorde'
  | 'frostmourneSoulRip'
  | 'engulfingSmoke'
  | 'venomArrowFlight'
  | 'bansheeSmokeTransform'
  | 'catapultMeteors'
  | 'skyGlassShatter'
  | 'ghostlyRuneChains'
  | 'soulOrbMerge'
  | 'soulFireflies'
  | 'electroSparks'
  | 'puppetEmbers'
  | 'thistlePetals'
  | 'rainMist'
  | 'chalkReveal'
  | 'teslaArcs'
  | 'chargeSymbols'
  | 'flyingNewspapers'
  | 'lightningStrike'
  | 'explosionBurst'
  | 'dustMotes'
  | 'smokeWisps'
  | 'frostNova'
  | 'necroticRunes'
  | 'plagueSpores'
  | 'phylacteryGlow'
  | 'felSummonBeam'
  | 'dominationChains'
  | 'arcaneOrbit'
  | 'diagonalGodRays'
  | 'bokehMotes'
  | 'empathyGoldThread'
  | 'whistleGoldRings'
  | 'grappleSlash'
  | 'rainSlant'
  | 'warmDustMotes'
  | 'memoryCracks'
  | 'whiteoutShockwave';

export interface SceneTheme {
  bgTop: string;
  bgBottom: string;
  accentGlow: string;
  rimLight: string;
}

export interface CameraSpec {
  startScale?: number;
  endScale?: number;
  offsetX?: number;
  offsetY?: number;
  startOffsetX?: number;
  endOffsetX?: number;
  startOffsetY?: number;
  endOffsetY?: number;
  startRotation?: number;
  endRotation?: number;
  handheldShake?: number;
  shakeAtFrame?: number;
  shakeIntensity?: number;
}

export interface ActorSpec {
  rigId: string;
  variant?: string;
  x: number;
  y: number;
  endX?: number;
  endY?: number;
  scale?: number;
  flipX?: boolean;
  pose?: string;
  fadeAlpha?: number;
  ghostTrail?: boolean;
  params?: Record<string, number | string | boolean>;
}

export interface SubtitleSpec {
  text: string;
  highlight?: string;
  impactFrame?: number;
}

export interface SubtitleCue {
  startFrame: number;
  endFrame: number;
  text: string;
  highlight?: string;
  impactFrame?: number;
}

export interface SceneSpec {
  id: string;
  chapterLabel: string;
  startFrame: number;
  endFrame: number;
  environment: EnvironmentType;
  transition?: TransitionType;
  theme: SceneTheme;
  camera?: CameraSpec;
  actors: ActorSpec[];
  vfx: VfxType[];
  subtitle: SubtitleSpec;
  subtitles?: SubtitleCue[];
  subtitleLayout?: 'bottomCenter' | 'editorialLeft' | 'diegeticCenter';
  fadeOutFrames?: number;
}

export interface Storyboard {
  projectId: string;
  seriesTitle: string;
  styleMode?: 'cel' | 'ethanEditorial';
  fps: number;
  width: number;
  height: number;
  audio?: {
    bgmPath?: string;
    volume?: number;
    loop?: boolean;
    silenceRanges?: [number, number][];
  };
  scenes: SceneSpec[];
}
