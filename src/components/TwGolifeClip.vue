<script setup>
import { nextTick, onMounted, ref } from 'vue'
import PinoyIcon from './PinoyIcon.vue'

// The framed clip dialog shared by the greeting and the registration result.
defineProps({ clip: String, poster: String, title: String, label: String })
const emit = defineEmits(['close', 'play', 'ended'])
const dialog = ref(null)
const video = ref(null)
const muted = ref(false)
const playing = ref(false)
const ended = ref(false)
const failed = ref(false)

// Browsers refuse sound until the visitor has interacted, so fall back to a silent start.
async function play() {
  const element = video.value
  element.currentTime = 0
  try {
    await element.play()
  } catch (error) {
    if (error.name !== 'NotAllowedError' || muted.value) return
    muted.value = true
    await nextTick()
    element.play().catch(() => {})
  }
}
async function playWithSound() {
  muted.value = false
  await nextTick()
  play()
}
function start() {
  playing.value = true
  ended.value = false
  emit('play')
}
function end() {
  playing.value = false
  ended.value = true
  emit('ended', muted.value)
}

onMounted(() => {
  dialog.value.showModal()
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) play()
})
</script>

<template>
  <dialog ref="dialog" class="tg-clip" :aria-label="title" @click.self="dialog.close()" @close="emit('close')">
    <div class="tp-screen">
      <img v-if="failed" :src="poster" :alt="label" width="952" height="720" />
      <video v-else ref="video" :src="clip" :poster="poster" :muted="muted" width="952" height="720" preload="auto" playsinline disablepictureinpicture
        :aria-label="label" @play="start" @pause="playing = false" @ended="end" @error="failed = true" />
      <button v-if="!failed && (muted || !playing)" class="tp-sound" @click="playWithSound">{{ muted ? '開聲音' : ended ? '重播' : '播放' }}</button>
    </div>
    <div class="tp-copy">
      <button class="tp-close" aria-label="關閉" @click="dialog.close()"><PinoyIcon name="close" :size="20" /></button>
      <h2>{{ title }}</h2>
      <slot :close="() => dialog.close()" />
    </div>
    <slot name="overlay" />
  </dialog>
</template>

<style scoped>
.tg-clip { width: min(92vw, 440px, 78dvh); max-width: none; max-height: 96dvh; padding: 0; border: 1px solid #e3b967; border-radius: 20px; overflow: hidden auto; background: #0b0606; color: #fff2cf; box-shadow: 0 24px 70px #000c, 0 0 40px #d79a3a4d; }
.tg-clip::backdrop { background: #000c; backdrop-filter: blur(4px); }
.tg-clip[open] { animation: tp-in .4s cubic-bezier(.2, 1.4, .4, 1); }
.tp-copy, .tp-screen { position: relative; }
.tp-screen :is(video, img) { display: block; width: 100%; height: auto; aspect-ratio: 952 / 720; }
.tp-close { position: absolute; z-index: 1; top: 10px; right: 10px; display: grid; place-items: center; width: 40px; height: 40px; border: 1px solid #ffffff40; border-radius: 50%; background: #0b0606b3; color: #fff; }
.tp-sound { position: absolute; left: 12px; bottom: 12px; min-height: 40px; padding: 0 16px; border: 1px solid #ffe19a; border-radius: 20px; background: #0b0606d9; color: #ffe19a; font-size: 14px; font-weight: 700; }
.tp-copy { display: grid; justify-items: center; gap: 8px; padding: 16px 20px 12px; text-align: center; background: linear-gradient(#3b0d12, #0b0606); border-top: 1px solid #e3b96780; }
.tp-copy h2 { margin: 0; font-size: 26px; font-weight: 900; letter-spacing: .08em; color: #ffe19a; }
.tp-copy :slotted(p) { margin: 0; font-size: 15px; }
.tp-copy :slotted(.tg-primary) { width: 100%; min-height: 48px; margin-top: 6px; justify-content: center; font-size: 17px; }
.tp-copy :slotted(.tp-later) { min-height: 40px; padding: 0 20px; border: 0; background: none; color: #d9c39a; font-size: 14px; }
.tg-clip button:focus-visible, .tp-copy :slotted(button:focus-visible) { outline: 3px solid #fff; outline-offset: -3px; }
@keyframes tp-in { from { opacity: 0; transform: scale(.8); } }
@media (prefers-reduced-motion: reduce) { .tg-clip[open] { animation: none; } }
</style>
