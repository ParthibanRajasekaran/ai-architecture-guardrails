import { ExchangeRateService } from '../services/ExchangeRateService';

/** Golden path: a thin controller. It only talks to a service, never to infrastructure. */
export class RateController {
  constructor(private readonly rates: ExchangeRateService) {}

  async get(from: string, to: string): Promise<{ from: string; to: string; rate: number }> {
    return { from, to, rate: await this.rates.rate(from, to) };
  }
}
