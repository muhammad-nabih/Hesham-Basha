import Image from 'next/image'

import { SECTIONS, sectionBlocks, type Answers } from './brief-schema'

export interface BriefContact {
  name: string
  whatsapp: string
  whatsappLabel: string
  linkedin: string
}

interface BriefDocumentProps {
  answers: Answers
  contact: BriefContact
}

/**
 * The print-only brief. Hidden on screen (`.cb-doc`), shown by the print rules
 * in `app/globals.css` when the browser prints the page.
 */
export function BriefDocument({ answers, contact }: BriefDocumentProps) {
  const brand = typeof answers.name === 'string' ? answers.name.trim() : ''

  const sections = SECTIONS.map((section) => ({
    section,
    blocks: sectionBlocks(section, answers),
  })).filter((entry) => entry.blocks.length > 0)

  return (
    <div id="brief-doc" className="cb-doc" dir="rtl" lang="ar">
      <div className="cb-doc-band">
        <Image src="/logo/logo.png" alt="" width={56} height={56} priority />
        <div>
          <p className="cb-doc-kicker">Campaign Brief</p>
          <p className="cb-doc-brand">{brand || 'بدون اسم'}</p>
        </div>
      </div>

      {sections.map(({ section, blocks }) => (
        <section key={section.id}>
          <h2>
            <span className="cb-doc-num">{section.number}</span>
            <bdi>{section.title}</bdi>
          </h2>
          <p className="cb-doc-sub">{section.subtitle}</p>

          {blocks.map(({ question, value }) => (
            <div className="cb-doc-qa" key={question.id}>
              <p className="cb-doc-label">
                <bdi>{question.label}</bdi>
              </p>
              <p className="cb-doc-value">
                <bdi>{value}</bdi>
              </p>
            </div>
          ))}
        </section>
      ))}

      <div className="cb-doc-contact">
        <p className="cb-doc-label">عندك سؤال أو محتاج مساعدة في حملتك؟</p>
        <p className="cb-doc-value">
          <bdi>{contact.name}</bdi>
          {' · '}
          <bdi>
            <a href={contact.whatsapp}>WhatsApp {contact.whatsappLabel}</a>
          </bdi>
          {' · '}
          <bdi>
            <a href={contact.linkedin}>LinkedIn</a>
          </bdi>
        </p>
      </div>
    </div>
  )
}
