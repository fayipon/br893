<script setup>
import PinoyIcon from './PinoyIcon.vue'
import TwGolifeClip from './TwGolifeClip.vue'

const emit = defineEmits(['close', 'register'])
const asset = name => `${import.meta.env.BASE_URL}assets/twgolife/popup/${name}`
</script>

<template>
  <TwGolifeClip v-slot="{ close }" :clip="asset('boss.mp4')" :poster="asset('boss.webp')" title="尊敬的主人"
    label="吉娃娃大哥：尊敬的主人，你好像還沒有來這種場所的資格吧。男主人：你個混蛋！" @close="emit('close')">
    <p>想進場？先註冊拿資格！</p>
    <button class="tg-primary" @click="emit('register')">立即註冊<PinoyIcon name="right" :size="16" /></button>
    <button class="tp-later" @click="close">先逛逛</button>
  </TwGolifeClip>
</template>
