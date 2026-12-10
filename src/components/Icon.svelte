<script lang="ts" module>
  import {
    IconArrowBigDownLines,
    IconAtom2,
    IconBackpackOff,
    IconBiohazard,
    IconBolt,
    IconBoltOff,
    IconBomb,
    IconBone,
    IconBrain,
    IconClockPause,
    IconDiamondOff,
    IconDna,
    IconDroplet,
    IconDropletHalf,
    IconDroplets,
    IconEyeOff,
    IconFlame,
    IconFlask,
    IconHandGrab,
    IconHeart,
    IconLeafOff,
    IconLifebuoy,
    IconMasksTheater,
    IconMeteor,
    IconMoodCrazyHappy,
    IconMoon,
    IconMountain,
    IconPacman,
    IconRipple,
    IconRun,
    IconShield,
    IconShirtOff,
    IconShoeOff,
    IconSkull,
    IconSnail,
    IconSnowflake,
    IconSparkles,
    IconSpiral,
    IconStairsDown,
    IconStars,
    IconSword,
    IconToolsKitchen2,
    IconTransfer,
    IconVirus,
    IconWand,
    IconWind,
    IconWritingSign,
    IconZzz,
  } from "@tabler/icons-svelte-runes";

  // Keyed by Tabler's own name for the icon, so data can name an icon
  const ICONS = {
    "arrow-big-down-lines": IconArrowBigDownLines,
    "atom-2": IconAtom2,
    "backpack-off": IconBackpackOff,
    biohazard: IconBiohazard,
    bolt: IconBolt,
    "bolt-off": IconBoltOff,
    bomb: IconBomb,
    bone: IconBone,
    brain: IconBrain,
    "clock-pause": IconClockPause,
    "diamond-off": IconDiamondOff,
    dna: IconDna,
    droplet: IconDroplet,
    "droplet-half": IconDropletHalf,
    droplets: IconDroplets,
    "eye-off": IconEyeOff,
    flame: IconFlame,
    flask: IconFlask,
    "hand-grab": IconHandGrab,
    heart: IconHeart,
    "leaf-off": IconLeafOff,
    lifebuoy: IconLifebuoy,
    "masks-theater": IconMasksTheater,
    meteor: IconMeteor,
    "mood-crazy-happy": IconMoodCrazyHappy,
    moon: IconMoon,
    mountain: IconMountain,
    pacman: IconPacman,
    ripple: IconRipple,
    run: IconRun,
    shield: IconShield,
    "shirt-off": IconShirtOff,
    "shoe-off": IconShoeOff,
    skull: IconSkull,
    snail: IconSnail,
    snowflake: IconSnowflake,
    sparkles: IconSparkles,
    spiral: IconSpiral,
    "stairs-down": IconStairsDown,
    stars: IconStars,
    sword: IconSword,
    "tools-kitchen-2": IconToolsKitchen2,
    transfer: IconTransfer,
    virus: IconVirus,
    wand: IconWand,
    wind: IconWind,
    "writing-sign": IconWritingSign,
    zzz: IconZzz,
  };

  export type IconName = keyof typeof ICONS;
</script>

<script lang="ts">
  let { name }: { name: IconName } = $props();

  const TablerIcon = $derived(ICONS[name]);
</script>

<span class="ic" aria-hidden="true"><TablerIcon /></span>

<style>
  .ic { flex: none; display: block; width: 1rem; height: 1rem; }
  .ic :global(svg) { display: block; width: 100%; height: 100%; }
</style>
