import { COMPANY } from '@/lib/data';

export default function manifest() {
  return {
    name: COMPANY.legalName,
    short_name: 'PyTech',
    description: COMPANY.description,
    start_url: '/',
    display: 'standalone',
    background_color: '#05070d',
    theme_color: '#05070d',
    categories: ['business', 'technology', 'productivity'],
    icons: [
      // app/icon.png has a dark background; pt-logo.png is white on transparent and vanishes on light launchers.
      { src: '/icon.png', sizes: '1024x1024', type: 'image/png', purpose: 'any' },
    ],
  };
}
