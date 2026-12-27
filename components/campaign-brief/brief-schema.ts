/**
 * Campaign Brief Builder — question schema.
 * Single source of truth for the five sections, the fields and how answers are
 * summarised on the review screen and in the printed brief.
 */

export type AnswerValue = string | string[] | boolean
export type Answers = Record<string, AnswerValue>

export const STORAGE_KEY = 'campaign-brief:answers'

/* ─── Question types ─────────────────────────────────────────────────────── */

interface QuestionBase {
  id: string
  label: string
  hint?: string
  required?: boolean
}

export interface TextQuestion extends QuestionBase {
  kind: 'text'
  placeholder?: string
}

export interface TextareaQuestion extends QuestionBase {
  kind: 'textarea'
  placeholder?: string
}

export interface ChoiceQuestion extends QuestionBase {
  kind: 'choice'
  options: string[]
  multi?: boolean
}

export interface DatesQuestion extends QuestionBase {
  kind: 'dates'
  fromId: string
  toId: string
  noDateId: string
  noDateLabel: string
}

export interface BudgetQuestion extends QuestionBase {
  kind: 'budget'
  noBudgetId: string
  noBudgetLabel: string
  placeholder?: string
}

export interface AudienceField {
  id: string
  label: string
  placeholder: string
}

export interface AudienceQuestion extends QuestionBase {
  kind: 'audience'
  fields: AudienceField[]
}

export type Question =
  | TextQuestion
  | TextareaQuestion
  | ChoiceQuestion
  | DatesQuestion
  | BudgetQuestion
  | AudienceQuestion

export interface Section {
  id: string
  number: string
  title: string
  subtitle: string
  questions: Question[]
}

/* ─── The five sections ──────────────────────────────────────────────────── */

