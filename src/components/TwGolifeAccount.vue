<script setup>
import { computed, onUnmounted, reactive, ref } from 'vue'
import { SMS_RESEND_SECONDS, checkRequest, officialLineLoginUrl, officialLobbyUrl } from '../twgolifeApi'
import { preloadWelcome } from '../twgolifeWelcome'

const props = defineProps({ mode: { type: String, required: true } })
const emit = defineEmits(['change-mode', 'registered'])
const step = ref(1)
const status = ref(null)
const remaining = ref(0)
const agreed = ref(false)
const form = reactive({ user_account: '', user_nickname: '', user_password: '', re_user_password: '', verify2: '', sms: '' })
const isRegister = computed(() => props.mode === 'register')
let timer

function startCountdown() {
  window.clearInterval(timer)
  remaining.value = SMS_RESEND_SECONDS
  timer = window.setInterval(() => { if (--remaining.value <= 0) window.clearInterval(timer) }, 1000)
}
function submit() {
  const name = !isRegister.value ? 'login' : step.value === 1 ? 'register' : 'registerSms'
  const result = checkRequest(name, form)
  if (result.error || !agreed.value) {
    status.value = { error: true, text: result.error ? result.message : '請勾選同意條款' }
    return
  }
  if (name === 'register') {
    step.value = 2
    preloadWelcome()
    status.value = { text: '示範：官方流程會在這一步發送簡訊驗證碼，這裡可輸入任意內容。' }
    startCountdown()
    return
  }
  if (name === 'registerSms') {
    emit('registered')
    return
  }
  status.value = { done: true, text: '示範完成，沒有實際登入。' }
}
function resend() {
  startCountdown()
  status.value = { text: '示範：沒有實際發送簡訊。' }
}
onUnmounted(() => window.clearInterval(timer))
</script>

<template>
  <div class="tg-account">
    <div class="tg-segment"><button type="button" :aria-pressed="!isRegister" @click="emit('change-mode', 'login')">登入</button><button type="button" :aria-pressed="isRegister" @click="emit('change-mode', 'register')">註冊</button></div>
    <p class="tg-notice"><strong>示範表單</strong>資料只留在這個頁面，不會送出。請勿輸入真實密碼。</p>
    <form novalidate autocomplete="off" @submit.prevent="submit">
      <p v-if="isRegister" class="tg-step">步驟 {{ step }} / 2　{{ step === 1 ? '會員資料' : '簡訊驗證' }}</p>
      <label>手機號碼<input v-model.trim="form.user_account" name="user_account" type="tel" inputmode="numeric" maxlength="10" placeholder="0912345678" :readonly="isRegister && step === 2" /></label>
      <template v-if="!isRegister || step === 1">
          <label v-if="isRegister">暱稱<input v-model="form.user_nickname" name="user_nickname" type="text" placeholder="中英數 10 個字元內" /><small>確認後無法更改暱稱</small></label>
        <label>密碼<input v-model="form.user_password" name="user_password" type="password" autocomplete="off" placeholder="請輸入密碼" /></label>
        <template v-if="isRegister">
          <label>確認密碼<input v-model="form.re_user_password" name="re_user_password" type="password" autocomplete="off" placeholder="請再次輸入密碼" /></label>
            <label>圖形驗證碼<span class="tg-inline"><input v-model="form.verify2" name="verify2" type="text" placeholder="任意輸入" /><span class="tg-captcha" aria-hidden="true">示範</span></span></label>
        </template>
        <label class="tg-agree"><input v-model="agreed" type="checkbox" /><span>我已年滿 18 歲，並同意會員條款</span></label>
      </template>
      <label v-else>簡訊驗證碼<span class="tg-inline"><input v-model="form.sms" name="sms" type="text" inputmode="numeric" placeholder="任意輸入" /><button type="button" class="tg-secondary" :disabled="remaining > 0" @click="resend">{{ remaining > 0 ? `${remaining} 秒` : '重新取得' }}</button></span></label>
      <p v-if="status" class="tg-status" :class="{ error: status.error }" role="status">{{ status.text }}</p>
      <button v-if="!status?.done" class="tg-primary" type="submit">{{ !isRegister ? '登入' : step === 1 ? '下一步' : '完成註冊' }}</button>
    </form>
    <div class="tg-official"><span>要使用真實帳號，請到官方網站</span><a v-if="!isRegister" :href="officialLineLoginUrl" target="_blank" rel="noopener noreferrer">LINE 登入</a><a :href="officialLobbyUrl" target="_blank" rel="noopener noreferrer">{{ isRegister ? '前往官方註冊' : '手機登入' }}</a></div>
  </div>
</template>
