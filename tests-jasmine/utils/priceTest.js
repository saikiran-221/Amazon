import {formatCurrency} from '../../scripts/utils/price.js';

describe('test suite: formatCurrency',() => {
  it('work with priceCents',() => {
    expect(formatCurrency(2095)).toEqual('20.95');
  });

  it('works with 0',() => {
    expect(formatCurrency(0)).toEqual('0.00');
  });
  
  it('works with rounding numbers',() => {
   expect(formatCurrency(2000.5)).toEqual('20.01');
  });
});