export const SECTIONS: Section[] = [
  {
    id: 'brand',
    number: '01',
    title: 'Brand Information',
    subtitle: 'خلّي الكريتف يعرف البراند بتاعك.',
    questions: [
      {
        kind: 'text',
        id: 'name',
        label: 'اسم البراند؟',
        required: true,
        placeholder: 'اسم البراند أو النشاط',
      },
      {
        kind: 'choice',
        id: 'cat',
        label: 'مجال نشاط البراند؟',
        required: true,
        options: [
          'أكل ومشروبات',
          'ملابس وأزياء',
          'تجميل وعناية شخصية',
          'صحة وطب',
          'عقارات',
          'تعليم',
          'خدمات',
          'تجارة إلكترونية',
          'أخرى',
        ],
      },
      {
        kind: 'textarea',
        id: 'urls',
        label: 'رابط صفحات البراند أو الموقع؟',
        hint: 'رابط في كل سطر',
        placeholder: 'https://instagram.com/…',
      },
      {
        kind: 'textarea',
        id: 'about',
        label: 'احكيلنا باختصار عن البراند بتاعك.',
        hint: 'بتقدم إيه؟ وإيه أهم حاجة حابب الناس تعرفها عنك؟',
      },
    ],
  },
  {
    id: 'campaign',
    number: '02',
    title: 'Campaign Overview',
    subtitle: 'نفهم الحملة وليه عايز تبدأها.',
    questions: [
      {
        kind: 'choice',
        id: 'why',
        label: 'إيه سبب إطلاق الحملة؟',
        required: true,
        options: [
          'إطلاق منتج أو خدمة جديدة.',
          'التعريف بالبراند.',
          'الترويج لمنتج أو خدمة موجودة.',
          'الإعلان عن عرض أو مناسبة.',
          'زيادة الطلبات والمبيعات.',
          'سبب آخر.',
        ],
      },
      {
        kind: 'choice',
        id: 'goal',
        label: 'إيه أهم هدف عايز تحققه من الحملة؟',
        required: true,
        options: [
          'Awareness — زيادة معرفة الناس بالبراند.',
          'Engagement — زيادة التفاعل.',
          'Leads — الحصول على عملاء محتملين.',
          'Sales — زيادة المبيعات.',
          'Product Launch — إطلاق منتج جديد.',
          'هدف آخر.',
        ],
      },
      {
        kind: 'dates',
        id: 'dates',
        label: 'هل فيه موعد محدد للحملة؟',
        fromId: 'from',
        toId: 'to',
        noDateId: 'nodate',
        noDateLabel: 'لا يوجد موعد محدد',
      },
      {
        kind: 'budget',
        id: 'budget',
        label: 'هل فيه ميزانية مخصصة للحملة؟',
        noBudgetId: 'nobudget',
        noBudgetLabel: 'لسه مش محدد',
        placeholder: 'مثال: 15,000 جنيه',
      },
    ],
  },
  {
    id: 'product',
    number: '03',
    title: 'Product & Audience',
    subtitle: 'نحدد هنركز على إيه وبنكلم مين.',
    questions: [
      {
        kind: 'text',
        id: 'product',
        label: 'إيه المنتج أو الخدمة اللي هتركز عليها الحملة؟',
        required: true,
        placeholder: 'اسم المنتج أو الخدمة',
      },
      {
        kind: 'textarea',
        id: 'features',
        label: 'إيه أهم مميزات المنتج أو الخدمة؟',
        hint: 'اكتب أهم 3 مميزات.',
      },
      {
        kind: 'audience',
        id: 'aud',
        label: 'مين الجمهور اللي عايز توصله؟',
        hint: 'مطلوب تفصيلة واحدة على الأقل.',
        required: true,
        fields: [
          { id: 'aud_age', label: 'العمر', placeholder: 'العمر' },
          { id: 'aud_gender', label: 'النوع', placeholder: 'النوع (اختياري)' },
          { id: 'aud_loc', label: 'الموقع', placeholder: 'الموقع الجغرافي' },
          { id: 'aud_extra', label: 'تفاصيل إضافية', placeholder: 'أي تفاصيل إضافية عن الجمهور' },
        ],
      },
      {
        kind: 'textarea',
        id: 'need',
        label: 'إيه الاحتياج أو المشكلة اللي المنتج أو الخدمة بتساعد الجمهور فيها؟',
        hint: 'مثال: مفيش وقت يطبخ، فبيدور على أكل بيتي جاهز.',
      },
    ],
  },
  {
    id: 'creative',
    number: '04',
    title: 'Message & Creative Direction',
    subtitle: 'نوصل الفكرة والتوجه اللي في دماغك.',
    questions: [
      {
        kind: 'textarea',
        id: 'msg',
        label: 'إيه أهم رسالة عايز الجمهور يخرج بيها من الحملة؟',
      },
      {
        kind: 'textarea',
        id: 'diff',
        label: 'إيه اللي بيميزك عن البدائل الموجودة في السوق؟',
      },
      {
        kind: 'choice',
        id: 'offer',
        label: 'هل فيه عرض أو ميزة معينة عايز نركز عليها؟',
        options: ['خصم.', 'عرض خاص.', 'ميزة تنافسية.', 'لا يوجد.', 'أخرى.'],
      },
      {
        kind: 'choice',
        id: 'look',
        label: 'هل عندك تفضيل معين للشكل البصري للحملة؟',
        options: ['عندي تصور محدد.', 'عندي مراجع وأمثلة.', 'محتاج اقتراحات من الكريتف.'],
      },
      {
        kind: 'textarea',
        id: 'refs',
        label: 'أضف أي مراجع بصرية أو روابط لتصميمات عجبتك.',
        hint: 'رابط في كل سطر، وتقدر تكتب ملاحظاتك جنبه',
      },
    ],
  },
  {
    id: 'deliverables',
    number: '05',
    title: 'Deliverables & Final Notes',
    subtitle: 'نحدد المطلوب تنفيذه بوضوح.',
    questions: [
      {
        kind: 'choice',
        id: 'need2',
        label: 'إيه المطلوب من الكريتف؟',
        multi: true,
        options: [
          'Social Media Designs.',
          'Reels / Video Content.',
          'Advertising Campaign Visuals.',
          'Print Designs.',
          'أخرى.',
        ],
      },
      {
        kind: 'choice',
        id: 'plat',
        label: 'هتنشر الحملة على أنهي منصات؟',
        multi: true,
        options: ['Instagram.', 'Facebook.', 'TikTok.', 'LinkedIn.', 'Website.', 'أخرى.'],
      },
      {
        kind: 'text',
        id: 'qty',
        label: 'هل فيه عدد محدد للتصميمات أو مقاسات مطلوبة؟',
        placeholder: 'مثال: 6 تصميمات مربعة + 2 ستوري',
      },
      {
        kind: 'textarea',
        id: 'notes',
        label: 'هل فيه أي تفاصيل أو اشتراطات إضافية لازم الكريتف يعرفها؟',
      },
    ],
  },
]

/* ─── Answer helpers ─────────────────────────────────────────────────────── */

const OTHER_PATTERN = /(أخرى|آخر)/

export function isOtherOption(option: string): boolean {
  return OTHER_PATTERN.test(option)
}

export function asString(value: AnswerValue | undefined): string {
  return typeof value === 'string' ? value : ''
}

export function asList(value: AnswerValue | undefined): string[] {
  if (Array.isArray(value)) return value.filter((item) => typeof item === 'string')
  return []
}

