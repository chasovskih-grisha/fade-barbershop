'use client'

import { useState } from 'react'
import { TestimonialForm } from './TestimonialForm'
import { TestimonialSuccess } from './TestimonialSuccess'

interface TestimonialModalProps {
  onClose: () => void
}

export function TestimonialModal({ onClose }: TestimonialModalProps) {
  const [submitted, setSubmitted] = useState(false)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface/80 backdrop-blur-md p-4">
      <div className="w-full max-w-lg rounded-card border border-line bg-surface p-8 relative flex flex-col gap-6">
        {submitted ? <TestimonialSuccess onClose={onClose} /> : <TestimonialForm onClose={onClose} />}
      </div>
    </div>
  )
}