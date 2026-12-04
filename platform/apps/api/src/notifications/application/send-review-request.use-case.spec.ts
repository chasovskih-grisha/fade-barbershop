// T-5104: запит відгуку після візиту — opt-out, канали, статуси журналу,
// ідемпотентність. 24-годинне вікно — review-request-ports.spec.ts.
import { SendReviewRequest } from './send-review-request.use-case';
import type { HandleOutcome } from './send-booking-confirmation';
import { makeReviewDeps, makeReviewEvent, REVIEW_LINKS } from './review-request.fakes';

describe('SendReviewRequest (T-5104)', () => {
  it('надсилає email з прямими посиланнями і пише статус pending', async () => {
    const deps = makeReviewDeps();
    const result: HandleOutcome = await new SendReviewRequest(deps).handleOne(makeReviewEvent());
    expect(result).toEqual({ handled: true, reason: 'sent', recipient: 'olena@example.com' });
    const email = deps.email.send.mock.calls[0][0];
    expect(email.html).toContain(REVIEW_LINKS.google);
    expect(email.html).toContain(REVIEW_LINKS.yelp);
    expect(email.html).toContain(REVIEW_LINKS.facebook);
    expect(deps.journal.record).toHaveBeenCalledWith(
      expect.objectContaining({ eventId: 'evt-review-1', status: 'pending', channel: 'email' })
    );
  });

  it('падає на SMS з усіма посиланнями, коли email немає', async () => {
    const deps = makeReviewDeps();
    deps.clients.findEmailByAppointmentId = jest.fn().mockResolvedValue(null);
    const result = await new SendReviewRequest(deps).handleOne(makeReviewEvent());
    expect(result.reason).toBe('sent');
    const sms = deps.sms.send.mock.calls[0][0];
    expect(sms.text).toContain(REVIEW_LINKS.google);
    expect(sms.text).toContain(REVIEW_LINKS.yelp);
    expect(sms.text).toContain(REVIEW_LINKS.facebook);
    expect(deps.email.send).not.toHaveBeenCalled();
  });

  it('поважає opt-out клієнта і пише skipped без надсилання', async () => {
    const deps = makeReviewDeps();
    deps.preferences.get = jest.fn().mockResolvedValue({ reviewRequests: false });
    const result = await new SendReviewRequest(deps).handleOne(makeReviewEvent());
    expect(result).toEqual({ handled: true, reason: 'skipped' });
    expect(deps.email.send).not.toHaveBeenCalled();
    expect(deps.journal.record).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'skipped' })
    );
  });

  it('пропускає запит без контактів', async () => {
    const deps = makeReviewDeps();
    deps.clients.findEmailByAppointmentId = jest.fn().mockResolvedValue(null);
    deps.clients.findPhoneByAppointmentId = jest.fn().mockResolvedValue(null);
    const result = await new SendReviewRequest(deps).handleOne(makeReviewEvent());
    expect(result.reason).toBe('skipped');
    expect(deps.journal.record).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'skipped', detail: 'немає контактів' })
    );
  });

  it('фіксує failed і кидає далі, щоб outbox повторив доставку', async () => {
    const deps = makeReviewDeps({ emailFail: true });
    await expect(new SendReviewRequest(deps).handleOne(makeReviewEvent())).rejects.toThrow(
      'smtp down'
    );
    expect(deps.journal.record).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'failed', detail: 'smtp down' })
    );
  });

  it('ігнорує чужі типи подій', async () => {
    const deps = makeReviewDeps();
    const result = await new SendReviewRequest(deps).handleOne(
      makeReviewEvent({ type: 'scheduling.appointment.booked' })
    );
    expect(result).toEqual({ handled: false, reason: 'ignored' });
    expect(deps.email.send).not.toHaveBeenCalled();
  });

  it('не дублює вже прийнятий запит', async () => {
    const deps = makeReviewDeps();
    deps.journal.alreadyHandled = jest.fn().mockResolvedValue(true);
    const result = await new SendReviewRequest(deps).handleOne(makeReviewEvent());
    expect(result).toEqual({ handled: false, reason: 'duplicate' });
    expect(deps.email.send).not.toHaveBeenCalled();
  });
});
