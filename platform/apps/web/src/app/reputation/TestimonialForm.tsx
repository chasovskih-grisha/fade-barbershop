'use client'

import { useState } from 'react'
import { Link } from '@/routing'

interface TestimonialFormProps {
  onClose: () => void
}

const EMPTY_FORM = { name: '', service: 'Комплексна стрижка', rating: 5, comment: '' }

export function TestimonialForm({ onClose }: TestimonialFormProps) {
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!form.name || !form.comment) return
    setSubmitted(true)
    setTimeout(() => {
      setSubmitted(false)
      setForm(EMPTY_FORM)
      onClose()
    }, 2500)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-1.5">
        <label className="text-caption font-semibold text-fg">Ваше ім'я</label>
        <input
          type="text"
          required
          placeholder="Наприклад, Володимир"
          value={form.name}
          onChange={(event) => setForm({ ...form, name: event.target.value })}
          className="h-12 rounded-input border border-line bg-surface-sunken px-4 text-body text-fg focus:outline-none focus:border-accent"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <select
          value={form.service}
          onChange={(event) => setForm({ ...form, service: event.target.value })}
          className="h-12 rounded-input border border-line bg-surface-sunken px-4 text-body text-fg focus:outline-none focus:border-accent"
        >
          <option value="Комплексна стрижка">
            Комплексна стрижка • Печерськ
          </option>
          <option value="Моделювання бороди">
            Моделювання бороди • Поділ
          </option>
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-caption font-semibold text-fg">Ваш відгук та враження</label>
        <textarea
          required
          placeholder="Розкажіть про якість стрижки та атмосферу..."
          value={form.comment}
          onChange={(event) => setForm({ ...form, comment: event.target.value })}
          className="rounded-input border border-line bg-surface-sunken p-4 text-body text-fg focus:outline-none focus:border-accent"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <button
          type="submit"
          className="mt-2 h-13 rounded-input bg-accent text-accent-fg font-semibold text-body shadow-lg hover:opacity-95 transition-all"
        >
          Опублікувати відгук &rarr;
        </button>
      </div>
    </form>
  )
}