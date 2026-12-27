'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

import { BriefDocument, type BriefContact } from './BriefDocument'
import {
  SECTIONS,
  STORAGE_KEY,
  asBool,
  asList,
  asString,
  dateRangeReversed,
  getOtherSelection,
  hasAnyAnswer,
  isOtherOption,
  isSelected,
  missingRequired,
  sanitizeAnswers,
  sectionBlocks,
  type AnswerValue,
  type Answers,
  type ChoiceQuestion,
  type Question,
} from './brief-schema'

type View = 'landing' | 'steps' | 'review'

const INPUT_CLASS = 'h-11 text-[16px] md:text-[16px]'
const URL_PATTERN = /^https?:\/\/\S+$/i

/* ─── Small shared pieces ────────────────────────────────────────────────── */

function BackLink() {
  return (
    <Link
      href="/blog"
      className="inline-flex items-center gap-2 text-[13px] font-semibold text-foreground/70 transition-interactive hover:text-primary"
    >
      <span aria-hidden="true">→</span>
      رجوع للمدونة
    </Link>
  )
}

function ToolHeader() {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border pb-3">
      <BackLink />
      <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
        Campaign Brief Builder
      </span>
    </div>
  )
}

function ResetControl({
  asking,
  onAsk,
  onCancel,
  onReset,
}: {
  asking: boolean
  onAsk: () => void
  onCancel: () => void
  onReset: () => void
}) {
  if (!asking) {
    return (
      <button
        type="button"
        onClick={onAsk}
        className="text-[13px] font-semibold text-muted-foreground underline underline-offset-4 transition-interactive hover:text-foreground"
      >
        امسح الإجابات وابدأ من جديد
      </button>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-destructive/40 bg-white px-3 py-2">
      <span className="text-[13px] text-foreground/80">هتتمسح كل الإجابات، متأكد؟</span>
      <button
        type="button"
        onClick={onReset}
        className="text-[13px] font-bold text-destructive underline underline-offset-4"
      >
        امسح
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="text-[13px] text-muted-foreground underline underline-offset-4"
      >
        إلغاء
      </button>
    </div>
  )
}

function AnswerLines({ value }: { value: string }) {
  return (
    <span className="block whitespace-pre-wrap break-words text-[15px] leading-[1.8] text-foreground/85">
      {value.split('\n').map((line, index) => (
        <span key={index} className="block">
          {URL_PATTERN.test(line.trim()) ? (
            <a
              href={line.trim()}
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              className="break-all text-primary underline underline-offset-2"
            >
              {line.trim()}
            </a>
          ) : (
            <bdi>{line}</bdi>
          )}
        </span>
      ))}
    </span>
  )
}

/* ─── Question controls ──────────────────────────────────────────────────── */

function ChoiceControl({
  question,
  answers,
  onChange,
}: {
  question: ChoiceQuestion
  answers: Answers
  onChange: (id: string, value: AnswerValue) => void
}) {
  const other = getOtherSelection(question, answers)

  const toggle = (option: string) => {
    const list = asList(answers[question.id])
    const index = list.findIndex(
      (value) => value === option || (isOtherOption(option) && value.startsWith(option)),
    )
    const next = index >= 0 ? list.filter((_, i) => i !== index) : [...list, option]
    onChange(question.id, next)
  }

  const setClarification = (text: string) => {
    if (!other) return
    const joined = `${other.option} ${text}`
    if (question.multi) {
      onChange(
        question.id,
        asList(answers[question.id]).map((value) =>
          value === other.option || value.startsWith(other.option) ? joined : value,
        ),
      )
    } else {
      onChange(question.id, joined)
    }
  }

  return (
    <>
      <div
        className="space-y-2"
        role={question.multi ? 'group' : 'radiogroup'}
        aria-label={question.label}
      >
        {question.options.map((option) => {
          const selected = isSelected(question, answers, option)
          return (
            <label
              key={option}
              className={cn(
                'flex min-h-[44px] cursor-pointer items-start gap-3 rounded-lg border px-3 py-2.5 transition-interactive',
                selected
                  ? 'border-primary bg-primary/[0.06]'
                  : 'border-border bg-offwhite hover:border-foreground/30',
              )}
            >
              <input
                type={question.multi ? 'checkbox' : 'radio'}
                name={question.id}
                checked={selected}
                onChange={() => (question.multi ? toggle(option) : onChange(question.id, option))}
                className="mt-[3px] size-4 shrink-0 accent-[#ff4800]"
              />
              <span className="text-[15px] leading-relaxed">
                <bdi>{option}</bdi>
              </span>
            </label>
          )
        })}
      </div>

      {other && (
        <div className="mt-2 ps-7">
          <Input
            dir="auto"
            value={other.text}
            onChange={(event) => setClarification(event.target.value)}
            placeholder="وضّح (اختياري)"
            aria-label="وضّح"
            className={INPUT_CLASS}
          />
        </div>
      )}

      {!question.required && !question.multi && asString(answers[question.id]) && (
        <button
          type="button"
          onClick={() => onChange(question.id, '')}
          className="mt-2 text-[13px] text-muted-foreground underline underline-offset-4 transition-interactive hover:text-foreground"
        >
          إلغاء الاختيار
        </button>
      )}
    </>
  )
}

function QuestionControl({
  question,
  answers,
  onChange,
}: {
  question: Question
  answers: Answers
  onChange: (id: string, value: AnswerValue) => void
}) {
  switch (question.kind) {
    case 'text':
      return (
        <Input
          dir="auto"
          value={asString(answers[question.id])}
          onChange={(event) => onChange(question.id, event.target.value)}
          placeholder={question.placeholder}
          aria-label={question.label}
          className={INPUT_CLASS}
        />
      )

    case 'textarea':
      return (
        <Textarea
          dir="auto"
          value={asString(answers[question.id])}
          onChange={(event) => onChange(question.id, event.target.value)}
          placeholder={question.placeholder}
          aria-label={question.label}
          className="min-h-[90px] text-[16px] leading-[1.7] md:text-[16px]"
        />
      )

    case 'choice':
      return <ChoiceControl question={question} answers={answers} onChange={onChange} />

    case 'dates': {
      const noDate = asBool(answers[question.noDateId])
      return (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-[13px] text-muted-foreground">من</span>
              <Input
                type="date"
                value={asString(answers[question.fromId])}
                onChange={(event) => onChange(question.fromId, event.target.value)}
                disabled={noDate}
                aria-label="تاريخ البداية"
                className={INPUT_CLASS}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[13px] text-muted-foreground">إلى</span>
              <Input
                type="date"
                value={asString(answers[question.toId])}
                onChange={(event) => onChange(question.toId, event.target.value)}
                disabled={noDate}
                aria-label="تاريخ النهاية"
                className={INPUT_CLASS}
              />
            </label>
          </div>
          <label className="mt-3 flex items-center gap-2 text-[14px]">
            <input
              type="checkbox"
              checked={noDate}
              onChange={(event) => onChange(question.noDateId, event.target.checked)}
              className="size-4 shrink-0 accent-[#ff4800]"
            />
            {question.noDateLabel}
          </label>
        </>
      )
    }

    case 'budget': {
      const noBudget = asBool(answers[question.noBudgetId])
      return (
        <>
          <Input
            dir="auto"
            value={asString(answers[question.id])}
            onChange={(event) => onChange(question.id, event.target.value)}
            disabled={noBudget}
            placeholder={question.placeholder}
            aria-label={question.label}
            className={INPUT_CLASS}
          />
          <label className="mt-3 flex items-center gap-2 text-[14px]">
            <input
              type="checkbox"
              checked={noBudget}
              onChange={(event) => onChange(question.noBudgetId, event.target.checked)}
              className="size-4 shrink-0 accent-[#ff4800]"
            />
            {question.noBudgetLabel}
          </label>
        </>
      )
    }

    case 'audience':
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          {question.fields.map((field) => (
            <Input
              key={field.id}
              dir="auto"
              value={asString(answers[field.id])}
              onChange={(event) => onChange(field.id, event.target.value)}
              placeholder={field.placeholder}
              aria-label={field.label}
              className={INPUT_CLASS}
            />
          ))}
        </div>
      )

    default:
      return null
  }
}

