import { getMyReviews } from '../reviews';

const originalFetch = global.fetch;

function mockFetch(body: unknown, ok = true) {
  const fetchMock = jest.fn(() =>
    Promise.resolve({
      ok,
      status: ok ? 200 : 502,
      json: () => Promise.resolve(body),
    } as unknown as Response)
  );
  global.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

describe('getMyReviews (T-151)', () => {
  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('reads the client reviews from the feedback-surfaces route', async () => {
    const fetchMock = mockFetch({
      data: {
        submissions: [
          {
            id: 'r1',
            appointmentId: 'a1',
            rating: 5,
            text: 'Дякую',
            photosCount: 0,
            submittedAt: '2026-11-01T10:00:00.000Z',
            editable: false,
          },
        ],
      },
    });

    const reviews = await getMyReviews('client-1');

    expect(reviews).toHaveLength(1);
    expect(reviews[0]?.rating).toBe(5);
    const [url] = (fetchMock.mock.calls[0] ?? []) as unknown[];
    expect(String(url)).toContain('/feedback-surfaces/my-reviews?clientId=client-1');
  });

  it('treats a payload without submissions as an empty list', async () => {
    mockFetch({ data: {} });

    await expect(getMyReviews('client-1')).resolves.toEqual([]);
  });

  it('rejects when the API answers with an error', async () => {
    mockFetch({}, false);

    await expect(getMyReviews('client-1')).rejects.toThrow('API 502');
  });
});
