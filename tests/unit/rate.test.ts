import assert from 'node:assert/strict';
import test from 'node:test';
import { RateController } from '../../src/controllers/RateController';
import { ExchangeRateService } from '../../src/services/ExchangeRateService';

// Golden path for testing a layered design: fake the infrastructure edge,
// exercise controller -> service for real. No network, no mocking framework.
test('controller returns the rate the service fetched', async () => {
  const fakeGet = async <T>(url: string) => {
    assert.equal(url, 'https://rates.test/rates/GBP/EUR');
    return { rate: 1.17 } as T;
  };
  const controller = new RateController(new ExchangeRateService('https://rates.test', fakeGet));
  assert.deepEqual(await controller.get('GBP', 'EUR'), { from: 'GBP', to: 'EUR', rate: 1.17 });
});
