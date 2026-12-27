import Link from 'next/link'
import Image from 'next/image'

import { Navigation } from '@/components/common/Navigation'
import { Footer } from '@/components/common/Footer'
import { getAllBlogPosts } from '@/lib/sanity-queries'
import { urlFor } from '@/lib/sanity'
import { ibmPlexArabic } from '@/lib/fonts'
import { BlogPageContent } from './Blogpagecontent '


export default async function BlogPage() {
  const posts = await getAllBlogPosts()

  return (
    <>
      <Navigation />
      <main className="pt-20">
        <BlogPageContent posts={posts} />

        {/* ── Free tool: Campaign Brief Builder ── */}
        <section className="bg-offwhite border-t border-border">
          <div className="max-w-[1400px] mx-auto px-6 lg:px-16 xl:px-20 py-16 lg:py-24">
            <Link
              href="/blog/campaign-brief"
              className={`group grid gap-6 md:grid-cols-[1fr_auto] md:items-end border border-border bg-white p-8 lg:p-10 transition-interactive hover:border-primary ${ibmPlexArabic.variable}`}
            >
              <div>
                <p className="text-[10px] uppercase tracking-[0.28em] text-primary font-semibold mb-3">
                  Tool
                </p>
                <h2 className="text-2xl lg:text-3xl font-black tracking-[-0.02em] mb-3 group-hover:text-primary transition-colors duration-200">
                  Campaign Brief Builder
                </h2>
                <p
                  className="arabic-plex text-sm lg:text-base text-muted-foreground leading-relaxed max-w-2xl"
                  dir="rtl"
                  lang="ar"
                >
                  أداة مجانية في 5 خطوات: جاوب على الأسئلة، راجع إجاباتك، ونزّل بريف الحملة كملف PDF
                  جاهز للمصمم أو الوكالة.
                </p>
              </div>
              <span className="inline-flex items-center gap-2 whitespace-nowrap border border-primary px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.28em] text-primary group-hover:bg-primary group-hover:text-white transition-interactive">
                Open the tool →
              </span>
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}