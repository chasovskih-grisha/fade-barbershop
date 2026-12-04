'use client'

import { useState } from 'react'

interface TestimonialSuccessProps {
  onClose: () => void
}

const EMPTY_FORM = { name: '', service: 'Комплексна стрижка', rating: 5, comment: '' }

export function TestimonialSuccess({ onClose }: TestimonialSuccessProps) {
  const [submitted, setSubmitted] = useState(false)

  const handleClose = () => {
    setSubmitted(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface/80 backdrop-blur-md p-4">
      <div className="w-full max-w-lg rounded-card border border-line bg-surface p-8 relative flex flex-col gap-6">
        <div className="text-center flex flex-col gap-3">
          <span className="text-h4 font-display font-bold text-fg">
            Дякуємо за ваш відгук! 🎉
          </span>
          <p className="text-body text-fg-secondary">
            Ваш відгук успішно опубліковано в системі верифікованих оцінок FADE.
          </p>
          <button
            type="button"
            onClick={handleClose}
            className="mt-4 inline-flex items-center gap-2 text-fg-secondary hover:text-fg text-xl font-bold"
          >
            ×
          </button>
        </div>
      </div>
    </div>
  )
}