function QuestionCard({
  question,
  answers,
  onChange,
}: {
  question: Question
  answers: Answers
  onChange: (id: string, value: AnswerValue) => void
}) {
  return (
    <div className="rounded-xl border border-border bg-white p-4 sm:p-5">
      <p className="text-[15px] font-bold leading-snug">
        <bdi>{question.label}</bdi>
        {question.required && (
          <span className="ms-1 text-primary" aria-hidden="true">
            *
          </span>
        )}
      </p>
      {question.hint && (
        <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
          <bdi>{question.hint}</bdi>
        </p>
      )}
      <div className="mt-3">
        <QuestionControl question={question} answers={answers} onChange={onChange} />
      </div>
    </div>
  )
}

/* ─── Wizard ─────────────────────────────────────────────────────────────── */

export function BriefWizard({ contact }: { contact: BriefContact }) {
  const [answers, setAnswers] = useState<Answers>({})
  const [ready, setReady] = useState(false)
  const [view, setView] = useState<View>('landing')
  const [step, setStep] = useState(0)
  const [storageBlocked, setStorageBlocked] = useState(false)
  const [printing, setPrinting] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  /* Restore saved answers once, on the client. */
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) setAnswers(sanitizeAnswers(JSON.parse(raw)))
    } catch {
      setStorageBlocked(true)
    }
    setReady(true)
  }, [])

  /* Autosave on every change. */
  useEffect(() => {
    if (!ready) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(answers))
      setStorageBlocked(false)
    } catch {
      setStorageBlocked(true)
    }
  }, [answers, ready])

  useEffect(() => {
    if (!ready) return
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [view, step, ready])

  const setValue = useCallback((id: string, value: AnswerValue) => {
    setAnswers((prev) => ({ ...prev, [id]: value }))
  }, [])

  const missing = useMemo(() => missingRequired(answers), [answers])
  const reversed = useMemo(() => dateRangeReversed(answers), [answers])
  const saved = useMemo(() => hasAnyAnswer(answers), [answers])
  const canPrint = missing.length === 0 && !reversed
  const section = SECTIONS[step]

  const resetAll = () => {
    setAnswers({})
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      setStorageBlocked(true)
    }
    setConfirmReset(false)
    setView('landing')
    setStep(0)
  }

  const goToStep = (next: number) => {
    setStep(next)
    setView('steps')
  }

  const handlePrint = async () => {
    setPrinting(true)
    const previousTitle = document.title
    try {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
      if (document.fonts?.ready) await document.fonts.ready
      document.title = `Campaign Brief - ${asString(answers.name).trim() || 'Brand'}`
      window.print()
    } finally {
      document.title = previousTitle
      setPrinting(false)
    }
  }

  const storageNote = storageBlocked ? (
    <p className="mt-4 rounded-lg border border-destructive/40 bg-destructive/5 px-3 py-2 text-[13px] text-destructive">
      المتصفح منع الحفظ، فالإجابات ممكن تضيع.
    </p>
  ) : null

  const resetControl = (
    <ResetControl
      asking={confirmReset}
      onAsk={() => setConfirmReset(true)}
      onCancel={() => setConfirmReset(false)}
      onReset={resetAll}
    />
  )

  return (
    <>
      {/* ── Landing ─────────────────────────────────────────────────── */}
      {view === 'landing' && (
        <div className="cb-screen">
          <div className="mx-auto max-w-[720px] px-5 pb-20 pt-6">
            <ToolHeader />

            <div className="pt-10 sm:pt-14">
              <h1 className="text-[2.1rem] font-black leading-[1.15] tracking-tight sm:text-[2.6rem]">
                <span className="block">Campaign Brief Builder</span>
                <span className="mt-2 block text-[1.4rem] font-bold sm:text-[1.65rem]">
                  ابدأ حملتك ب<span className="text-primary">Brief</span> واضح.
                </span>
              </h1>

              <p className="mt-5 max-w-[34rem] text-[17px] leading-[1.8] text-foreground/80">
                جاوب على الأسئلة، راجع إجاباتك، ونزّل ملف PDF تبعته للمصمم أو الوكالة.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Button
                  size="lg"
                  onClick={() => {
                    setConfirmReset(false)
                    goToStep(0)
                  }}
                  className="h-12 px-8 text-[16px]"
                >
                  {saved ? 'كمّل البريف' : 'ابدأ'}
                </Button>
                {saved && resetControl}
              </div>

              {storageNote}

              <p className="mt-10 flex items-start gap-2 border-t border-border pt-4 text-[13px] leading-relaxed text-muted-foreground">
                <span aria-hidden="true">🔒</span>
                إجاباتك بتتحفظ على جهازك بس، ومش بتتبعت لأي مكان.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── Steps ───────────────────────────────────────────────────── */}
      {view === 'steps' && (
        <div className="cb-screen">
          <div className="mx-auto max-w-[720px] px-5 pb-24 pt-6">
            <ToolHeader />

            <nav
              aria-label="خطوات البريف"
              className="mt-5 flex flex-wrap items-center gap-2"
            >
              {SECTIONS.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStep(index)}
                  aria-current={index === step ? 'step' : undefined}
                  className={cn(
                    'h-9 min-w-9 rounded-md border px-3 text-[13px] font-bold transition-interactive',
                    index === step
                      ? 'border-primary bg-primary text-white'
                      : 'border-foreground/25 bg-transparent text-foreground hover:border-foreground',
                  )}
                >
                  {index + 1}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setView('review')}
                className={cn(
                  'h-9 rounded-md border px-3 text-[13px] font-bold transition-interactive',
                  'border-foreground/25 bg-transparent text-foreground hover:border-foreground',
                )}
              >
                المراجعة
              </button>
            </nav>

            <div className="mt-7">
              <h2 className="text-[1.45rem] font-black leading-tight tracking-tight sm:text-[1.6rem]">
                <span className="text-primary">{section.number}</span>{' '}
                <span dir="ltr">{section.title}</span>
              </h2>
              <p className="mt-1 text-[15px] text-foreground/70">{section.subtitle}</p>
            </div>

            <div className="mt-5 space-y-3">
              {section.questions.map((question) => (
                <QuestionCard
                  key={question.id}
                  question={question}
                  answers={answers}
                  onChange={setValue}
                />
              ))}
            </div>

            {storageNote}

            <div className="mt-8 flex items-center justify-between gap-3">
              <Button
                variant="outline"
                onClick={() => setStep((current) => Math.max(0, current - 1))}
                disabled={step === 0}
                className="h-11 px-6 text-[15px]"
              >
                رجوع
              </Button>
              <Button
                onClick={() => {
                  if (step === SECTIONS.length - 1) setView('review')
                  else setStep((current) => Math.min(SECTIONS.length - 1, current + 1))
                }}
                className="h-11 px-6 text-[15px]"
              >
                {step === SECTIONS.length - 1 ? 'راجع إجاباتك' : 'التالي'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── Review ──────────────────────────────────────────────────── */}
      {view === 'review' && (
        <div className="cb-screen">
          <div className="mx-auto max-w-[720px] px-5 pb-24 pt-6">
            <ToolHeader />

            <div className="mt-6">
              <h2 className="text-[1.6rem] font-black tracking-tight">راجع إجاباتك</h2>
            </div>

            {(missing.length > 0 || reversed) && (
              <div className="mt-5 space-y-2">
                {missing.map((item) => (
                  <div
                    key={item.question.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border-2 border-primary bg-primary/[0.06] px-4 py-3"
                  >
                    <p className="text-[14px] font-semibold">
                      ناقص: <bdi>{item.question.label}</bdi>
                    </p>
                    <button
                      type="button"
                      onClick={() => goToStep(item.step)}
                      className="rounded-md border border-primary px-3 py-1 text-[13px] font-bold text-primary transition-interactive hover:bg-primary hover:text-white"
                    >
                      أكمل
                    </button>
                  </div>
                ))}

                {reversed && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border-2 border-primary bg-primary/[0.06] px-4 py-3">
                    <p className="text-[14px] font-semibold">تاريخ النهاية قبل البداية.</p>
                    <button
                      type="button"
                      onClick={() => goToStep(1)}
                      className="rounded-md border border-primary px-3 py-1 text-[13px] font-bold text-primary transition-interactive hover:bg-primary hover:text-white"
                    >
                      عدّل
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="mt-9 space-y-9">
              {SECTIONS.map((item, index) => {
                const blocks = sectionBlocks(item, answers)
                return (
                  <section key={item.id}>
                    <div className="flex items-baseline justify-between gap-3 border-b border-border pb-2">
                      <h3 className="text-[1.05rem] font-black tracking-tight">
                        <span className="text-primary">{item.number}</span>{' '}
                        <span dir="ltr">{item.title}</span>
                      </h3>
                      <button
                        type="button"
                        onClick={() => goToStep(index)}
                        className="text-[13px] text-muted-foreground underline underline-offset-4 transition-interactive hover:text-foreground"
                      >
                        تعديل
                      </button>
                    </div>

                    <div className="mt-4 space-y-4">
                      {blocks.length === 0 ? (
                        <p className="text-[14px] text-muted-foreground">مفيش إجابات في القسم ده.</p>
                      ) : (
                        blocks.map((block) => (
                          <div key={block.question.id}>
                            <p className="text-[14px] font-bold leading-snug">
                              <bdi>{block.question.label}</bdi>
                            </p>
                            <div className="mt-1">
                              <AnswerLines value={block.value} />
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </section>
                )
              })}
            </div>

            {storageNote}

            {canPrint ? (
              <div className="mt-10 rounded-xl border border-border bg-white p-5">
                <Button
                  size="lg"
                  onClick={handlePrint}
                  disabled={printing}
                  className="h-12 w-full px-8 text-[16px] sm:w-auto"
                >
                  {printing ? 'بيجهّز الملف…' : 'حفظ البريف PDF'}
                </Button>
                <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
                  هتفتح نافذة: اختار الوجهة «حفظ بتنسيق PDF»، وبعدين «حفظ».
                </p>
              </div>
            ) : null}

            <div className="mt-8 border-t border-border pt-5">{resetControl}</div>
          </div>
        </div>
      )}

      <BriefDocument answers={answers} contact={contact} />
    </>
  )
}
