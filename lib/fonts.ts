import { IBM_Plex_Sans_Arabic } from 'next/font/google'

/*
 * IBM Plex Sans Arabic — the brief builder's Arabic face.
 *
 * Declared once, here, so the tool route and the /blog card that links to it
 * share a single definition and the same CSS variable (--font-campaign-arabic).
 * The variable only lands on the elements that opt in (the tool page wrapper,
 * the blog card), so the rest of the site keeps loading Bricolage + Noto Naskh
 * Arabic from `app/layout.tsx`.
 */
export const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-campaign-arabic',
  display: 'swap',
})
