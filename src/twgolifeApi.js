// golifu.com 的四組接口定義。該站沒有開放 CORS，GitHub Pages 無法直接以 AJAX 呼叫，
// 因此帳號流程只在本機檢查欄位並回傳相同格式的示範結果，不會送出任何資料。
export const API_ORIGIN = 'https://golifu.com'

export const endpoints = {
  registerCaptcha: { method: 'GET', path: '/index/verify2.html', fields: [] },
  register: { method: 'POST', path: '/index/regist_page_1.html', fields: ['user_account', 'user_nickname', 'user_password', 're_user_password', 'verify2'] },
  resendSms: { method: 'GET', path: '/index/re_send_sms.html', fields: [] },
  registerSms: { method: 'POST', path: '/index/regist_page_2.html', fields: ['user_account', 'sms'] },
  login: { method: 'POST', path: '/index/login_chk.html', fields: ['user_account', 'user_password'] },
  lobby: { method: 'GET', path: '/index/login.html?init=1', fields: [] },
  game: { method: 'GET', path: '/index/go3.html', fields: ['id'] },
}

export const SMS_RESEND_SECONDS = 120
export const officialLobbyUrl = `${API_ORIGIN}${endpoints.lobby.path}`
export const officialLineLoginUrl = `${API_ORIGIN}/index/init.html`
// 官方的 iframe 遊戲頁，載入後會自行呼叫 go3.html 並開啟試玩網址。
export const gameFrameUrl = id => `${API_ORIGIN}/index/win_scr.html?id=${encodeURIComponent(id)}`

// 官方關閉訪客試玩的遊戲在 twgolife.json 標為 "trial": false。
export const canTry = game => !!game && game.trial !== false

const labels = {
  user_account: '手機號碼',
  user_nickname: '暱稱',
  user_password: '密碼',
  re_user_password: '確認密碼',
  verify2: '驗證碼',
  sms: '簡訊驗證碼',
}
const reply = (error, message) => ({ error, message, data: null, url: null })

export function checkRequest(name, values) {
  const missing = endpoints[name].fields.find(field => !String(values[field] ?? '').trim())
  if (missing) return reply(1, `請輸入${labels[missing] ?? missing}`)
  if ('user_account' in values && !/^09\d{8}$/.test(values.user_account)) return reply(1, '手機號碼格式為 09 開頭的 10 碼數字')
  if (name === 'register') {
    if ([...values.user_nickname.trim()].length > 10) return reply(1, '暱稱最多 10 個字元')
    if (values.user_password !== values.re_user_password) return reply(1, '密碼和確認密碼必須一樣')
  }
  return reply(0, '成功')
}

export function filterGames(games, category = 'all', keyword = '') {
  const text = keyword.trim().toLowerCase()
  return games.filter(game => (category === 'all' || game.category === category) && (!text || game.name.toLowerCase().includes(text) || String(game.id) === text))
}
