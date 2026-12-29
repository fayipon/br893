<script setup>
import { computed, onMounted, onUnmounted, ref, watchEffect } from 'vue'
import { useBannerType } from '../bannerType'
import { twgolifeBanners as slides } from '../data/twgolifeBanners'
import HeroBanner from './HeroBanner.vue'
import PinoyIcon from './PinoyIcon.vue'

const baseUrl = import.meta.env.BASE_URL
const props = defineProps({ homeUrl: String, paused: Boolean })
const emit = defineEmits(['login', 'register', 'invite'])
const { bannerType } = useBannerType()
const hero = ref(null)
const index = ref(0)
const slide = computed(() => slides[index.value])
const action = computed(() => slide.value.action)
const cta = computed(() => ({ login: '立即登入', register: '立即註冊', invite: '立即邀請' })[action.value] ?? '立即試玩')
const visible = ref(false)
const hovered = ref(false)
const focused = ref(false)
const inBackground = ref(document.hidden)
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
const motion = ref(!reduced.matches)
const animated = computed(() => motion.value && bannerType.value === 'layered')
const playing = computed(() => animated.value && visible.value && !inBackground.value && !props.paused)
const rotating = computed(() => playing.value && !hovered.value && !focused.value)
const observer = new IntersectionObserver(([entry]) => { visible.value = entry.isIntersecting })
const updateMotion = () => { motion.value = !reduced.matches }
const updateVisibility = () => { inBackground.value = document.hidden }
let touch
function swipe(event) {
  const end = event.changedTouches[0]
  const offset = touch.clientX - end.clientX
  if (Math.abs(offset) > Math.max(45, Math.abs(touch.clientY - end.clientY))) {
    index.value = (index.value + slides.length + Math.sign(offset)) % slides.length
  }
}

onMounted(() => {
  observer.observe(hero.value)
  reduced.addEventListener('change', updateMotion)
  document.addEventListener('visibilitychange', updateVisibility)
})
onUnmounted(() => {
  observer.disconnect()
  reduced.removeEventListener('change', updateMotion)
  document.removeEventListener('visibilitychange', updateVisibility)
})
watchEffect(onCleanup => {
  if (!rotating.value || slides.length < 2) return
  const next = (index.value + 1) % slides.length
  const timer = window.setTimeout(() => { index.value = next }, 8000)
  onCleanup(() => window.clearTimeout(timer))
})
</script>

<template>
  <section ref="hero" class="hero tg-hero" aria-label="精選遊戲與活動" :aria-roledescription="slides.length > 1 ? '輪播' : undefined"
    :class="{ animated: playing }" @mouseenter="hovered = true" @mouseleave="hovered = false"
    @focusin="focused = true" @focusout="focused = false"
    @touchstart.passive="touch = $event.touches[0]" @touchend.passive="swipe">
    <Transition name="hero-forward" :css="animated">
      <component :is="action ? 'button' : 'a'" :key="slide.image" class="tg-slide" :class="slide.variant"
        :href="action ? undefined : `${homeUrl}&game=${slide.gameId}`" :aria-label="`${slide.alt}，${cta}`"
        @click="action && emit(action)">
        <HeroBanner v-if="slide.lettering" :banner="slide" :type="animated ? 'layered' : 'image'" priority="high" />
        <img v-else :src="baseUrl + slide.image" :alt="slide.alt" width="1024" height="506" fetchpriority="high" />
        <template v-if="slide.lettering && animated">
          <span class="tg-glow" aria-hidden="true" />
          <svg v-if="slide.variant === 'seth'" class="tg-bolts" viewBox="0 0 1152 512" preserveAspectRatio="none" aria-hidden="true">
            <path d="M494 0l13 9 8 16 18 8 7 12 28 5 14 17-8 4 26 27-17-5 23 36-7 4 33 55M583 93l-31-16-8-16-8-2" />
            <path d="M443 512l48-52 8-2 9-25 28-19-10-7 45-18 19-30 40-9M534 414l38-8 17-15" />
            <path d="M1152 405l-20-13-8-22-19-3 6-10-24-25 18 3-17-31m17 63-21-5-10-16" />
          </svg>
          <span class="tg-flare" aria-hidden="true" />
        </template>
        <span class="tg-primary">{{ cta }}<PinoyIcon name="right" :size="14" /></span>
      </component>
    </Transition>
    <div v-if="slides.length > 1" class="carousel-dots">
      <button v-for="(item, i) in slides" :key="item.image" :aria-label="item.alt" :aria-pressed="index === i" :class="{ active: index === i }" @click="index = i" />
    </div>
  </section>
</template>

