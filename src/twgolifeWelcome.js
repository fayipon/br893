const asset = name => `${import.meta.env.BASE_URL}assets/twgolife/welcome/${name}`

export const welcomeClip = asset('welcome.mp4')
export const welcomePoster = asset('welcome.webp')

let coins
export function coinSound() {
  coins ??= Object.assign(new Audio(asset('coins.wav')), { preload: 'auto' })
  return coins
}
// Called on the SMS step so the clip is ready when registration completes.
export function preloadWelcome() {
  coinSound()
  fetch(welcomeClip).catch(() => {})
}
