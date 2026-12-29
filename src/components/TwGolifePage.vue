<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import PinoyIcon from './PinoyIcon.vue'
import BannerTypeSwitch from './BannerTypeSwitch.vue'
import GameBrightnessControl from './GameBrightnessControl.vue'
import TwGolifeAccount from './TwGolifeAccount.vue'
import TwGolifeActivities from './TwGolifeActivities.vue'
import TwGolifeHero from './TwGolifeHero.vue'
import TwGolifePopup from './TwGolifePopup.vue'
import TwGolifeWelcome from './TwGolifeWelcome.vue'
import { useGameBrightness } from '../gameBrightness'
import data from '../data/twgolife.json'
import { canTry, filterGames, gameFrameUrl } from '../twgolifeApi'
import '../styles/twgolife.css'

const baseUrl = import.meta.env.BASE_URL
const asset = path => `${baseUrl}${path}`
const icon = name => asset(`assets/twgolife/${name}.webp`)
const logo = asset('assets/twgolife/xibagou-logo.svg')
const params = new URLSearchParams(location.search)
const homeUrl = `${baseUrl}?page=twgolife`
const gameUrl = game => `${homeUrl}&game=${game.id}`
const categoryUrl = id => id === 'hot' ? homeUrl : `${homeUrl}&category=${id}`
const categories = [
  { id: 'hot', name: '熱門' },
  ...data.categories,
  { id: 'all', name: '全部', icon: 'gamepad' },
]
const saved = { id: 'saved', name: '我的收藏', icon: 'star' }
const views = [...categories, saved]
const categoryName = id => views.find(item => item.id === id)?.name
const byId = id => data.games.find(item => item.id === id)
const requestedGame = params.get('game')
const game = byId(Number(requestedGame))
const category = ref(categoryName(params.get('category')) ? params.get('category') : 'hot')
const keyword = ref('')
const searchInput = ref(null)
const searching = ref(false)
const catalogue = ref(null)
// The list's 試玩 label links here with play=1 and starts right away.
const playing = ref(canTry(game) && params.has('play'))
const player = ref(null)
const dialog = ref(null)
const panel = ref('')
const activities = ref(null)
const welcoming = ref(false)
// The greeting opens by itself once per browser session, on the lobby only.
const greeting = ref(false)
const greetedKey = 'twgolife.greeted'
if (!requestedGame) {
  try {
    greeting.value = !sessionStorage.getItem(greetedKey)
    sessionStorage.setItem(greetedKey, '1')
  } catch { /* Without storage it would open on every page, so leave it closed. */ greeting.value = false }
}
const inviteUrl = new URL(homeUrl, location.href).href
const inviteInput = ref(null)
const copied = ref('')
const { gameBrightness } = useGameBrightness()
const bannerLabels = { label: '主視覺動態', motionText: '播放動態', imageText: '靜態圖片' }

const favoritesKey = 'twgolife.favorites'
const favorites = ref([])
try {
  const ids = JSON.parse(localStorage.getItem(favoritesKey))
  if (Array.isArray(ids)) favorites.value = ids.filter(byId)
} catch { /* Storage is optional in private browsing. */ }

function toggleFavorite(id) {
  favorites.value = favorites.value.includes(id) ? favorites.value.filter(value => value !== id) : [id, ...favorites.value]
  try { localStorage.setItem(favoritesKey, JSON.stringify(favorites.value)) } catch { /* Keep in memory. */ }
}

const featured = [495, 138, 136, 496, 449, 28, 497, 259, 156, 295, 299, 288, 459, 108, 120, 119, 296, 222].map(byId)
const batch = ref(0)
const latest = data.latest.map(byId)
const groups = data.categories.map(item => ({ ...item, games: filterGames(data.games, item.id) }))
const sections = computed(() => {
  if (game) {
    const related = filterGames(data.games, game.category).filter(item => item !== game)
    return [{ id: game.category, name: `更多${categoryName(game.category)}`, games: related.slice(0, 6) }]
  }
  if (category.value === 'hot' && !keyword.value.trim()) {
    return [
      { id: 'featured', name: '熱門推薦', icon: 'trophy', games: featured.slice(batch.value, batch.value + 6) },
      { id: 'latest', name: '最新遊戲', icon: 'hot', games: latest },
      ...groups.map(group => ({ ...group, games: group.games.slice(0, 6), total: group.games.length })),
    ]
  }
  const view = views.find(item => item.id === category.value)
  const items = view === saved ? favorites.value.map(byId) : data.games
  const games = filterGames(items, ['hot', 'saved'].includes(view.id) ? 'all' : view.id, keyword.value)
  const name = keyword.value.trim() ? '搜尋結果' : view.id === 'all' ? '全部遊戲' : view.name
  return [{ ...view, name, games }]
})

