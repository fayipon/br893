import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { canTry, checkRequest, filterGames, gameFrameUrl } from './twgolifeApi.js'

const data = JSON.parse(readFileSync(new URL('./data/twgolife.json', import.meta.url)))
const member = { user_account: '0912345678', user_nickname: '小明', user_password: 'demo1234', re_user_password: 'demo1234', verify2: 'abcd' }

test('catalog keeps the 112 captured games in their four categories', () => {
  assert.equal(new Set(data.games.map(game => game.id)).size, 112)
  assert.deepEqual(data.categories.map(({ id }) => filterGames(data.games, id).length), [61, 8, 34, 9])
  for (const id of data.latest) assert.ok(data.games.some(game => game.id === id))
  for (const game of data.games) assert.ok(existsSync(new URL(`../public/${game.image}`, import.meta.url)), game.image)
})

test('games with a closed guest trial are flagged', () => {
  assert.equal(data.games.filter(canTry).length, 89)
  assert.ok(!filterGames(data.games, 'arcade').some(canTry))
  assert.equal(canTry(undefined), false)
})

test('search matches name or exact id inside a category', () => {
  assert.deepEqual(filterGames(data.games, 'all', '495').map(game => game.id), [495])
  assert.ok(filterGames(data.games, 'fishing', '海洋').every(game => game.category === 'fishing'))
  assert.equal(filterGames(data.games, 'fishing', '百家樂').length, 0)
})

test('registration and login validate the documented fields', () => {
  assert.equal(checkRequest('register', member).error, 0)
  assert.equal(checkRequest('register', { ...member, re_user_password: 'x' }).message, '密碼和確認密碼必須一樣')
  assert.equal(checkRequest('register', { ...member, user_nickname: '一二三四五六七八九十一' }).error, 1)
  assert.equal(checkRequest('register', { ...member, verify2: '' }).message, '請輸入驗證碼')
  assert.equal(checkRequest('login', { user_account: '123', user_password: 'x' }).error, 1)
  assert.equal(checkRequest('login', { user_account: '0912345678', user_password: 'x' }).error, 0)
  assert.equal(checkRequest('registerSms', { user_account: '0912345678', sms: '' }).message, '請輸入簡訊驗證碼')
})

test('game frame url escapes the id', () => {
  assert.equal(gameFrameUrl(495), 'https://golifu.com/index/win_scr.html?id=495')
})
