<script setup>
import { nextTick, ref } from 'vue'
import PinoyIcon from './PinoyIcon.vue'
import { twgolifePromotions } from '../data/twgolifePromotions'

defineEmits(['register', 'login', 'invite'])
const asset = path => `${import.meta.env.BASE_URL}${path}`
const icon = name => asset(`assets/twgolife/${name}.webp`)
const dialog = ref(null)
const active = ref(null)

async function open(item = { id: 'list', title: '活動中心' }) {
  active.value = item
  await nextTick()
  if (!dialog.value.open) dialog.value.showModal()
  dialog.value.scrollTop = 0
}

defineExpose({ open, active })
</script>

<template>
  <dialog ref="dialog" class="tg-dialog" :aria-label="active?.title" @click.self="dialog.close()" @close="active = null">
    <div v-if="active" class="tg-dialog-body tg-event">
      <button class="tg-close" aria-label="關閉" @click="dialog.close()"><PinoyIcon name="close" :size="22" /></button>
      <button v-if="active.id !== 'list'" class="tg-event-back" aria-label="返回活動中心" @click="open()"><PinoyIcon name="left" :size="20" /></button>
      <h2>{{ active.title }}</h2>
      <template v-if="active.id === 'list'">
        <button v-for="item in twgolifePromotions" :key="item.id" class="tg-promo-card" @click="open(item)">
          <img :src="icon(item.image)" alt="" width="1152" height="512" />
          <span><strong>{{ item.title }}</strong><small>{{ item.summary }}</small></span><PinoyIcon name="right" :size="16" />
        </button>
      </template>
      <template v-else>
        <img class="tg-promo-image" :src="icon(active.image)" alt="" width="1152" height="512" />
        <dl class="tg-promo-facts">
          <div v-for="[term, detail] in active.facts" :key="term"><dt>{{ term }}</dt><dd>{{ detail }}</dd></div>
        </dl>
        <h3>參加方式</h3>
        <ol><li v-for="step in active.steps" :key="step">{{ step }}</li></ol>
        <h3>活動規則</h3>
        <ul><li v-for="rule in active.rules" :key="rule">{{ rule }}</li></ul>
        <button class="tg-primary" @click="$emit(active.action); dialog.close()">{{ active.button }}</button>
        <p class="tg-promo-note">示範活動，沒有實際發放點數。</p>
      </template>
    </div>
  </dialog>
</template>

<style scoped>
.tg-event { text-align: center; }
.tg-event h2 { color: var(--accent); margin-bottom: 16px; font-size: 21px; }
.tg-event p, .tg-event ol, .tg-event ul { color: var(--text-secondary); line-height: 1.8; font-size: 15px; }
.tg-event ol, .tg-event ul { padding-left: 22px; text-align: left; }
.tg-event li + li { margin-top: 10px; }
.tg-event > .tg-primary { width: 100%; margin-top: 18px; }
.tg-event h3 { margin: 22px 0 8px; color: var(--accent); font-size: 16px; text-align: left; }
.tg-event-back { position: absolute; left: 10px; top: 12px; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; color: var(--text-secondary); background: #0014103b; }
.tg-promo-card { display: flex; flex-wrap: wrap; align-items: center; width: 100%; margin-bottom: 12px; border: 1px solid var(--panel-border); border-radius: 14px; overflow: hidden; background: var(--surface-inset); text-align: left; }
.tg-promo-card > img { width: 100%; height: auto; }
.tg-promo-card > span { flex: 1; min-width: 0; padding: 10px 14px 12px; }
.tg-promo-card > svg { margin-right: 14px; }
.tg-promo-card strong, .tg-promo-card small { display: block; }
.tg-promo-card small { margin-top: 3px; color: var(--text-secondary); font-size: 13px; }
.tg-promo-image { width: 100%; height: auto; border-radius: 12px; }
.tg-promo-facts { margin: 14px 0 0; text-align: left; font-size: 15px; }
.tg-promo-facts div { display: flex; gap: 14px; padding: 9px 0; border-bottom: 1px solid var(--panel-border); }
.tg-promo-facts dt { flex: 0 0 64px; color: var(--text-muted); }
.tg-promo-facts dd { margin: 0; }
.tg-event .tg-promo-note { margin-top: 10px; font-size: 13px; }
</style>
