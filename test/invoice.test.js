'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');
var reports = require('../lib/reports');

test('invoice figures match billed pricing for an HSN-taxed order with a capped coupon', function () {
  var item = {
    id: 7,
    sku: 'RICE-BULK',
    name: 'Bulk Rice',
    hsn: '1006',
    price: 2000,
    qty: 1
  };
  var billed = pricing.computeTotals([item], 'SAVE10');
  var invoiceFigures = invoice.computeInvoiceFigures({ items: [item], coupon: 'SAVE10' });

  assert.deepEqual({
    subtotal: invoiceFigures.subtotal,
    discount: invoiceFigures.discount,
    tax: invoiceFigures.tax,
    cgst: invoiceFigures.cgst,
    sgst: invoiceFigures.sgst,
    total: invoiceFigures.total
  }, {
    subtotal: billed.subtotal,
    discount: billed.discount,
    tax: billed.tax,
    cgst: billed.cgst,
    sgst: billed.sgst,
    total: billed.total
  });
});

test('invoice uses the HSN slab for rice and matches billed GST', function () {
  var item = {
    id: 1,
    sku: 'RICE-1',
    name: 'Rice',
    hsn: '1006',
    price: 100,
    qty: 1
  };

  var billed = pricing.computeTotals([item], '');
  var invoiceFigures = invoice.computeInvoiceFigures({ items: [item], coupon: '' });

  assert.equal(billed.tax, 5);
  assert.equal(billed.cgst, 2.5);
  assert.equal(billed.sgst, 2.5);
  assert.equal(billed.total, 105);

  assert.equal(invoiceFigures.rows[0].gstPercent, 5);
  assert.equal(invoiceFigures.tax, 5);
  assert.equal(invoiceFigures.cgst, 2.5);
  assert.equal(invoiceFigures.sgst, 2.5);
  assert.equal(invoiceFigures.total, 105);
});

test('invoice applies SAVE10 before tax and reconciles to the billed figures', function () {
  var item = {
    id: 2,
    sku: 'TEA-1',
    name: 'Tea',
    hsn: '0902',
    price: 500,
    qty: 1
  };
  var billed = pricing.computeTotals([item], 'SAVE10');
  var order = {
    id: 1001,
    date: '01/01/2026',
    customer: 'In-memory customer',
    coupon: 'SAVE10',
    items: [item],
    subtotal: billed.subtotal,
    discount: billed.discount,
    tax: billed.tax,
    total: billed.total
  };
  var invoiceFigures = invoice.computeInvoiceFigures(order);
  var reconciliation = reports.getGstReconciliation({ orders: [order] });

  assert.equal(billed.discount, 50);
  assert.equal(billed.tax, 81);
  assert.equal(billed.cgst, 40.5);
  assert.equal(billed.sgst, 40.5);
  assert.equal(billed.total, 531);

  assert.equal(invoiceFigures.discount, 50);
  assert.equal(invoiceFigures.tax, 81);
  assert.equal(invoiceFigures.cgst, 40.5);
  assert.equal(invoiceFigures.sgst, 40.5);
  assert.equal(invoiceFigures.total, 531);

  assert.equal(reconciliation.mismatchCount, 0);
  assert.equal(reconciliation.rows[0].matched, true);
  assert.equal(reconciliation.rows[0].delta, 0);
  assert.equal(reconciliation.totalDelta, 0);
});

test('invoice applies the SAVE10 max discount cap to a large cart', function () {
  var item = {
    id: 3,
    sku: 'TEA-LARGE',
    name: 'Bulk Tea',
    hsn: '0902',
    price: 2000,
    qty: 1
  };

  var billed = pricing.computeTotals([item], 'SAVE10');
  var invoiceFigures = invoice.computeInvoiceFigures({ items: [item], coupon: 'SAVE10' });

  assert.equal(billed.discount, 150);
  assert.equal(billed.tax, 333);
  assert.equal(billed.total, 2183);

  assert.equal(invoiceFigures.discount, 150);
  assert.equal(invoiceFigures.tax, 333);
  assert.equal(invoiceFigures.total, 2183);
});

test('invoice uses the 12% HSN slab and matches billed GST', function () {
  var item = {
    id: 4,
    sku: 'GHEE-1',
    name: 'Ghee',
    hsn: '0405',
    price: 100,
    qty: 1
  };

  var billed = pricing.computeTotals([item], '');
  var invoiceFigures = invoice.computeInvoiceFigures({ items: [item], coupon: '' });

  assert.equal(billed.lines[0].gstPercent, 12);
  assert.equal(billed.tax, 12);
  assert.equal(billed.total, 112);

  assert.equal(invoiceFigures.rows[0].gstPercent, 12);
  assert.equal(invoiceFigures.tax, 12);
  assert.equal(invoiceFigures.cgst, 6);
  assert.equal(invoiceFigures.sgst, 6);
  assert.equal(invoiceFigures.total, 112);
});

test('invoice applies FLAT50 before calculating GST', function () {
  var item = {
    id: 5,
    sku: 'TEA-FLAT',
    name: 'Tea',
    hsn: '0902',
    price: 300,
    qty: 1
  };

  var billed = pricing.computeTotals([item], 'FLAT50');
  var invoiceFigures = invoice.computeInvoiceFigures({ items: [item], coupon: 'FLAT50' });

  assert.equal(billed.discount, 50);
  assert.equal(billed.tax, 45);
  assert.equal(billed.total, 295);

  assert.equal(invoiceFigures.discount, 50);
  assert.equal(invoiceFigures.tax, 45);
  assert.equal(invoiceFigures.total, 295);
});

test('invoice and reconciliation match an all-18% order without a coupon', function () {
  var item = {
    id: 6,
    sku: 'COFFEE-1',
    name: 'Coffee',
    hsn: '0901',
    price: 100,
    qty: 1
  };
  var billed = pricing.computeTotals([item], '');
  var order = {
    id: 1002,
    date: '02/01/2026',
    customer: 'In-memory customer',
    coupon: '',
    items: [item],
    subtotal: billed.subtotal,
    discount: billed.discount,
    tax: billed.tax,
    total: billed.total
  };
  var invoiceFigures = invoice.computeInvoiceFigures(order);
  var reconciliation = reports.getGstReconciliation({ orders: [order] });

  assert.equal(billed.tax, 18);
  assert.equal(billed.cgst, 9);
  assert.equal(billed.sgst, 9);
  assert.equal(billed.total, 118);

  assert.equal(invoiceFigures.tax, 18);
  assert.equal(invoiceFigures.cgst, 9);
  assert.equal(invoiceFigures.sgst, 9);
  assert.equal(invoiceFigures.total, 118);

  assert.equal(reconciliation.mismatchCount, 0);
  assert.equal(reconciliation.rows[0].matched, true);
  assert.equal(reconciliation.rows[0].delta, 0);
  assert.equal(reconciliation.totalDelta, 0);
});
