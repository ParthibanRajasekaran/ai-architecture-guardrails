import { httpGetJson } from '../infrastructure/httpClient';

/** Golden path: services own infrastructure access, including the approved HTTP client. */
export class ExchangeRateService {
  constructor(private readonly baseUrl: string, private readonly get = httpGetJson) {}

  async rate(from: string, to: string): Promise<number> {
    const body = await this.get<{ rate: number }>(`${this.baseUrl}/rates/${from}/${to}`);
    return body.rate;
  }
}
