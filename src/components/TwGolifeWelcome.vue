<script setup>
import { nextTick, onMounted, onUnmounted, ref } from 'vue'
import PinoyIcon from './PinoyIcon.vue'
import { clipStart, coinSound, welcomeClip } from '../twgolifeWelcome'

const emit = defineEmits(['close'])
const baseUrl = import.meta.env.BASE_URL
const dialog = ref(null)
const video = ref(null)
const startButton = ref(null)
const muted = ref(false)
const done = ref(false)
const celebrate = ref(false)
const failed = ref(false)
const coins = coinSound()
let watchdog

// The result card must always appear, whatever happens to the clip.
function finish(withCoins) {
  window.clearTimeout(watchdog)
  if (done.value) return
  video.value?.pause()
  done.value = true
  celebrate.value = withCoins
  if (withCoins && !muted.value) {
    coins.currentTime = 0
    coins.play().catch(() => {})
  }
  nextTick(() => startButton.value?.focus({ preventScroll: true }))
}
function skip() {
  if (video.value?.duration) video.value.currentTime = video.value.duration - 0.05
  finish(false)
}
function clipFailed() {
  failed.value = true
  finish(false)
}
async function play() {
  const clip = video.value
  done.value = false
  celebrate.value = false
  coins.pause()
  clip.currentTime = clipStart
  window.clearTimeout(watchdog)
  watchdog = window.setTimeout(() => { if (clip.currentTime <= clipStart) clipFailed() }, 5000)
  try {
    await clip.play()
  } catch (error) {
    if (error.name !== 'NotAllowedError') return
    muted.value = true
    await nextTick()
    clip.play().catch(() => finish(false))
  }
}

onMounted(() => {
  dialog.value.showModal()
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.value.addEventListener('loadedmetadata', skip, { once: true })
    finish(false)
  } else play()
})
onUnmounted(() => {
  window.clearTimeout(watchdog)
  coins.pause()
})
</script>

<template>
  <dialog ref="dialog" class="tg-welcome" aria-label="註冊成功" @close="emit('close')">
    <div class="tw-stage" :class="{ done }">
      <video v-show="!failed" ref="video" class="tw-clip" :src="welcomeClip" :muted="muted" width="952" height="720" preload="auto" playsinline disablepictureinpicture @ended="finish(true)" @error="clipFailed" />
      <div class="tw-result" :inert="!done">
        <section class="tw-card">
          <h2>註冊成功</h2>
          <p>新會員禮</p>
          <img :src="`${baseUrl}assets/twgolife/register-amount.webp`" alt="1000 點" width="528" height="179" />
          <button ref="startButton" class="tg-primary" @click="dialog.close()">開始玩<PinoyIcon name="right" :size="17" /></button>
          <small>示範流程：沒有建立帳號，也沒有實際發放點數。</small>
        </section>
      </div>
    </div>
    <div v-if="celebrate" class="tw-coins" aria-hidden="true">
      <img v-for="n in 14" :key="n" :src="`${baseUrl}assets/twgolife/daily-coin.webp`" alt="" :style="{ '--x': `${(n * 37) % 97}%`, '--d': `${(n * 7 % 10) * 70}ms`, '--s': `${26 + n * 5 % 6 * 5}px` }" />
    </div>
    <div class="tw-tools">
      <button :aria-pressed="muted" @click="muted = !muted">{{ muted ? '開聲音' : '靜音' }}</button>
      <button v-if="!done" @click="skip">跳過</button>
      <button v-else-if="!failed" @click="play">重播</button>
    </div>
  </dialog>
</template>

<style scoped>
.tg-welcome { width: 100vw; max-width: none; height: 100dvh; max-height: none; margin: 0; padding: 0; border: 0; overflow: hidden auto; background: #100a07; color: #4a2410; }
.tw-stage { --clip: min(100vw, 860px, 132dvh); display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100%; box-sizing: border-box; }
.tw-stage.done { --clip: min(100vw, 860px, max(240px, (100dvh - 380px) * 1.32)); padding-bottom: 62px; }
.tw-clip { display: block; flex: none; width: var(--clip); height: auto; aspect-ratio: 952 / 720; background: #100a07; transition: width .45s cubic-bezier(.2, .8, .3, 1); }
/* Opens under the clip, so the café counter turns into the result card. */
.tw-result { display: grid; grid-template-rows: 0fr; width: var(--clip); min-width: min(100vw, 340px); transition: grid-template-rows .45s cubic-bezier(.2, .8, .3, 1), width .45s cubic-bezier(.2, .8, .3, 1); }
.done .tw-result { grid-template-rows: 1fr; }
.tw-card { display: flex; flex-direction: column; align-items: center; min-height: 0; overflow: hidden; background: linear-gradient(#e2b98c 0 4px, #fff3dc 5px, #f7d9b4); }
.tw-card h2 { margin: 20px 0 6px; font-size: 38px; line-height: 1.2; font-weight: 900; letter-spacing: .06em; color: #155047; }
.tw-card p { margin: 0; font-size: 16px; font-weight: 700; color: #7b4a24; }
.tw-card img { display: block; width: 236px; height: auto; }
.tw-card .tg-primary { min-width: 220px; min-height: 48px; margin-top: 12px; justify-content: center; gap: 6px; font-size: 18px; }
.tw-card small { margin: 12px 16px 20px; font-size: 12px; line-height: 1.5; color: #7b5236; text-align: center; }
.tw-coins { position: fixed; inset: 0; overflow: hidden; pointer-events: none; }
.tw-coins img { position: absolute; left: var(--x); top: -60px; width: var(--s); animation: tw-coin 1.5s var(--d) ease-in both; }
.tw-tools { position: fixed; bottom: max(14px, env(safe-area-inset-bottom)); left: 0; right: 0; display: flex; justify-content: center; gap: 10px; pointer-events: none; }
.tw-tools button { min-height: 40px; padding: 0 18px; border: 1px solid #ffffff59; border-radius: 20px; background: #1c0f09d9; color: #fff; font-size: 14px; pointer-events: auto; }
.tw-card button:focus-visible { outline: 3px solid #155047; outline-offset: 2px; }
.tw-tools button:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .tw-clip, .tw-result { transition: none; } }
@keyframes tw-coin { to { transform: translateY(115dvh) rotate(560deg); } }
</style>
