<script setup>
import { computed, nextTick, ref } from 'vue'
import PinoyIcon from './PinoyIcon.vue'
import data from '../data/twgolife.json'
import { localDay } from '../dailyPromotion'

defineProps({ homeUrl: String })
defineEmits(['browse'])
const activities = [
  { id: 'calendar', title: '每日簽到' },
  { id: 'wheel', title: '幸運轉盤' },
  { id: 'chest', title: '新手指南' },
]
const asset = path => `${import.meta.env.BASE_URL}${path}`
const icon = name => asset(`assets/twgolife/${name}.webp`)
const dialog = ref(null)
const active = ref(null)
const choice = ref(null)
const spinning = ref(false)
const checkins = ref([])
const today = ref(localDay())
const checked = computed(() => checkins.value.includes(today.value))
const checkinKey = 'twgolife.checkins'

async function open(item = { id: 'list', title: '活動中心' }) {
  active.value = item
  today.value = localDay()
  try {
    const days = JSON.parse(localStorage.getItem(checkinKey))
    if (Array.isArray(days)) checkins.value = days
  } catch { /* Check-ins can also be kept in memory. */ }
  if (!checked.value && checkins.value.length >= 7) checkins.value = []
  await nextTick()
  if (!dialog.value.open) dialog.value.showModal()
}

function checkIn() {
  today.value = localDay()
  if (checked.value) return
  checkins.value.push(today.value)
  try { localStorage.setItem(checkinKey, JSON.stringify(checkins.value)) } catch { /* Storage unavailable. */ }
}

function spin() {
  choice.value = null
  spinning.value = true
}

function pickGame() {
  spinning.value = false
  choice.value = data.games[Math.floor(Math.random() * data.games.length)]
}

defineExpose({ open, active })
</script>

<template>
  <dialog ref="dialog" class="tg-dialog" :aria-label="active?.title" @click.self="dialog.close()" @close="active = null; spinning = false; choice = null">
    <div v-if="active" class="tg-dialog-body tg-event">
      <button class="tg-close" aria-label="關閉" @click="dialog.close()"><PinoyIcon name="close" :size="22" /></button>
      <h2>{{ active.title }}</h2>
      <template v-if="active.id === 'list'">
        <button v-for="item in activities" :key="item.id" class="tg-drawer-link" @click="open(item)"><img :src="icon(item.id)" alt="" />{{ item.title }}<PinoyIcon name="right" :size="16" /></button>
      </template>
      <template v-else-if="active.id === 'calendar'">
        <img class="tg-event-icon" :src="icon('calendar')" alt="" />
        <p>每天可簽到一次，集滿七天後次日重新累計。紀錄只儲存在這台裝置。</p>
        <div class="tg-days" :aria-label="`已簽到 ${checkins.length} 天`">
          <span v-for="n in 7" :key="n" :class="{ done: n <= checkins.length }">{{ n <= checkins.length ? '✓' : n }}</span>
        </div>
        <button class="tg-primary" :disabled="checked" @click="checkIn">{{ checked ? '今日已簽到' : '立即簽到' }}</button>
      </template>
      <template v-else-if="active.id === 'wheel'">
        <div class="tg-event-icon tg-wheel">
          <img :src="icon('wheel')" alt="" />
          <span :class="{ spinning }" @animationend="pickGame" />
          <img class="tg-pointer" :src="icon('wheel')" alt="" />
        </div>
        <p role="status">{{ choice ? '試試這款遊戲' : '轉動轉盤，隨機挑一款遊戲！' }}</p>
        <a v-if="choice" class="tg-drawer-link" :href="`${homeUrl}&game=${choice.id}`">
          <img :src="asset(choice.image)" alt="" />{{ choice.name }}<PinoyIcon name="right" :size="16" />
        </a>
        <button class="tg-primary" :disabled="spinning" @click="spin">{{ spinning ? '挑選中…' : choice ? '再轉一次' : '轉動轉盤' }}</button>
      </template>
      <template v-else>
        <img class="tg-event-icon" :src="icon('chest')" alt="" />
        <ol>
          <li>在大廳選擇分類，或點放大鏡搜尋名稱或 ID。</li>
          <li>打開遊戲頁，點「開始試玩」即可使用訪客模式。部分遊戲需先登入官方網站。</li>
          <li>點「加入收藏」，下次就能從這台裝置的「收藏」快速找到遊戲。</li>
        </ol>
        <button class="tg-primary" @click="dialog.close(); $emit('browse')">探索遊戲</button>
      </template>
    </div>
  </dialog>
</template>

<style scoped>
.tg-event { text-align: center; }
.tg-event h2 { color: var(--accent); margin-bottom: 16px; font-size: 21px; }
.tg-event p, .tg-event ol { color: var(--text-secondary); line-height: 1.8; font-size: 15px; }
.tg-event ol { padding-left: 22px; text-align: left; }
.tg-event li + li { margin-top: 10px; }
.tg-event > .tg-primary { width: 100%; margin-top: 18px; }
.tg-event-icon { height: 105px; margin: 12px auto 20px; }
.tg-wheel { position: relative; width: 132px; height: 144px; }
.tg-wheel span { position: absolute; left: 23px; top: 26px; width: 87px; height: 87px; border-radius: 50%; background: repeating-conic-gradient(from -22.5deg, #a5130b 0deg, #f52b18 44deg, #fff2c4 45deg, #ffe5a6 89deg, #a5130b 90deg); box-shadow: inset 0 1px 7px #602a16; }
.tg-wheel span::after { content: ''; position: absolute; inset: 31%; border-radius: 50%; border: 2px solid #ffc756; background: radial-gradient(ellipse at 36% 20%, #ffffc8, #e5980e 48%, #9c420b); box-shadow: 0 2px 4px #562005; }
.tg-pointer { position: absolute; inset: 0; clip-path: polygon(36% 0, 64% 0, 62% 14%, 50% 29%, 38% 14%); }
.spinning { animation: tg-spin 1.25s cubic-bezier(.16, .65, .24, 1); }
@keyframes tg-spin { to { transform: rotate(720deg); } }
.tg-days { display: flex; gap: 5px; margin-top: 16px; }
.tg-days span { display: grid; place-items: center; flex: 1; aspect-ratio: 1; border-radius: 9px; background: var(--surface-inset); color: var(--text-muted); }
.tg-days .done { background: var(--primary-gradient); color: var(--on-accent); font-weight: bold; }
</style>