if (game) document.title = `${game.name} · 西八狗`
watch(category, id => history.replaceState(null, '', categoryUrl(id)))

async function openPanel(name) {
  panel.value = name
  await nextTick()
  if (!dialog.value.open) dialog.value.showModal()
  dialog.value.scrollTop = 0
}

async function copyInvite() {
  try {
    await navigator.clipboard.writeText(inviteUrl)
    copied.value = '已複製連結。示範活動，沒有實際發放點數。'
  } catch {
    inviteInput.value.focus()
    copied.value = '無法自動複製，請手動複製上方連結。'
  }
}

async function showGames(id) {
  dialog.value.close()
  if (requestedGame) {
    location.href = categoryUrl(id)
    return
  }
  category.value = id
  searching.value = false
  keyword.value = ''
  await nextTick()
  if (id === 'hot') window.scrollTo(0, 0)
  else catalogue.value.scrollIntoView()
}

async function toggleSearch() {
  searching.value = !searching.value
  keyword.value = ''
  if (searching.value) {
    await nextTick()
    searchInput.value.focus()
  }
}

async function play() {
  playing.value = true
  await nextTick()
  player.value.focus()
}
</script>

<template>
  <div id="tg-top" class="tg-page" :style="{ '--game-brightness': gameBrightness / 100 }">
    <a class="skip-link" href="#tg-main">跳至主要內容</a>
    <aside class="desktop-design-tools" aria-label="預覽設定">
      <a class="tg-secondary" :href="baseUrl"><PinoyIcon name="left" :size="16" />專案入口</a>
      <BannerTypeSwitch v-if="!requestedGame" compact v-bind="bannerLabels" />
      <GameBrightnessControl compact label="遊戲圖片亮度" />
      <button class="tg-secondary tg-watch" @click="welcoming = true"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M7 4.5v15l12.5-7.5z" /></svg>看註冊動畫</button><button class="tg-secondary tg-watch" @click="greeting = true"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M7 4.5v15l12.5-7.5z" /></svg>看彈出視窗</button>
    </aside>

    <div class="mobile-shell tg-shell">
      <header class="site-header tg-header">
        <button type="button" class="tg-secondary tg-menu" aria-label="開啟選單" @click="openPanel('menu')"><PinoyIcon name="menu" /></button>
        <a class="tg-brand" :href="homeUrl" aria-label="西八狗 首頁"><img :src="logo" alt="" width="628" height="208" /></a>
        <button class="tg-secondary" @click="openPanel('login')">登入</button>
        <button class="tg-primary" @click="openPanel('register')">註冊</button>
      </header>

      <main id="tg-main" :class="{ 'tg-detail': requestedGame }">
        <template v-if="requestedGame">
          <a class="tg-back" :href="game ? categoryUrl(game.category) : homeUrl"><PinoyIcon name="left" :size="16" />{{ game ? `返回${categoryName(game.category)}` : '返回遊戲列表' }}</a>
          <template v-if="game">
            <section class="tg-game-head">
              <img :src="asset(game.image)" alt="" width="240" height="240" />
              <div>
                <small>{{ categoryName(game.category) }} · ID {{ game.id }}</small>
                <h1>{{ game.name }}</h1>
                <button class="tg-save" :aria-pressed="favorites.includes(game.id)" @click="toggleFavorite(game.id)">
                  <img :src="icon('star')" alt="" />{{ favorites.includes(game.id) ? '已收藏' : '加入收藏' }}
                </button>
              </div>
            </section>
            <section class="tg-player" :class="{ playing }" aria-label="遊戲畫面">
              <iframe v-if="playing" ref="player" :src="gameFrameUrl(game.id)" :title="`${game.name} 試玩`" allow="autoplay; fullscreen" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-pointer-lock allow-modals" referrerpolicy="no-referrer" />
              <template v-else-if="!canTry(game)">
                <img :src="asset(game.image)" alt="" />
                <strong>官方未開放試玩</strong>
                <a class="tg-primary" :href="categoryUrl('all')">看其他遊戲</a>
                <small>有「試玩」標籤的遊戲可以直接玩</small>
              </template>
              <template v-else>
                <img :src="asset(game.image)" alt="" />
                <button class="tg-primary" @click="play"><PinoyIcon name="gamepad" />開始試玩</button>
                <small>訪客試玩由 golifu.com 提供</small>
              </template>
            </section>
            <p v-if="canTry(game)" class="tg-player-note">遊戲載入可能需要十幾秒。沒有畫面時，請<a :href="gameFrameUrl(game.id)" target="_blank" rel="noopener noreferrer">在新分頁開啟</a>。</p>
          </template>
          <div v-else class="tg-empty"><h1>找不到這款遊戲</h1><p>它可能已經下架，請回列表選擇其他遊戲。</p></div>
        </template>

        <template v-else>
          <h1 class="sr-only">西八狗 遊戲大廳</h1>
          <TwGolifeHero :home-url="homeUrl" :paused="!!panel || welcoming || greeting || !!activities?.active" @login="openPanel('login')" @register="openPanel('register')" @invite="copied = ''; openPanel('invite')" />
          <TwGolifeActivities ref="activities" @register="openPanel('register')" @login="openPanel('login')" @invite="copied = ''; openPanel('invite')" />

          <div ref="catalogue" class="tg-catalogue">
            <div class="notice-search">
              <div v-if="!searching" class="notice-bar">
                <img :src="icon('speaker')" alt="" width="25" height="25" />
                <p>歡迎來到 <strong>西八狗</strong>！共 {{ data.games.length }} 款遊戲</p>
              </div>
              <label v-else class="tg-search">
                <PinoyIcon name="search" :size="19" />
                <input ref="searchInput" v-model="keyword" type="search" aria-label="搜尋遊戲名稱或 ID" placeholder="搜尋遊戲名稱或 ID" @keydown.esc.prevent="toggleSearch" />
              </label>
              <button class="tg-secondary" :aria-label="searching ? '關閉搜尋' : '搜尋遊戲'" :aria-expanded="searching" @click="toggleSearch">
                <PinoyIcon :name="searching ? 'close' : 'search'" :size="23" />
              </button>
            </div>
            <div class="tg-tabs" role="group" aria-label="遊戲分類">
              <button v-for="item in categories" :key="item.id" :aria-pressed="category === item.id" @click="category = item.id">
                <span><img :src="icon(item.icon || item.id)" alt="" /></span>{{ item.name }}
              </button>
            </div>
          </div>
        </template>

        <template v-if="!requestedGame || game">
          <section v-for="section in sections" :key="section.id" class="game-section" :aria-labelledby="`tg-${section.id}`">
            <div class="section-heading">
              <h2 :id="`tg-${section.id}`"><img :src="icon(section.icon || section.id)" alt="" width="26" height="26" />{{ section.name }}</h2>
              <button v-if="section.id === 'featured'" class="tg-more" @click="batch = (batch + 6) % featured.length"><PinoyIcon name="refresh" :size="16" />換一批</button>
              <button v-else-if="section.total" class="tg-more" @click="showGames(section.id)">查看全部 {{ section.total }}<PinoyIcon name="right" :size="14" /></button>
              <span v-else class="game-count" role="status">共 {{ section.games.length }} 款</span>
            </div>
            <div v-if="section.games.length" class="game-grid">
              <div v-for="item in section.games" :key="item.id" class="tg-game">
                <a :href="gameUrl(item)"><img :src="asset(item.image)" :alt="item.name" width="240" height="240" loading="lazy" decoding="async" /></a>
                <a v-if="canTry(item)" class="tg-trial" :href="`${gameUrl(item)}&play=1`" :aria-label="`試玩 ${item.name}`"><span>試玩</span></a>
              </div>
            </div>
            <div v-else class="tg-empty">
              <template v-if="keyword.trim()">
                <p>找不到符合「{{ keyword }}」的遊戲。</p>
                <button class="tg-secondary" @click="keyword = ''; searchInput.focus()">清除搜尋條件</button>
              </template>
              <template v-else>
                <p>還沒有收藏。打開遊戲頁，點「加入收藏」就能在這裡找到它。</p>
                <button class="tg-primary" @click="showGames('all')">探索遊戲</button>
              </template>
            </div>
          </section>
        </template>
      </main>

      <footer class="tg-footer">
        <div class="tg-footer-links">
          <a class="tg-brand" :href="homeUrl" aria-label="西八狗 首頁"><img :src="logo" alt="" width="628" height="208" /></a>
          <a :href="baseUrl"><PinoyIcon name="left" :size="15" />專案入口</a>
          <a class="tg-to-top" href="#tg-top">回到頂部<PinoyIcon name="right" :size="15" /></a>
        </div>
        <p class="tg-footer-note">
          <span class="tg-age" aria-hidden="true">18+</span>未滿 18 歲請勿使用
          <span>非官方示範網站</span>
        </p>
      </footer>
      <nav v-if="!requestedGame" class="bottom-nav" aria-label="主要導覽">
        <button :class="{ active: category === 'hot' }" @click="showGames('hot')"><img :src="icon('home')" alt="" />首頁</button>
        <button @click="activities.open()"><img :src="icon('gift')" alt="" />活動</button>
        <button class="tg-browse" :class="{ active: !['hot', 'saved'].includes(category) }" @click="showGames('all')"><img :src="icon('gamepad')" alt="" />遊戲大廳</button>
        <button :class="{ active: category === 'saved' }" @click="showGames('saved')"><img :src="icon('star')" alt="" />收藏</button>
        <button @click="openPanel('login')"><img :src="icon('profile')" alt="" />會員</button>
      </nav>
    </div>

    <dialog ref="dialog" class="tg-dialog" :class="{ 'tg-drawer': panel === 'menu' }" :aria-label="{ menu: '選單', invite: '邀請好友' }[panel] ?? '會員帳號'" @click.self="dialog.close()" @close="panel = ''">
      <div v-if="panel" class="tg-dialog-body">
        <button class="tg-close" aria-label="關閉" @click="dialog.close()"><PinoyIcon name="close" :size="22" /></button>
        <template v-if="panel === 'menu'">
          <a class="tg-brand" :href="homeUrl" aria-label="西八狗 首頁"><img :src="logo" alt="" width="628" height="208" /></a>
          <div class="tg-drawer-auth">
            <button class="tg-secondary" @click="openPanel('login')">登入</button>
            <button class="tg-primary" @click="openPanel('register')">註冊</button>
          </div>
          <button v-for="item in views" :key="item.id" class="tg-drawer-link" @click="showGames(item.id)">
            <img :src="icon(item.icon || item.id)" alt="" />{{ item.name }}<PinoyIcon name="right" :size="16" />
          </button>
          <BannerTypeSwitch v-if="!requestedGame" compact v-bind="bannerLabels" />
          <GameBrightnessControl compact label="遊戲圖片亮度" />
          <button class="tg-secondary tg-watch" @click="dialog.close(); welcoming = true"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M7 4.5v15l12.5-7.5z" /></svg>看註冊動畫</button><button class="tg-secondary tg-watch" @click="dialog.close(); greeting = true"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M7 4.5v15l12.5-7.5z" /></svg>看彈出視窗</button>
          <a class="tg-back" :href="baseUrl"><PinoyIcon name="left" :size="14" />專案入口</a>
        </template>
        <div v-else-if="panel === 'invite'" class="tg-invite">
          <img :src="icon('gift')" alt="" />
          <h2>邀請好友贈 1000 點</h2>
          <p>複製連結，傳給好友一起玩。</p>
          <input ref="inviteInput" class="tg-invite-link" :value="inviteUrl" readonly aria-label="邀請連結" @focus="$event.target.select()" />
          <button class="tg-primary" @click="copyInvite">複製連結</button>
          <p role="status">{{ copied || '示範活動，沒有實際發放點數。' }}</p>
        </div>
        <TwGolifeAccount v-else :key="panel" :mode="panel" @change-mode="openPanel" @registered="dialog.close(); welcoming = true" />
      </div>
    </dialog>
    <TwGolifePopup v-if="greeting" @close="greeting = false" @register="greeting = false; openPanel('register')" />
    <TwGolifeWelcome v-if="welcoming" @close="welcoming = false" />
  </div>
</template>
