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
  | 'manorDawnCorridor'
  | 'manchesterRainStreet'
  | 'manchesterBedroom'
  | 'sasCoastDawn'
  | 'mexicoDesertHeli'
  | 'cartelTortureCell'
  | 'buriedCoffin'
  | 'burningEstate'
  | 'tf141SnowRidge'
  | 'georgiaSafehouse'
  | 'extractionBetrayal'
  | 'ashesMaskFinale'
  | 'moonRiverPark'
  | 'circusTentWarm'
  | 'circusBackstage'
  | 'circusStageDance'
  | 'circusFire'
  | 'circusAshes'
  | 'moonRiverBridge'
  | 'hullabalooStage';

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
  | 'whiteoutShockwave'
  | 'circusConfetti'
  | 'musicBoxNotes'
  | 'circusFlames'
  | 'stageSpotlights'
  | 'ashDrift';

export interface SceneTheme {
  bgTop: string;
  bgBottom: string;
  accentGlow: string;
  rimLight: string;
}

export type DepthLayer = 'far' | 'mid' | 'hero' | 'fg';

export interface RackFocusSpec {
  /** Which depth plane starts in sharp focus */
  startPlane: DepthLayer;
  /** Which depth plane finishes in sharp focus (defaults to startPlane = static shallow DOF) */
  endPlane?: DepthLayer;
  /** Local frame offset when rack-focus pull begins (default 0) */
  startFrameOffset?: number;
  /** Duration of the rack-focus pull in frames (default 24) */
  durationFrames?: number;
  /** Peak Gaussian blur radius in px for out-of-focus planes (default 11) */
  maxBlur?: number;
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
  /** Enable 4-layer Z-axis camera parallax (auto-enabled in paintedLore mode or when actors use depthLayer) */
  parallax?: boolean;
  /** Per-plane parallax multipliers (defaults: far=0.25, mid=0.62, hero=1.0, fg=1.42) */
  layerMultipliers?: Partial<Record<DepthLayer, number>>;
  /** Animated or static rack-focus depth of field across Z planes */
  rackFocus?: RackFocusSpec;
  /** Shorthand Gaussian blur (px) applied to background environment */
  bgBlur?: number;
  endBgBlur?: number;
  /** Shorthand Gaussian blur (px) applied to foreground occluders */
  fgBlur?: number;
  endFgBlur?: number;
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
  /** Z-axis parallax depth layer (defaults to 'hero') */
  depthLayer?: DepthLayer;
  /** Optional per-actor Gaussian blur (px) override */
  blur?: number;
  /** Animated end blur (px) for per-actor rack focus */
  endBlur?: number;
  params?: Record<string, number | string | boolean>;
}

export interface EraBadgeSpec {
  text: string;
  position?: 'topRight' | 'topLeft';
}

export interface StickerTagSpec {
  title: string;
  subtitle?: string;
  x: number;
  y: number;
  /** Slight tilt angle in degrees (default -3.5) */
  angleDeg?: number;
  startFrame?: number;
  endFrame?: number;
  tone?: 'paper' | 'parchment' | 'darkGold';
}

export interface PointerCalloutSpec {
  text: string;
  subtext?: string;
  /** Label center position */
  x: number;
  y: number;
  /** Arrow tip target position */
  tipX: number;
  tipY: number;
  /** Optional quadratic Bezier control point offset for curved hand-drawn arrow */
  curveBend?: number;
  color?: string;
  startFrame?: number;
  endFrame?: number;
  drawFrames?: number;
}

export interface SpeechBubbleSpec {
  text: string;
  /** Bubble center position */
  x: number;
  y: number;
  /** Optional speaker mouth/head anchor that the tail points toward */
  tailX?: number;
  tailY?: number;
  maxWidth?: number;
  variant?: 'comic' | 'parchment' | 'cinematicDark';
  kind?: 'speech' | 'thought';
  startFrame?: number;
  endFrame?: number;
}

export interface ArchiveCardSpec {
  kind: 'chapterCard' | 'parchmentList' | 'yearTicker';
  title?: string;
  subtitle?: string;
  items?: { label: string; sublabel?: string; crossedOut?: boolean; crossAtFrame?: number }[];
  startYear?: number;
  endYear?: number;
  x?: number;
  y?: number;
  accentColor?: string;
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
  subtitleLayout?: 'bottomCenter' | 'editorialLeft' | 'diegeticCenter' | 'diegeticLore' | 'none';
  fadeOutFrames?: number;
  /** Diegetic Painted-Lore overlays */
  eraBadge?: EraBadgeSpec;
  stickerTags?: StickerTagSpec[];
  pointerCallouts?: PointerCalloutSpec[];
  speechBubbles?: SpeechBubbleSpec[];
  archiveCard?: ArchiveCardSpec;
  /** Global film finish tuning */
  vignetteStrength?: number;
  grainAlpha?: number;
}

export interface Storyboard {
  projectId: string;
  seriesTitle: string;
  styleMode?: 'cel' | 'ethanEditorial' | 'paintedLore';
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
