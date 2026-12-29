import { createApp, defineAsyncComponent } from 'vue'
import App from './App.vue'
import DesignPreview from './components/DesignPreview.vue'
import ProjectHub from './components/ProjectHub.vue'
import './styles/backgrounds.css'
import './styles/home.css'
import './styles/ipa.css'

const searchParams = new URLSearchParams(location.search)
const isDesign = searchParams.get('page') === 'design'
const isPreview = searchParams.get('preview') === '1'
const isIpa = searchParams.get('page') === 'ipa' || (isDesign && searchParams.get('site') === 'ipa')
const isPinoyPlay = searchParams.get('page') === 'pinoyplay' || (isDesign && searchParams.get('site') === 'pinoyplay')
const isTwGolife = searchParams.get('page') === 'twgolife'
const isBr893 = !isIpa && !isPinoyPlay && !isTwGolife && (searchParams.get('page') === 'br893' || searchParams.has('background'))
const isSite = isIpa || isPinoyPlay || isTwGolife || isBr893
const site = isTwGolife ? 'twgolife' : isPinoyPlay ? 'pinoyplay' : isIpa ? 'ipa' : 'br893'
const siteName = isTwGolife ? '西八狗' : isPinoyPlay ? 'PinoyPlay' : isIpa ? 'Jito' : 'BR893'
const page = isTwGolife
  ? isPreview ? DesignPreview : defineAsyncComponent(() => import('./components/TwGolifePage.vue'))
  : isPinoyPlay
  ? isPreview && !isDesign ? DesignPreview : defineAsyncComponent(() => isDesign ? import('./components/PinoyDesignPage.vue') : import('./components/PinoyPlayPage.vue'))
  : isDesign
  ? defineAsyncComponent(() => import('./components/DesignPage.vue'))
  : isPreview ? DesignPreview : isSite ? App : ProjectHub

document.documentElement.classList.toggle('ipa-theme', isIpa)
document.documentElement.classList.toggle('pinoyplay-theme', isPinoyPlay)
document.documentElement.classList.toggle('twgolife-theme', isTwGolife && !isPreview)
if (isTwGolife) {
  const icon = document.createElement('link')
  icon.rel = 'icon'
  icon.href = `${import.meta.env.BASE_URL}assets/twgolife/xibagou.webp`
  document.head.append(icon)
}
document.documentElement.lang = isDesign ? 'en' : isPreview || !isSite || isTwGolife ? 'zh-Hant' : isPinoyPlay || isIpa ? 'en' : 'pt-BR'
document.title = isDesign ? `${siteName} · Design` : isPreview ? `${siteName} · 設計預覽` : isTwGolife ? '西八狗 · 遊戲大廳' : isSite ? `${siteName} · Homepage Design` : 'Project Hub · 專案入口'
document.querySelector('meta[name="description"]').content = isDesign
  ? `${siteName} design library: colors, typography, icons and banners.`
  : isPinoyPlay ? 'PinoyPlay — red, white and blue static homepage with Slot Daily Rebate.'
    : isPreview ? `${siteName} 響應式設計預覽，切換裝置尺寸與背景。`
    : isTwGolife ? '西八狗 遊戲大廳介面示範：註冊、登入、遊戲分類與單一遊戲頁。'
    : isIpa ? 'Jito Gaming — Burgundy homepage design preview.'
      : isBr893 ? 'BR893 — prévia estática do design da página inicial.'
        : '從專案入口探索 BR893、Jito、PinoyPlay、西八狗 網站與 Design 設計展示。'
document.querySelector('meta[name="theme-color"]').content = isTwGolife ? '#072824' : isPinoyPlay ? '#ffffff' : isIpa ? '#240b12' : '#281538'
createApp(page, isDesign || isPreview || isSite ? { site } : undefined).mount('#app')
