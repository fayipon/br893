<script setup>
import { onUnmounted, ref } from 'vue'
import PinoyIcon from './PinoyIcon.vue'
import TwGolifeClip from './TwGolifeClip.vue'
import { coinSound, welcomeClip, welcomePoster } from '../twgolifeWelcome'

const emit = defineEmits(['close'])
const baseUrl = import.meta.env.BASE_URL
const celebrate = ref(false)
const coins = coinSound()

function start() {
  celebrate.value = false
  coins.pause()
}
function finish(muted) {
  celebrate.value = true
  if (muted) return
  coins.currentTime = 0
  coins.play().catch(() => {})
}
onUnmounted(() => coins.pause())
</script>

<template>
  <TwGolifeClip :clip="welcomeClip" :poster="welcomePoster" title="註冊成功"
    label="吉娃娃說不去打工，被主人拎走，換上女僕裝站上狗咖櫃台" @play="start" @ended="finish" @close="emit('close')">
    <template #default="{ close }">
      <p>新會員禮</p>
      <img class="tw-amount" :src="`${baseUrl}assets/twgolife/register-amount.webp`" alt="1000 點" width="528" height="179" />
      <button class="tg-primary" @click="close">開始玩<PinoyIcon name="right" :size="16" /></button>
      <small>示範流程：沒有建立帳號，也沒有實際發放點數。</small>
    </template>
    <template #overlay>
      <div v-if="celebrate" class="tw-coins" aria-hidden="true">
        <img v-for="n in 14" :key="n" :src="`${baseUrl}assets/twgolife/daily-coin.webp`" alt="" :style="{ '--x': `${(n * 37) % 97}%`, '--d': `${(n * 7 % 10) * 70}ms`, '--s': `${26 + n * 5 % 6 * 5}px` }" />
      </div>
    </template>
  </TwGolifeClip>
</template>

<style scoped>
.tw-amount { display: block; width: 190px; height: auto; margin: -4px 0 -8px; }
small { padding: 6px 0 4px; font-size: 12px; line-height: 1.5; color: #d9c39a; }
.tw-coins { position: fixed; inset: 0; overflow: hidden; pointer-events: none; }
.tw-coins img { position: absolute; left: var(--x); top: -60px; width: var(--s); animation: tw-coin 1.5s var(--d) ease-in both; }
@media (prefers-reduced-motion: reduce) { .tw-coins { display: none; } }
@keyframes tw-coin { to { transform: translateY(115dvh) rotate(560deg); } }
</style>
