<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import PinoyIcon from './PinoyIcon.vue'
import TwGolifeAccount from './TwGolifeAccount.vue'
import data from '../data/twgolife.json'
import { filterGames, gameFrameUrl } from '../twgolifeApi'
import '../styles/twgolife.css'

const baseUrl = import.meta.env.BASE_URL
const asset = path => `${baseUrl}${path}`
const params = new URLSearchParams(location.search)
const homeUrl = `${baseUrl}?page=twgolife`
const gameUrl = game => `${homeUrl}&game=${game.id}`
const categoryUrl = id => id === 'all' ? homeUrl : `${homeUrl}&category=${id}`
const categories = [{ id: 'all', name: '全部' }, ...data.categories].map(item => ({ ...item, count: filterGames(data.games, item.id).length }))
const categoryName = id => categories.find(item => item.id === id)?.name

const requestedGame = params.get('game')
const game = data.games.find(item => String(item.id) === requestedGame)
const category = ref(categories.some(item => item.id === params.get('category')) ? params.get('category') : 'all')
const keyword = ref('')
const games = computed(() => filterGames(data.games, category.value, keyword.value))
const latest = data.latest.map(id => data.games.find(item => item.id === id))
const related = game ? data.games.filter(item => item.category === game.category && item.id !== game.id).slice(0, 6) : []
const playing = ref(false)
const player = ref(null)
const dialog = ref(null)
const accountMode = ref('login')
const dialogOpen = ref(false)

if (game) document.title = `${game.name} · TwGolife`
watch(category, id => history.replaceState(null, '', categoryUrl(id)))
watch(dialogOpen, open => { document.body.style.overflow = open ? 'hidden' : '' })

async function openAccount(mode) {
  accountMode.value = mode
  dialogOpen.value = true
  await nextTick()
  dialog.value.showModal()
}
async function play() {
  playing.value = true
  await nextTick()
  player.value.focus()
}
</script>

<template>
  <div class="tg-page">
    <a class="skip-link" href="#tg-main">跳至主要內容</a>
    <div class="tg-shell">
      <header class="tg-header">
        <a class="tg-brand" :href="homeUrl" aria-label="TwGolife 首頁"><span aria-hidden="true">G</span>Tw<b>Golife</b></a>
        <div><button class="tg-secondary" @click="openAccount('login')">登入</button><button class="tg-primary" @click="openAccount('register')">註冊</button></div>
      </header>

      <main v-if="requestedGame" id="tg-main">
        <a class="tg-back" :href="game ? categoryUrl(game.category) : homeUrl"><PinoyIcon name="left" :size="16" />{{ game ? `返回${categoryName(game.category)}` : '返回遊戲列表' }}</a>
        <template v-if="game">
          <section class="tg-game-head">
            <img :src="asset(game.image)" alt="" width="240" height="240" />
            <div><small>{{ categoryName(game.category) }} · ID {{ game.id }}</small><h1>{{ game.name }}</h1><p>訪客試玩，由 golifu.com 提供。</p></div>
          </section>
          <section class="tg-player" :class="{ playing }" aria-label="遊戲畫面">
            <iframe v-if="playing" ref="player" :src="gameFrameUrl(game.id)" :title="`${game.name} 試玩`" allow="autoplay; fullscreen" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-pointer-lock allow-modals" referrerpolicy="no-referrer" />
            <button v-else class="tg-primary" @click="play">開始試玩</button>
          </section>
          <p class="tg-player-note"><span>部分遊戲未開放訪客試玩，畫面可能是空白。</span><a :href="gameFrameUrl(game.id)" target="_blank" rel="noopener noreferrer">在新分頁開啟</a></p>
          <section class="tg-section" aria-labelledby="tg-related"><h2 id="tg-related">更多{{ categoryName(game.category) }}</h2><div class="tg-grid"><a v-for="item in related" :key="item.id" class="tg-game" :href="gameUrl(item)"><img :src="asset(item.image)" alt="" width="240" height="240" loading="lazy" /><span>{{ item.name }}</span></a></div></section>
        </template>
        <div v-else class="tg-empty"><h1>找不到這款遊戲</h1><p>它可能已經下架，請回列表選擇其他遊戲。</p></div>
      </main>

      <main v-else id="tg-main">
        <h1 class="sr-only">TwGolife 遊戲大廳</h1>
        <section class="tg-section tg-latest" aria-labelledby="tg-latest"><h2 id="tg-latest">最新遊戲</h2><div class="tg-rail"><a v-for="item in latest" :key="item.id" class="tg-game" :href="gameUrl(item)"><img :src="asset(item.image)" alt="" width="240" height="240" /><span>{{ item.name }}</span></a></div></section>
        <section class="tg-section" aria-labelledby="tg-list">
          <div class="tg-list-head"><h2 id="tg-list">遊戲列表</h2><label class="tg-search"><PinoyIcon name="search" :size="17" /><input v-model="keyword" type="search" aria-label="搜尋遊戲名稱或 ID" placeholder="搜尋名稱或 ID" /></label></div>
          <div class="tg-tabs" role="group" aria-label="遊戲分類"><button v-for="item in categories" :key="item.id" :aria-pressed="category === item.id" @click="category = item.id">{{ item.name }}<small>{{ item.count }}</small></button></div>
          <p class="sr-only" role="status">共 {{ games.length }} 款遊戲</p>
          <div v-if="games.length" class="tg-grid"><a v-for="item in games" :key="item.id" class="tg-game" :href="gameUrl(item)"><img :src="asset(item.image)" alt="" width="240" height="240" loading="lazy" decoding="async" /><span>{{ item.name }}</span></a></div>
          <div v-else class="tg-empty"><p>這個分類沒有符合「{{ keyword }}」的遊戲。</p><button class="tg-secondary" @click="keyword = ''; category = 'all'">清除搜尋條件</button></div>
        </section>
      </main>

      <footer class="tg-footer"><a :href="baseUrl"><PinoyIcon name="left" :size="14" />專案入口</a><span>介面示範，非官方網站 · 未滿 18 歲請勿使用</span></footer>
    </div>

    <dialog ref="dialog" class="tg-dialog" aria-label="會員帳號" @click="event => { if (event.target === dialog) dialog.close() }" @close="dialogOpen = false">
      <div v-if="dialogOpen" class="tg-dialog-body"><button class="tg-close" aria-label="關閉" @click="dialog.close()"><PinoyIcon name="close" :size="20" /></button><TwGolifeAccount :key="accountMode" :mode="accountMode" @change-mode="accountMode = $event" /></div>
    </dialog>
  </div>
</template>
