import { defineSiteConfig } from 'valaxy'

export default defineSiteConfig({
  lang: 'zh-CN',
  title: 'Valaxy Theme MEI',
  url: 'https://mei.afool.top/',
  author: {
    avatar: 'https://github.com/chldu2000.png',
    name: 'chldu2000',
  },
  description: 'Valaxy Theme MEI Preview.',
  social: [
    {
      name: 'GitHub',
      link: 'https://github.com/chldu2000',
      icon: 'i-ri-github-line',
      color: '#6e5494',
    },
  ],

  comment: {
    enable: false,
  },

  // Word counts feed the density bars on /posts.
  statistics: {
    enable: true,
  },
})
