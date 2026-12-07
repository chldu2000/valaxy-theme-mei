import { defineSiteConfig } from 'valaxy'

export default defineSiteConfig({
  lang: 'zh-CN',
  title: 'Valaxy Theme Mei',
  url: 'https://example.com/',
  author: {
    avatar: 'https://github.com/chldu2000.png',
    name: 'chldu2000',
  },
  description: 'Valaxy Theme Mei Preview.',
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
