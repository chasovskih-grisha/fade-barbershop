// T-092 · HTTP client for the Checkbox fiscal provider.
//
// The gateway used to answer from an in-memory map, so its spec proved the fake
// and never PAY-001…002 against the provider. This client is the real transport:
// it posts a sell receipt, reads its status until it is terminal (DONE /
// CANCELLED / ERROR), and refuses to sell on a closed or over-long shift
// (README `billing` §3: shift < 24h, sum_equals_total_sum).
//
// The token comes from the environment (`CHECKBOX_API_TOKEN`); it is never
// logged and never stored alongside the payload.

export type CheckboxReceiptStatus = 'CREATED' | 'DONE' | 'CANCELLED' | 'ERROR';

export interface CheckboxReceipt {
  receiptId: string;
  status: CheckboxReceiptStatus;
  total: number;
  fiscalCode?: string;
  error?: string;
}

export interface CheckboxShift {
  isOpen: boolean;
  openedAt?: Date;
  isTooLong?: boolean;
}

export interface CheckboxSaleItem {
  name: string;
  price: number;
  quantity: number;
}

export interface CheckboxCreateReceiptParams {
  paymentId: string;
  amount: number;
  items: CheckboxSaleItem[];
  type: 'prepayment' | 'sale' | 'return';
  cashRegisterId?: string;
  traceId: string;
  customRelationId?: string;
}

export interface CheckboxFetchResponse {
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
  text(): Promise<string>;
}

export type CheckboxFetch = (
  url: string,
  init: {
    method: string;
    headers: Record<string, string>;
    body?: string;
    signal?: AbortSignal;
  }
) => Promise<CheckboxFetchResponse>;

export interface CheckboxApiClientOptions {
  token: string;
  baseUrl?: string;
  cashRegisterId?: string;
  fetchImpl?: CheckboxFetch;
}

export const CHECKBOX_DEFAULT_BASE_URL = 'https://api.checkbox.ua/api/v1';
export const CHECKBOX_MAX_SHIFT_MS = 24 * 3600 * 1000;

const TERMINAL: readonly CheckboxReceiptStatus[] = ['DONE', 'CANCELLED', 'ERROR'];

interface RawReceipt {
  id?: string;
  status?: string;
  fiscal_code?: string | null;
  total_sum?: number;
  error_message?: string | null;
}

interface RawShift {
  opened_at?: string | null;
  status?: string | null;
}

export class CheckboxApiError extends Error {
  constructor(
    message: string,
    readonly code: string,
    readonly httpStatus?: number
  ) {
    super(message);
    this.name = 'CheckboxApiError';
  }
}

export class CheckboxApiClient {
  private readonly baseUrl: string;
  private readonly token: string;
  private readonly cashRegisterId?: string;
  private readonly fetchImpl: CheckboxFetch;

  constructor(options: CheckboxApiClientOptions) {
    if (!options.token) {
      throw new CheckboxApiError('CHECKBOX_API_TOKEN is not configured', 'config.missing_token');
    }
    this.token = options.token;
    this.baseUrl = (options.baseUrl ?? CHECKBOX_DEFAULT_BASE_URL).replace(/\/$/, '');
    if (options.cashRegisterId) this.cashRegisterId = options.cashRegisterId;
    this.fetchImpl = options.fetchImpl ?? ((url, init) => fetch(url, init));
  }

  async createReceipt(params: CheckboxCreateReceiptParams): Promise<CheckboxReceipt> {
    if (params.amount <= 0) {
      throw new CheckboxApiError(
        'receipt.zero_payment_after_rounding: amount must be greater than zero',
        'receipt.zero_payment_after_rounding'
      );
    }

    const shift = await this.getShift(params.cashRegisterId);
    if (!shift.isOpen) {
      throw new CheckboxApiError(
        'shift.not_opened: Cash register shift is not open',
        'shift.not_opened'
      );
    }
    if (shift.isTooLong) {
      throw new CheckboxApiError(
        'shift.opened_too_long: Shift open longer than 24 hours',
        'shift.opened_too_long'
      );
    }

    const goodsTotal = params.items.reduce(
      (sum, item) => sum + Math.round(item.price * 100) * item.quantity,
      0
    );
    // Provider rule: the goods sum must equal the payment sum, in kopiykas.
    if (goodsTotal !== Math.round(params.amount * 100)) {
      throw new CheckboxApiError(
        'receipt.sum_mismatch: goods sum does not equal the payment sum',
        'receipt.sum_mismatch'
      );
    }

    const body: Record<string, unknown> = {
      goods: params.items.map((item) => ({
        good: { name: item.name, price: Math.round(item.price * 100) },
        quantity: item.quantity,
      })),
      payments: [{ type: 'CASH', value: Math.round(params.amount * 100) }],
    };
    const cashRegister = params.cashRegisterId ?? this.cashRegisterId;
    if (cashRegister) body.cash_register_id = cashRegister;
    if (params.customRelationId) body.custom_relation_id = params.customRelationId;

    const raw = await this.request<RawReceipt>('POST', '/receipts/sell', body, {
      'X-Request-Id': params.traceId,
    });
    return this.mapReceipt(raw, params.amount);
  }

