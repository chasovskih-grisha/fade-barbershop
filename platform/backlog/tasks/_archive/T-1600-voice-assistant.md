# T-1600 · Голосовий асистент (15/15)

- **Етап**: M5 (фаза 30) · **Теги**: ai, integration, high-risk · **Складність**: senior · **Залежності**: T-050
- **StoryPoints**: 15

## Що
Інтегрувати голосовий асистент: розпізнавання мови, синтез мови, голосові команди для запису. Використовувати OpenAI Whisper/Speech-to-Text.

## Навіщо
Додатковий канал для запису, особливо для клієнтів з обмеженими можливостями. Підвищує доступність.

## Джерела вимог
- ADR 0037 (голосовий асистент)
- `ai/README.md`

## Залежності
- T-1600a (STT)
- T-1600b (TTS)

## Implementation plan

- Carry out the work this task describes.

Checks:
- `pnpm docs:validate`

## QA

- `pnpm docs:validate` exit 0

