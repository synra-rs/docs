import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import './shared/styles/tokens.css'
import './shared/styles/chrome.css'
import './shared/styles/home.css'

export const synraTheme = {
  extends: DefaultTheme,
} satisfies Theme

export default synraTheme