  async getReceipt(receiptId: string, traceId: string): Promise<CheckboxReceipt> {
    const raw = await this.request<RawReceipt>('GET', `/receipts/${encodeURIComponent(receiptId)}`, undefined, {
      'X-Request-Id': traceId,
    });
    return this.mapReceipt(raw);
  }

  /** Polls until the receipt reaches a terminal state or the attempts run out. */
  async waitForReceipt(
    receiptId: string,
    traceId: string,
    options: { attempts?: number; delayMs?: number } = {}
  ): Promise<CheckboxReceipt> {
    const attempts = options.attempts ?? 5;
    const delayMs = options.delayMs ?? 1000;
    let last: CheckboxReceipt | undefined;
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      last = await this.getReceipt(receiptId, traceId);
      if (TERMINAL.includes(last.status)) return last;
      if (attempt < attempts - 1 && delayMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
    return last as CheckboxReceipt;
  }

  async getShift(cashRegisterId?: string): Promise<CheckboxShift> {
    const register = cashRegisterId ?? this.cashRegisterId;
    const path = register ? `/cash-registers/${encodeURIComponent(register)}/shift` : '/shifts/current';
    const raw = await this.request<RawShift>('GET', path);
    const openedAt = raw.opened_at ? new Date(raw.opened_at) : undefined;
    if (!openedAt || Number.isNaN(openedAt.getTime())) {
      return { isOpen: false };
    }
    const isTooLong = Date.now() - openedAt.getTime() > CHECKBOX_MAX_SHIFT_MS;
    return { isOpen: true, openedAt, isTooLong };
  }

  private mapReceipt(raw: RawReceipt, fallbackTotal?: number): CheckboxReceipt {
    const status = (raw.status ?? 'CREATED').toUpperCase() as CheckboxReceiptStatus;
    const totalKopiykas = raw.total_sum ?? Math.round((fallbackTotal ?? 0) * 100);
    const receipt: CheckboxReceipt = {
      receiptId: raw.id ?? '',
      status: TERMINAL.includes(status) ? status : 'CREATED',
      total: totalKopiykas / 100,
    };
    if (raw.fiscal_code) receipt.fiscalCode = raw.fiscal_code;
    if (raw.error_message) receipt.error = raw.error_message;
    return receipt;
  }

  private async request<T>(
    method: string,
    path: string,
    body?: Record<string, unknown>,
    headers: Record<string, string> = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    let response: CheckboxFetchResponse;
    try {
      response = await this.fetchImpl(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'X-License-Key': this.token,
          ...headers,
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
    } catch (error) {
      throw new CheckboxApiError(
        `checkbox.unreachable: ${(error as Error).message}`,
        'checkbox.unreachable'
      );
    }

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new CheckboxApiError(
        `checkbox.http_error: ${response.status} ${detail}`.trim(),
        'checkbox.http_error',
        response.status
      );
    }

    try {
      return (await response.json()) as T;
    } catch {
      throw new CheckboxApiError(
        'checkbox.bad_payload: response is not JSON',
        'checkbox.bad_payload',
        response.status
      );
    }
  }
}

/** Builds the client from the environment; undefined when no token is set. */
export function checkboxClientFromEnv(
  env: NodeJS.ProcessEnv = process.env,
  fetchImpl?: CheckboxFetch
): CheckboxApiClient | undefined {
  const token = env.CHECKBOX_API_TOKEN;
  if (!token) return undefined;
  const options: CheckboxApiClientOptions = { token };
  if (env.CHECKBOX_API_URL) options.baseUrl = env.CHECKBOX_API_URL;
  if (env.CHECKBOX_CASH_REGISTER_ID) options.cashRegisterId = env.CHECKBOX_CASH_REGISTER_ID;
  if (fetchImpl) options.fetchImpl = fetchImpl;
  return new CheckboxApiClient(options);
}
