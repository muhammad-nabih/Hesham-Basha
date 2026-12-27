import type { Metadata } from 'next'
import { IBM_Plex_Sans_Arabic } from 'next/font/google'

import { Navigation } from '@/components/common/Navigation'
import { Footer } from '@/components/common/Footer'
import { BriefWizard } from '@/components/campaign-brief/BriefWizard'
import type { BriefContact } from '@/components/campaign-brief/BriefDocument'

/*
 * The brief builder's own Arabic face. Scoped to this route: the variable lands
 * on the page wrapper (and the print document) in `app/globals.css`, so the rest
 * of the site keeps loading only Bricolage + Noto Naskh Arabic from `app/layout.tsx`.
 */
const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-campaign-arabic',
  display: 'swap',
})

/* The studio contacts printed at the end of the brief (same as the site footer). */
const CONTACT: BriefContact = {
  name: 'Hesham Basha',
  whatsapp: 'https://wa.me/201092796730',
  whatsappLabel: '+20 10 92796730',
  linkedin: 'https://www.linkedin.com/in/hesham-basha-4295b5318/',
}

export const metadata: Metadata = {
  title: 'Campaign Brief Builder — Hesham Basha',
  description:
    'أداة مجانية لبناء بريف حملة واضح في 5 خطوات: جاوب على الأسئلة، راجع إجاباتك، ونزّل ملف PDF تبعته للمصمم أو الوكالة.',
  openGraph: {
    title: 'Campaign Brief Builder — Hesham Basha',
    description:
      'جاوب على الأسئلة، راجع إجاباتك، ونزّل بريف الحملة كملف PDF جاهز للمصمم أو الوكالة.',
    type: 'website',
  },
}

export default function CampaignBriefPage() {
  return (
    <div className={`campaign-brief-page ${ibmPlexArabic.variable}`}>
      <Navigation />
      <main className="pt-20" dir="rtl" lang="ar">
        <BriefWizard contact={CONTACT} />
      </main>
      <Footer />
    </div>
  )
}
