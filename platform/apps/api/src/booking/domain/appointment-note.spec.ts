import { AppointmentNote, notesFor } from './appointment-note';

const base = {
  id: 'note-1',
  appointmentId: 'appointment-1',
  authorId: 'author-1',
};

describe('AppointmentNote', () => {
  it('trims the content and keeps the author', () => {
    const note = new AppointmentNote({ ...base, type: 'INTERNAL', content: '  dye allergy  ' });

    expect(note.content).toBe('dye allergy');
    expect(note.authorId).toBe('author-1');
  });

  it('rejects an empty note', () => {
    expect(() => new AppointmentNote({ ...base, type: 'INTERNAL', content: '   ' })).toThrow(
      'Note content cannot be empty'
    );
  });

  it('rejects content longer than the limit', () => {
    expect(
      () => new AppointmentNote({ ...base, type: 'INTERNAL', content: 'x'.repeat(2001) })
    ).toThrow('cannot exceed 2000 characters');
  });

  it('hides internal notes from the client', () => {
    const note = new AppointmentNote({ ...base, type: 'INTERNAL', content: 'likes quiet' });

    expect(note.isVisibleTo('staff')).toBe(true);
    expect(note.isVisibleTo('client')).toBe(false);
  });

  it('shows client-visible notes and comments to both audiences', () => {
    const note = new AppointmentNote({ ...base, type: 'CLIENT_VISIBLE', content: 'bring a photo' });

    expect(note.isVisibleTo('staff')).toBe(true);
    expect(note.isVisibleTo('client')).toBe(true);
  });

  it('filters the notes the client may read', () => {
    const notes = [
      new AppointmentNote({ ...base, id: 'n1', type: 'INTERNAL', content: 'warning' }),
      new AppointmentNote({ ...base, id: 'n2', type: 'COMMENT', content: 'see you soon' }),
    ];

    expect(notesFor(notes, 'client').map((note) => note.id)).toEqual(['n2']);
    expect(notesFor(notes, 'staff')).toHaveLength(2);
  });
});
