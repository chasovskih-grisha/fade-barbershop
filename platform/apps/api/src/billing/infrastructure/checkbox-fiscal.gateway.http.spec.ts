import { CheckboxApiClient, type CheckboxFetch } from './checkbox-api.client';
import { CheckboxFiscalGateway } from './checkbox-fiscal.gateway';

interface Call {
  url: string;
  method: string;
  headers: Record<string, string>;
  body?: Record<string, unknown>;
}

function jsonResponse(status: number, body: unknown): Awaited<ReturnType<CheckboxFetch>> {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
    text: async () => JSON.stringify(body),
  };
}

function scriptedFetch(responses: Array<() => Awaited<ReturnType<CheckboxFetch>>>) {
  const calls: Call[] = [];
  const fetchImpl: CheckboxFetch = async (url, init) => {
    calls.push({
      url,
      method: init.method,
      headers: init.headers,
      ...(init.body ? { body: JSON.parse(init.body) as Record<string, unknown> } : {}),
    });
    const next = responses.shift();
    if (!next) throw new Error(`unexpected request: ${init.method} ${url}`);
    return next();
  };
  return { fetchImpl, calls };
}

const OPEN_SHIFT = () =>
  jsonResponse(200, { opened_at: new Date(Date.now() - 60 * 60 * 1000).toISOString() });

function gatewayWith(fetchImpl: CheckboxFetch, pollDelayMs = 0) {
  return new CheckboxFiscalGateway({
    client: new CheckboxApiClient({ token: 'test-token', fetchImpl }),
    pollAttempts: 3,
    pollDelayMs,
  });
}

describe('CheckboxFiscalGateway against the provider (T-092)', () => {
  it('posts a sell receipt and returns the fiscal code the provider issues', async () => {
    const { fetchImpl, calls } = scriptedFetch([
      OPEN_SHIFT,
      () => jsonResponse(200, { id: 'rcpt_1', status: 'CREATED', total_sum: 30000 }),
      () => jsonResponse(200, { id: 'rcpt_1', status: 'DONE', total_sum: 30000, fiscal_code: 'fc-provider' }),
    ]);
    const gateway = gatewayWith(fetchImpl);

    const result = await gateway.createReceipt({
      paymentId: 'pay_1',
      appointmentId: 'apt_1',
      amount: 300,
      type: 'prepayment',
      items: [{ name: 'Deposit 30%', price: 300, quantity: 1 }],
      traceId: 'tr_1',
    });

    expect(result).toEqual({
      receiptId: 'rcpt_1',
      fiscalCode: 'fc-provider',
      status: 'DONE',
      total: 300,
    });
    expect(calls.map((call) => `${call.method} ${call.url}`)).toEqual([
      'GET https://api.checkbox.ua/api/v1/shifts/current',
      'POST https://api.checkbox.ua/api/v1/receipts/sell',
      'GET https://api.checkbox.ua/api/v1/receipts/rcpt_1',
    ]);
    expect(calls[1]!.headers['X-License-Key']).toBe('test-token');
    expect(calls[1]!.headers['X-Request-Id']).toBe('tr_1');
    expect(calls[1]!.body).toEqual({
      goods: [{ good: { name: 'Deposit 30%', price: 30000 }, quantity: 1 }],
      payments: [{ type: 'CASH', value: 30000 }],
    });
  });

  it('never sends a zero payment to the provider (PAY-003)', async () => {
    const { fetchImpl, calls } = scriptedFetch([]);
    const gateway = gatewayWith(fetchImpl);

    await expect(
      gateway.createReceipt({
        paymentId: 'pay_2',
        amount: 0,
        type: 'prepayment',
        items: [{ name: 'Zero', price: 0, quantity: 1 }],
        traceId: 'tr_2',
      })
    ).rejects.toThrow('zero_payment_after_rounding');
    expect(calls).toHaveLength(0);
  });

  it('refuses to sell on a closed shift', async () => {
    const { fetchImpl, calls } = scriptedFetch([() => jsonResponse(200, { opened_at: null })]);
    const gateway = gatewayWith(fetchImpl);

    await expect(
      gateway.createReceipt({
        paymentId: 'pay_3',
        amount: 300,
        type: 'prepayment',
        items: [{ name: 'Deposit', price: 300, quantity: 1 }],
        traceId: 'tr_3',
      })
    ).rejects.toThrow('shift.not_opened');
    expect(calls).toHaveLength(1);
  });

  it('refuses to sell when the shift is older than 24 hours', async () => {
    const { fetchImpl } = scriptedFetch([
      () =>
        jsonResponse(200, {
          opened_at: new Date(Date.now() - 26 * 3600 * 1000).toISOString(),
        }),
    ]);
    const gateway = gatewayWith(fetchImpl);

    await expect(
      gateway.createReceipt({
        paymentId: 'pay_4',
        amount: 300,
        type: 'prepayment',
        items: [{ name: 'Deposit', price: 300, quantity: 1 }],
        traceId: 'tr_4',
      })
    ).rejects.toThrow('shift.opened_too_long');
  });

  it('refuses a receipt whose goods do not sum to the payment', async () => {
    const { fetchImpl, calls } = scriptedFetch([OPEN_SHIFT]);
    const gateway = gatewayWith(fetchImpl);

    await expect(
      gateway.createReceipt({
        paymentId: 'pay_5',
        amount: 300,
        type: 'prepayment',
        items: [{ name: 'Deposit', price: 200, quantity: 1 }],
        traceId: 'tr_5',
      })
    ).rejects.toThrow('receipt.sum_mismatch');
    expect(calls).toHaveLength(1);
  });

  it('surfaces a provider HTTP error instead of inventing a receipt', async () => {
    const { fetchImpl } = scriptedFetch([
      OPEN_SHIFT,
      () => jsonResponse(422, { message: 'bad goods' }),
    ]);
    const gateway = gatewayWith(fetchImpl);

    await expect(
      gateway.createReceipt({
        paymentId: 'pay_6',
        amount: 300,
        type: 'sale',
        items: [{ name: 'Cut', price: 300, quantity: 1 }],
        traceId: 'tr_6',
      })
    ).rejects.toThrow('checkbox.http_error: 422');
  });

  it('reports an unreachable provider as such', async () => {
    const fetchImpl: CheckboxFetch = async () => {
      throw new Error('ECONNREFUSED');
    };
    const gateway = gatewayWith(fetchImpl);

    await expect(gateway.checkShiftOpen({ traceId: 'tr_7' })).rejects.toThrow(
      'checkbox.unreachable: ECONNREFUSED'
    );
  });

  it('returns a CREATED receipt once polling gives up, never a fake DONE', async () => {
    const created = () => jsonResponse(200, { id: 'rcpt_8', status: 'CREATED', total_sum: 30000 });
    const { fetchImpl } = scriptedFetch([OPEN_SHIFT, created, created, created, created]);
    const gateway = gatewayWith(fetchImpl);

    const result = await gateway.createReceipt({
      paymentId: 'pay_8',
      amount: 300,
      type: 'prepayment',
      items: [{ name: 'Deposit', price: 300, quantity: 1 }],
      traceId: 'tr_8',
    });

    expect(result.status).toBe('CREATED');
    expect(result.fiscalCode).toBeUndefined();
  });

  it('keeps the in-memory stub when no token is configured', () => {
    const previous = process.env.CHECKBOX_API_TOKEN;
    delete process.env.CHECKBOX_API_TOKEN;
    try {
      expect(new CheckboxFiscalGateway().usesProvider).toBe(false);
    } finally {
      if (previous !== undefined) process.env.CHECKBOX_API_TOKEN = previous;
    }
  });
});
