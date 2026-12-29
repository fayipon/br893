<script setup>
import { nextTick, onMounted, ref } from 'vue'
import PinoyIcon from './PinoyIcon.vue'

const emit = defineEmits(['close', 'register'])
const asset = name => `${import.meta.env.BASE_URL}assets/twgolife/popup/${name}`
const dialog = ref(null)
const video = ref(null)
const muted = ref(false)
const playing = ref(false)
const ended = ref(false)
const failed = ref(false)

// Browsers refuse sound until the visitor has interacted, so fall back to a silent start.
async function play() {
  const clip = video.value
  clip.currentTime = 0
  try {
    await clip.play()
  } catch (error) {
    if (error.name !== 'NotAllowedError' || muted.value) return
    muted.value = true
    await nextTick()
    clip.play().catch(() => {})
  }
}
async function playWithSound() {
  muted.value = false
  await nextTick()
  play()
}

onMounted(() => {
  dialog.value.showModal()
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) play()
})
</script>

<template>
  <dialog ref="dialog" class="tg-popup" aria-label="尊敬的主人" @click.self="dialog.close()" @close="emit('close')">
    <div class="tp-body">
      <div class="tp-screen">
        <img v-if="failed" :src="asset('boss.webp')" alt="戴墨鏡的吉娃娃大哥" width="952" height="720" />
        <video v-else ref="video" :src="asset('boss.mp4')" :poster="asset('boss.webp')" :muted="muted" width="952" height="720" preload="auto" playsinline disablepictureinpicture
          aria-label="吉娃娃大哥：尊敬的主人，你好像還沒有來這種場所的資格吧。男主人：你個混蛋！" @play="playing = true; ended = false" @pause="playing = false" @ended="playing = false; ended = true" @error="failed = true" />
        <button v-if="!failed && (muted || !playing)" class="tp-sound" @click="playWithSound">{{ muted ? '開聲音' : ended ? '重播' : '播放' }}</button>
      </div>
      <div class="tp-copy">
        <button class="tp-close" aria-label="關閉" @click="dialog.close()"><PinoyIcon name="close" :size="20" /></button>
        <h2>尊敬的主人</h2>
        <p>想進場？先註冊拿資格！</p>
        <button class="tg-primary" @click="emit('register')">立即註冊<PinoyIcon name="right" :size="16" /></button>
        <button class="tp-later" @click="dialog.close()">先逛逛</button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.tg-popup { width: min(92vw, 440px, 78dvh); max-width: none; max-height: 96dvh; padding: 0; border: 1px solid #e3b967; border-radius: 20px; overflow: hidden auto; background: #0b0606; color: #fff2cf; box-shadow: 0 24px 70px #000c, 0 0 40px #d79a3a4d; }
.tg-popup::backdrop { background: #000c; backdrop-filter: blur(4px); }
.tg-popup[open] { animation: tp-in .4s cubic-bezier(.2, 1.4, .4, 1); }
.tp-copy, .tp-screen { position: relative; }
.tp-screen :is(video, img) { display: block; width: 100%; height: auto; aspect-ratio: 952 / 720; }
.tp-close { position: absolute; z-index: 1; top: 10px; right: 10px; display: grid; place-items: center; width: 40px; height: 40px; border: 1px solid #ffffff40; border-radius: 50%; background: #0b0606b3; color: #fff; }
.tp-sound { position: absolute; left: 12px; bottom: 12px; min-height: 40px; padding: 0 16px; border: 1px solid #ffe19a; border-radius: 20px; background: #0b0606d9; color: #ffe19a; font-size: 14px; font-weight: 700; }
.tp-copy { display: grid; justify-items: center; gap: 8px; padding: 16px 20px 12px; text-align: center; background: linear-gradient(#3b0d12, #0b0606); border-top: 1px solid #e3b96780; }
.tp-copy h2 { margin: 0; font-size: 26px; font-weight: 900; letter-spacing: .08em; color: #ffe19a; }
.tp-copy p { margin: 0; font-size: 15px; }
.tp-copy .tg-primary { width: 100%; min-height: 48px; margin-top: 6px; justify-content: center; font-size: 17px; }
.tp-later { min-height: 40px; padding: 0 20px; border: 0; background: none; color: #d9c39a; font-size: 14px; }
.tg-popup button:focus-visible { outline: 3px solid #fff; outline-offset: -3px; }
@keyframes tp-in { from { opacity: 0; transform: scale(.8); } }
@media (prefers-reduced-motion: reduce) { .tg-popup[open] { animation: none; } }
</style>