export function asBool(value: AnswerValue | undefined): boolean {
  return value === true
}

/** The "أخرى" option and whatever the visitor typed next to it, if selected. */
export function getOtherSelection(
  question: ChoiceQuestion,
  answers: Answers,
): { option: string; text: string } | null {
  const other = question.options.find(isOtherOption)
  if (!other) return null

  if (question.multi) {
    const hit = asList(answers[question.id]).find(
      (value) => value === other || value.startsWith(other),
    )
    if (!hit) return null
    return { option: other, text: hit.slice(other.length).trim() }
  }

  const value = asString(answers[question.id])
  if (!value.startsWith(other)) return null
  return { option: other, text: value.slice(other.length).trim() }
}

export function isSelected(question: ChoiceQuestion, answers: Answers, option: string): boolean {
  if (question.multi) {
    return asList(answers[question.id]).some(
      (value) => value === option || (isOtherOption(option) && value.startsWith(option)),
    )
  }
  return asString(answers[question.id]).startsWith(option)
}

/** Has this question been answered well enough to count? */
export function isAnswered(question: Question, answers: Answers): boolean {
  switch (question.kind) {
    case 'text':
    case 'textarea':
      return asString(answers[question.id]).trim().length > 0
    case 'choice':
      return question.multi
        ? asList(answers[question.id]).length > 0
        : asString(answers[question.id]).trim().length > 0
    case 'audience':
      return question.fields.some((field) => asString(answers[field.id]).trim().length > 0)
    default:
      return true
  }
}

/* Wrap a date in Unicode LTR isolates so RTL paragraphs don't reorder it. */
function isolateDate(value: string): string {
  const trimmed = value.trim()
  return trimmed ? `\u2066${trimmed}\u2069` : ''
}

/** Human summary of one answer, or '' when the visitor left it blank. */
export function answerSummary(question: Question, answers: Answers): string {
  switch (question.kind) {
    case 'text':
    case 'textarea':
      return asString(answers[question.id]).trim()

    case 'choice':
      if (question.multi) return asList(answers[question.id]).join('، ')
      return asString(answers[question.id]).trim()

    case 'dates': {
      if (asBool(answers[question.noDateId])) return question.noDateLabel
      const from = isolateDate(asString(answers[question.fromId]))
      const to = isolateDate(asString(answers[question.toId]))
      if (from && to) return `من ${from} إلى ${to}`
      if (from) return `تبدأ ${from}`
      if (to) return `تنتهي ${to}`
      return ''
    }

    case 'budget': {
      if (asBool(answers[question.noBudgetId])) return question.noBudgetLabel
      return asString(answers[question.id]).trim()
    }

    case 'audience':
      return question.fields
        .map((field) => {
          const value = asString(answers[field.id]).trim()
          return value ? `${field.label}: ${value}` : ''
        })
        .filter(Boolean)
        .join('\n')

    default:
      return ''
  }
}

export interface AnswerBlock {
  question: Question
  value: string
}

/** The answered questions of a section, ready for the review screen and the PDF. */
export function sectionBlocks(section: Section, answers: Answers): AnswerBlock[] {
  return section.questions
    .map((question) => ({ question, value: answerSummary(question, answers) }))
    .filter((block) => block.value.length > 0)
}

export interface MissingAnswer {
  section: Section
  question: Question
  step: number
}

export function missingRequired(answers: Answers): MissingAnswer[] {
  const missing: MissingAnswer[] = []
  SECTIONS.forEach((section, step) => {
    section.questions.forEach((question) => {
      if (question.required && !isAnswered(question, answers)) {
        missing.push({ section, question, step })
      }
    })
  })
  return missing
}

export function dateRangeReversed(answers: Answers): boolean {
  if (asBool(answers.nodate)) return false
  const from = asString(answers.from)
  const to = asString(answers.to)
  return Boolean(from && to && to < from)
}

export function hasAnyAnswer(answers: Answers): boolean {
  return Object.values(answers).some((value) => {
    if (Array.isArray(value)) return value.length > 0
    if (typeof value === 'boolean') return value
    return typeof value === 'string' && value.trim().length > 0
  })
}

/** Drop anything that is not a string / string[] / boolean. */
export function sanitizeAnswers(raw: unknown): Answers {
  if (!raw || typeof raw !== 'object') return {}
  const clean: Answers = {}
  Object.entries(raw as Record<string, unknown>).forEach(([key, value]) => {
    if (typeof value === 'string' || typeof value === 'boolean') clean[key] = value
    else if (Array.isArray(value)) clean[key] = value.filter((item) => typeof item === 'string')
  })
  return clean
}
