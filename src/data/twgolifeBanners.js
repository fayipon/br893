const art = name => `assets/twgolife/${name}.webp`

// Frames are percentages of the 1152 × 512 composition.
export const twgolifeBanners = [
  {
    action: 'register',
    variant: 'register',
    alt: '註冊送 1000 點，爽的掉出來',
    image: art('register'),
    backgroundImage: art('register-backdrop'),
    lettering: [
      { id: 'reaction', image: art('register-maid'), frame: { left: 0, top: 0, width: 55.5556, height: 100 } },
      { id: 'headline', image: art('register-title'), frame: { left: 57.29, top: 0.78, width: 33.68, height: 20.9 } },
      { id: 'amount', image: art('register-amount'), origin: '75% 37%', frame: { left: 52.26, top: 19.53, width: 45.83, height: 34.96 } },
      { id: 'tagline', image: art('register-tag'), frame: { left: 56.42, top: 52.34, width: 38.19, height: 29.3 } },
      { id: 'coin', image: art('daily-coin'), frame: { left: 55, top: 82, width: 5.4, height: 11.2 } },
    ],
  },
  {
    action: 'login',
    variant: 'daily',
    alt: '每日登入送 1000 點',
    image: art('daily'),
    backgroundImage: art('daily-backdrop'),
    lettering: [
      { id: 'owner', image: art('daily-owner'), frame: { left: -7.64, top: -6.05, width: 39.41, height: 111.52 } },
      { id: 'manager', image: art('daily-manager'), frame: { left: 56.77, top: -5.47, width: 48.09, height: 111.33 } },
      { id: 'headline', image: art('daily-title'), frame: { left: 26.91, top: 6.64, width: 34.72, height: 23.54 } },
      { id: 'amount', image: art('daily-amount'), origin: '44.5% 44%', frame: { left: 23.09, top: 25.78, width: 42.71, height: 36.21 } },
      { id: 'credit', image: art('daily-credit'), frame: { left: 1.22, top: 93.55, width: 17.62, height: 4.49 } },
    ],
  },
  {
    action: 'invite',
    variant: 'invite',
    alt: '邀請好友贈 1000 點。博美三人組：崩老頭、貧乏人、呸！',
    image: art('invite'),
    backgroundImage: art('invite-backdrop'),
    lettering: [
      { id: 'orange', image: art('invite-orange'), frame: { left: 51.22, top: 42.38, width: 34.66, height: 60.94 } },
      { id: 'gray', image: art('invite-gray'), frame: { left: 78.65, top: 4.88, width: 24.42, height: 98.44 } },
      { id: 'white', image: art('invite-white'), frame: { left: 30.90, top: 45.51, width: 28.01, height: 57.81 } },
      { id: 'headline', image: art('invite-headline'), frame: { left: 1.04, top: 2.73, width: 34.72, height: 19.02 } },
      { id: 'amount', image: art('daily-amount'), origin: '18% 37%', frame: { left: -0.35, top: 20.31, width: 38.19, height: 32.38 } },
      { id: 'say-white', image: art('invite-say-white'), frame: { left: 40.10, top: 31.25, width: 15.10, height: 22.27 } },
      { id: 'say-orange', image: art('invite-say-orange'), frame: { left: 59.90, top: 23.05, width: 15.06, height: 22.46 } },
      { id: 'say-gray', image: art('invite-say-gray'), frame: { left: 68.58, top: 1.17, width: 21.53, height: 27.44 } },
      { id: 'spit', image: art('invite-spit'), frame: { left: 70.75, top: 29.30, width: 20.83, height: 29.30 } },
      { id: 'credit', image: art('daily-credit'), frame: { left: 1.22, top: 80.47, width: 17.62, height: 4.49 } },
    ],
  },
]
