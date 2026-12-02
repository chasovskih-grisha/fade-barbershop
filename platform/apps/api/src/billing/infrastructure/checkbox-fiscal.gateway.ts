import { Injectable, Optional } from '@nestjs/common';
import { FiscalGateway, FiscalReceiptDetails } from '../domain/fiscal.gateway.interface';
import {
  CheckboxApiClient,
  checkboxClientFromEnv,
  type CheckboxReceipt,
} from './checkbox-api.client';

/**
 * T-092 · Checkbox fiscal gateway.
 *
 * With a client (token configured) it posts a real sell receipt and polls the
 * provider until the receipt is terminal, so a DONE fiscal code is the
 * provider's, not a random number. Without a client — local runs and unit
 * tests — it keeps the in-memory behaviour, which is a stub and proves nothing
 * about PAY-001…002.
 */
@Injectable()
export class CheckboxFiscalGateway implements FiscalGateway {
  private receipts = new Map<
    string,
    {
      status: 'CREATED' | 'DONE' | 'CANCELLED' | 'ERROR';
      total: number;
      fiscalCode?: string;
      error?: string;
    }
  >();
  private shiftOpenedAt: Date | null = new Date(Date.now() - 2 * 3600 * 1000);
  private readonly client?: CheckboxApiClient;
  private readonly pollAttempts: number;
  private readonly pollDelayMs: number;

  constructor(
    @Optional()
    options: {
      client?: CheckboxApiClient;
      pollAttempts?: number;
      pollDelayMs?: number;
    } = {}
  ) {
    const client = options.client ?? checkboxClientFromEnv();
    if (client) this.client = client;
    this.pollAttempts = options.pollAttempts ?? 5;
    this.pollDelayMs = options.pollDelayMs ?? 500;
  }

  /** True when the gateway talks to the provider rather than to memory. */
  get usesProvider(): boolean {
    return this.client !== undefined;
  }

  /** In-memory mode only: tests move the fake shift around. */
  setShiftOpenedAt(date: Date | null) {
    this.shiftOpenedAt = date;
  }

  async checkShiftOpen(params: {
    cashRegisterId?: string;
    traceId: string;
  }): Promise<{ isOpen: boolean; openedAt?: Date; isTooLong?: boolean }> {
    if (this.client) {
      return this.client.getShift(params.cashRegisterId);
    }
    if (!this.shiftOpenedAt) {
      return { isOpen: false };
    }
    const ageMs = Date.now() - this.shiftOpenedAt.getTime();
    const isTooLong = ageMs > 24 * 3600 * 1000;
    return {
      isOpen: true,
      openedAt: this.shiftOpenedAt,
      isTooLong,
    };
  }

  async createReceipt(params: {
    paymentId: string;
    appointmentId?: string;
    amount: number;
    type: 'prepayment' | 'sale' | 'return';
    items: Array<{ name: string; price: number; quantity: number }>;
    cashRegisterId?: string;
    traceId: string;
    customRelationId?: string;
  }): Promise<FiscalReceiptDetails> {
    if (params.amount <= 0) {
      throw new Error('receipt.zero_payment_after_rounding: amount must be greater than zero');
    }

    if (this.client) {
      const sellParams = {
        paymentId: params.paymentId,
        amount: params.amount,
        items: params.items,
        type: params.type,
        traceId: params.traceId,
        ...(params.cashRegisterId ? { cashRegisterId: params.cashRegisterId } : {}),
        ...(params.customRelationId ? { customRelationId: params.customRelationId } : {}),
      };
      const created = await this.client.createReceipt(sellParams);
      const settled =
        created.status === 'CREATED'
          ? await this.client.waitForReceipt(created.receiptId, params.traceId, {
              attempts: this.pollAttempts,
              delayMs: this.pollDelayMs,
            })
          : created;
      return this.toDetails(settled);
    }

    const shift = await this.checkShiftOpen({
      ...(params.cashRegisterId ? { cashRegisterId: params.cashRegisterId } : {}),
      traceId: params.traceId,
    });
    if (!shift.isOpen) {
      throw new Error('shift.not_opened: Cash register shift is not open');
    }
    if (shift.isTooLong) {
      throw new Error('shift.opened_too_long: Shift open longer than 24 hours');
    }

    const receiptId = `rcpt_${params.paymentId}_${Date.now()}`;
    const fiscalCode = `fc_${Math.floor(Math.random() * 1000000)}`;

    this.receipts.set(receiptId, {
      status: 'DONE',
      total: params.amount,
      fiscalCode,
    });

    return {
      receiptId,
      fiscalCode,
      status: 'DONE',
      total: params.amount,
    };
  }

  async getReceiptStatus(params: {
    receiptId: string;
    traceId: string;
  }): Promise<FiscalReceiptDetails> {
    if (this.client) {
      return this.toDetails(await this.client.getReceipt(params.receiptId, params.traceId));
    }
    const r = this.receipts.get(params.receiptId);
    if (!r) {
      throw new Error(`Receipt not found: ${params.receiptId}`);
    }
    return {
      receiptId: params.receiptId,
      ...(r.fiscalCode ? { fiscalCode: r.fiscalCode } : {}),
      status: r.status,
      total: r.total,
      ...(r.error ? { error: r.error } : {}),
    };
  }

  private toDetails(receipt: CheckboxReceipt): FiscalReceiptDetails {
    return {
      receiptId: receipt.receiptId,
      status: receipt.status,
      total: receipt.total,
      ...(receipt.fiscalCode ? { fiscalCode: receipt.fiscalCode } : {}),
      ...(receipt.error ? { error: receipt.error } : {}),
    };
  }
}
