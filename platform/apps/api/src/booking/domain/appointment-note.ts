// Appointment notes (T-4535): три типи нотаток на запис — внутрішня для
// персоналу, видима клієнту і коментар у нитці. Домен чистий — без Nest/Prisma/HTTP.

export type AppointmentNoteType = 'INTERNAL' | 'CLIENT_VISIBLE' | 'COMMENT';

/** Хто читає нотатку: персонал (адмін/барбер) або клієнт. */
export type NoteAudience = 'staff' | 'client';

export interface AppointmentNoteProps {
  id: string;
  appointmentId: string;
  type: AppointmentNoteType;
  authorId: string;
  content: string;
  createdAt?: Date;
}

const MAX_CONTENT_LENGTH = 2000;

export class AppointmentNote {
  public readonly id: string;
  public readonly appointmentId: string;
  public readonly type: AppointmentNoteType;
  public readonly authorId: string;
  public readonly content: string;
  public readonly createdAt: Date;

  constructor(props: AppointmentNoteProps) {
    const content = props.content.trim();
    if (!content) throw new Error('Note content cannot be empty');
    if (content.length > MAX_CONTENT_LENGTH) {
      throw new Error(`Note content cannot exceed ${MAX_CONTENT_LENGTH} characters`);
    }
    if (!props.authorId) throw new Error('Note author is required');

    this.id = props.id;
    this.appointmentId = props.appointmentId;
    this.type = props.type;
    this.authorId = props.authorId;
    this.content = content;
    this.createdAt = props.createdAt ?? new Date();
  }

  /** Внутрішня нотатка не потрапляє до клієнта; решта типів видима обом. */
  isVisibleTo(audience: NoteAudience): boolean {
    return this.type !== 'INTERNAL' || audience === 'staff';
  }

  isComment(): boolean {
    return this.type === 'COMMENT';
  }
}

/** Нотатки, які показуються на картці візиту для заданої аудиторії. */
export function notesFor(
  notes: readonly AppointmentNote[],
  audience: NoteAudience
): AppointmentNote[] {
  return notes.filter((note) => note.isVisibleTo(audience));
}