<style scoped>
.tg-hero { container-type: inline-size; aspect-ratio: 2.25; border-color: #caa967; touch-action: pan-y pinch-zoom; }
.tg-slide, .tg-slide > img, .tg-slide .hero-banner { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.tg-slide::after { content: ''; position: absolute; inset: 80% 0 0; background: linear-gradient(transparent, #00141180); pointer-events: none; }
.tg-slide .tg-primary { position: absolute; left: 29%; top: 74%; transform: translate(-50%, -50%); z-index: 1; min-height: 0; gap: 1cqi; padding: 1.25cqi 3cqi 1.25cqi 4cqi; border-radius: 50px; font-size: clamp(12px, 3.5cqi, 17px); letter-spacing: .08em; box-shadow: 0 2px 1px #93511d, 0 3px 10px #1d1305bd, inset 0 1px 0 #fff9ca; overflow: hidden; }
.tg-primary svg { stroke-width: 3; }
.tg-slide:is(.seth, .daily-login) .tg-primary { left: 24.5%; top: 76%; }
.tg-slide.register .tg-primary { left: 76%; top: 89.5%; }
.tg-slide.daily .tg-primary { left: 44.5%; top: 74%; }
.tg-slide.invite .tg-primary { left: 17.5%; top: 68%; }
.animated .tg-slide:is(.seth, .daily-login, .register, .daily, .invite) .tg-primary { animation: tg-cta-in .5s .36s ease-out both; }
.tg-slide :deep(.is-ready .hero-lettering-headline) { animation: tg-title-in .85s cubic-bezier(.16, 1, .3, 1) both; }
.tg-slide :deep(.is-ready .hero-lettering-coin .hero-lettering-artwork) { animation: tg-float 3.3s ease-in-out infinite alternate; }
.tg-slide :deep(.is-ready .hero-lettering-ruby .hero-lettering-artwork) { animation: tg-float 2.6s ease-in-out infinite alternate-reverse; }
.tg-glow, .tg-flare { position: absolute; inset: 0; pointer-events: none; mix-blend-mode: screen; }
.tg-glow { animation: tg-pulse 2.8s ease-in-out infinite alternate; }
.seth { --reaction-duration: 4s; }
.register { --reaction-duration: 4.8s; }
.register :deep(.hero-lettering-reaction .hero-lettering-artwork) { overflow: hidden; }
.register :deep(.is-ready .hero-lettering-reaction img) {
  --frames: 5;
  height: calc(100% * var(--frames));
  translate: 0 calc(-100% * var(--pose) / var(--frames));
  animation: tg-glare var(--reaction-duration) step-end infinite;
}
.register :deep(.is-ready .hero-lettering-tagline) { animation: tg-drop .7s .45s cubic-bezier(.3, 1.6, .5, 1) both; }
.daily :deep(.is-ready .hero-lettering-owner) { --from: -30%; animation: tg-enter .6s cubic-bezier(.2, 1.3, .4, 1) both; }
.daily :deep(.is-ready .hero-lettering-manager) { --from: 40%; animation: tg-enter .6s .12s cubic-bezier(.2, 1.3, .4, 1) both; }
.daily .tg-glow { background: radial-gradient(ellipse 24% 40% at 45% 45%, #ffb11c70, transparent); }
/* The flash of her instant camera. */
.daily .tg-flare { left: 67.5%; top: 69%; width: 30%; animation-duration: 4s; }
/* Two loops fit one 8 s slide: white speaks, orange answers, then grey spits while orange turns away. */
.invite { --reaction-duration: 4s; }
.invite :deep(.hero-lettering-orange .hero-lettering-artwork) { overflow: hidden; }
.invite :deep(.is-ready .hero-lettering-orange img) {
  --frames: 9;
  height: calc(100% * var(--frames));
  translate: 0 calc(-100% * var(--pose) / var(--frames));
  animation: tg-turn var(--reaction-duration) step-end infinite;
}
.invite :deep(.is-ready .hero-lettering-white .hero-lettering-artwork) { transform-origin: 50% 100%; animation: tg-hop var(--reaction-duration) ease-in-out infinite; }
.invite :deep(.is-ready .hero-lettering-gray .hero-lettering-artwork) { transform-origin: 60% 100%; animation: tg-spit-lunge var(--reaction-duration) ease-out infinite; }
.invite :deep([class*='hero-lettering-say'] .hero-lettering-artwork) { transform-origin: 50% 100%; }
.invite :deep(.is-ready .hero-lettering-say-white .hero-lettering-artwork) { animation: tg-say-a var(--reaction-duration) ease-out infinite both; }
.invite :deep(.is-ready .hero-lettering-say-orange .hero-lettering-artwork) { animation: tg-say-b var(--reaction-duration) ease-out infinite both; }
.invite :deep(.is-ready .hero-lettering-say-gray .hero-lettering-artwork) { transform-origin: 100% 60%; animation: tg-say-c var(--reaction-duration) ease-out infinite both; }
.invite :deep(.is-ready .hero-lettering-spit .hero-lettering-artwork) { transform-origin: 95% 20%; animation: tg-spit var(--reaction-duration) ease-out infinite both; }
.invite .tg-glow { background: radial-gradient(ellipse 26% 45% at 62% 55%, #d873ff60, transparent); }
.invite .tg-flare { left: 35%; top: 26%; }
.register .tg-glow { background: radial-gradient(ellipse 30% 45% at 75% 40%, #ffcf6a80, transparent); }
.register .tg-flare { left: 92%; top: 29%; }
.seth :deep(.hero-lettering-reaction) { mask-image: linear-gradient(90deg, transparent 44.45%, black 51%); }
.seth :deep(.hero-lettering-reaction .hero-lettering-artwork) { overflow: hidden; transform-origin: 55% 29%; }
.seth :deep(.is-ready .hero-lettering-reaction .hero-lettering-artwork) { animation: tg-closeup var(--reaction-duration) ease-in-out infinite; }
.seth :deep(.is-ready .hero-lettering-reaction img) {
  --frames: 27;
  height: calc(100% * var(--frames));
  translate: 0 calc(-100% * var(--pose) / var(--frames));
  animation: tg-maid var(--reaction-duration) step-end infinite;
}
.seth .tg-glow {
  background: radial-gradient(ellipse 13% 80% at 50% 45%, #16beffb8, transparent),
    radial-gradient(circle at 98% 63%, #64cfff99, transparent 16%);
  opacity: 0;
  animation: none;
}
.tg-bolts {
  position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; opacity: 0;
  fill: none; stroke: #e8ffff; stroke-width: 4; stroke-linecap: round; filter: drop-shadow(0 0 4px #35dfff) drop-shadow(0 0 11px #2536ff);
}
.seth:has(.is-ready) .tg-glow { animation: tg-charge var(--reaction-duration) ease-in-out infinite; }
.seth:has(.is-ready) .tg-bolts { animation: tg-lightning var(--reaction-duration) ease-out infinite; }
.daily-login .tg-glow { background: radial-gradient(circle at 71% 63%, #ffb11caa, transparent 17%), radial-gradient(circle at 84% 39%, #ffc444bd, transparent 18%); }
.tg-flare { width: 9%; aspect-ratio: 1; translate: -50% -50%; background: radial-gradient(#fff 3%, #fff6c7 12%, transparent 68%); clip-path: polygon(50% 0, 56% 43%, 100% 50%, 56% 57%, 50% 100%, 44% 57%, 0 50%, 44% 43%); animation: tg-twinkle 3.1s 1.5s ease-in-out infinite both; }
.seth .tg-flare { left: 25%; top: 20%; }
.daily-login .tg-flare { left: 30%; top: 38%; }
.tg-hero:not(.animated) .tg-slide :deep(*) { animation-play-state: paused !important; }
@keyframes tg-title-in {
  from { opacity: 0; transform: translateX(-22%); filter: blur(2px); }
  to { opacity: 1; transform: none; filter: blur(0); }
}
@keyframes tg-cta-in { from { opacity: 0; translate: 0 20%; } to { opacity: 1; translate: 0 0; } }
/* Each pose is one full frame in the vertical sprite. Time the holds to the dog's expression. */
@keyframes tg-maid {
  0%    { --pose: 0; }
  /* Head pat */
  14%   { --pose: 1; }
  16%   { --pose: 2; }
  18.5% { --pose: 3; }
  21%   { --pose: 4; }
  23.5% { --pose: 5; }
  26%   { --pose: 6; }
  31.5% { --pose: 7; }
  34%   { --pose: 8; }
  /* Side-eye and snarl */
  38%   { --pose: 9; }
  43%   { --pose: 10; }
  46%   { --pose: 11; }
  50%   { --pose: 12; }
  54%   { --pose: 13; }
  59%   { --pose: 14; }
  /* Snap and recoil */
  62%   { --pose: 15; }
  64%   { --pose: 16; }
  67%   { --pose: 17; }
  68.5% { --pose: 18; }
  70%   { --pose: 19; }
  73%   { --pose: 20; }
  75%   { --pose: 21; }
  /* Glare, then back to a smile */
  78%   { --pose: 22; }
  87%   { --pose: 23; }
  90%   { --pose: 24; }
  92%   { --pose: 25; }
  95%, 100% { --pose: 26; }
}
/* Frames: side-eye, muttering, snarl, full snarl, squint. Mutter, hold the snarl, then squint. */
@keyframes tg-glare {
  0%   { --pose: 0; }
  20%  { --pose: 1; }
  25%  { --pose: 2; }
  31%  { --pose: 1; }
  36%  { --pose: 0; }
  42%  { --pose: 1; }
  46%  { --pose: 2; }
  51%  { --pose: 3; }
  72%  { --pose: 4; }
  84%  { --pose: 2; }
  88%  { --pose: 1; }
  92%, 100% { --pose: 0; }
}
@keyframes tg-hop { 0%, 3%, 20%, 100% { transform: none; } 7%, 15% { transform: translateY(-3%) rotate(1.5deg); } 11% { transform: none; } }
@keyframes tg-spit-lunge { 0%, 50%, 74%, 100% { transform: none; } 54% { transform: rotate(3deg); } 58%, 64% { transform: rotate(-7deg) scale(1.05); } }
@keyframes tg-spit { 0%, 56% { opacity: 0; transform: scale(.1); } 58% { opacity: 1; } 67% { opacity: 1; transform: none; } 76%, 100% { opacity: 0; transform: translateY(30%); } }
@keyframes tg-say-a { 0%, 3% { opacity: 0; transform: scale(.4); } 7% { opacity: 1; transform: scale(1.12); } 10%, 95% { opacity: 1; transform: none; } 100% { opacity: 0; transform: none; } }
@keyframes tg-say-b { 0%, 26% { opacity: 0; transform: scale(.4); } 30% { opacity: 1; transform: scale(1.12); } 33%, 95% { opacity: 1; transform: none; } 100% { opacity: 0; transform: none; } }
@keyframes tg-say-c { 0%, 55% { opacity: 0; transform: scale(.2) rotate(-20deg); } 59% { opacity: 1; transform: scale(1.35); } 62% { transform: scale(.95); } 65%, 95% { opacity: 1; transform: none; } 100% { opacity: 0; transform: none; } }
/* Frames: mouth open, mouth shut, eyes on us, blink, turn, turn, spit x3. */
@keyframes tg-turn {
  0%   { --pose: 1; }
  27%  { --pose: 0; }
  31%  { --pose: 1; }
  35%  { --pose: 0; }
  40%  { --pose: 2; }
  52%  { --pose: 3; }
  54%  { --pose: 4; }
  56%  { --pose: 5; }
  58%  { --pose: 6; }
  61%  { --pose: 7; }
  67%  { --pose: 8; }
  80%  { --pose: 6; }
  82%  { --pose: 5; }
  84%  { --pose: 4; }
  86%  { --pose: 3; }
  88%, 100% { --pose: 1; }
}
@keyframes tg-enter { from { opacity: 0; transform: translateX(var(--from)); } to { opacity: 1; transform: none; } }
@keyframes tg-drop { from { opacity: 0; transform: translateY(-45%); } to { opacity: 1; transform: none; } }
@keyframes tg-closeup {
  0%, 100% { transform: scale(1.01); }
  35% { transform: scale(1.045); }
  47% { transform: scale(1.055); }
  52%, 60% { transform: scale(1.14); }
  66% { transform: scale(1.18); }
  73%, 83% { transform: scale(1.11); }
}
@keyframes tg-charge {
  0%, 43%, 78%, 100% { opacity: 0; }
  61% { opacity: .42; }
  65% { opacity: 1; }
}
@keyframes tg-lightning {
  0%, 60%, 72%, 100% { opacity: 0; }
  64%, 66% { opacity: 1; }
}
@keyframes tg-float { from { transform: translateY(9%) rotate(-8deg); } to { transform: translateY(-20%) rotate(12deg); } }
@keyframes tg-pulse { from { opacity: .06; } to { opacity: .94; } }
@keyframes tg-twinkle {
  0%, 32%, 100% { opacity: 0; transform: scale(.25); }
  14% { opacity: 1; transform: scale(1.15) rotate(45deg); }
}
.animated .tg-primary::before { content: ''; position: absolute; inset: 0; background: linear-gradient(115deg, transparent 30%, #fffde4c4 50%, transparent 70%); animation: glint 4s ease-in-out infinite; }
@keyframes glint { 0%, 40% { transform: translateX(-110%); } 70%, 100% { transform: translateX(110%); } }
.carousel-dots { z-index: 1; }
.carousel-dots::before { content: ''; position: absolute; inset: 6px -1px; background: #00191785; border-radius: 12px; }
.carousel-dots button { width: 23px; height: 24px; }
.carousel-dots button::before { background: #fff9ddbf; }
.carousel-dots button.active::before { background: #ffe197; width: 17px; }
.tg-hero :is(a, button):focus-visible { outline-offset: -3px; }
</style>
