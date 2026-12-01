import test from 'node:test';
import assert from 'node:assert/strict';
import { MUSEUMS } from '../data/museums';
import {
  calculatePricing,
  formatRupiah,
  generateBarcodeBars,
  generateBookingId,
  generateQrMatrix,
  SCREEN_TRANSITION_VARIANTS,
  validateVisitorInfo,
} from './bookingLogic';

test('calculatePricing computes distinct totals for Museum Perjuangan vs Museum Nusantara', () => {
  const quantities = { dewasa: 2, pelajar: 1, mancanegara: 0 };

  const perjuanganCalc = calculatePricing(MUSEUMS.perjuangan, quantities);
  // Museum Perjuangan: 2 * 25000 + 1 * 15000 = 65000, fee = 3 * 2500 = 7500 -> 72500
  assert.equal(perjuanganCalc.totalTickets, 3);
  assert.equal(perjuanganCalc.subtotal, 65000);
  assert.equal(perjuanganCalc.serviceFee, 7500);
  assert.equal(perjuanganCalc.totalPrice, 72500);

  const nusantaraCalc = calculatePricing(MUSEUMS.nusantara, quantities);
  // Museum Nusantara: 2 * 35000 + 1 * 20000 = 90000, fee = 3 * 2500 = 7500 -> 97500
  assert.equal(nusantaraCalc.totalTickets, 3);
  assert.equal(nusantaraCalc.subtotal, 90000);
  assert.equal(nusantaraCalc.serviceFee, 7500);
  assert.equal(nusantaraCalc.totalPrice, 97500);
});

test('formatRupiah formats Indonesian currency deterministically', () => {
  assert.equal(formatRupiah(0), 'Rp 0');
  assert.equal(formatRupiah(35000), 'Rp 35.000');
  assert.equal(formatRupiah(125500), 'Rp 125.500');
});

test('generateBookingId creates unique IDs with museum-specific prefix', () => {
  const idPerjuangan = generateBookingId('perjuangan', '2026-12-01', 12345);
  const idNusantara = generateBookingId('nusantara', '2026-12-01', 12345);
  const idNusantaraOther = generateBookingId('nusantara', '2026-12-01', 99887);

  assert.match(idPerjuangan, /^MSN-PRJ-261201-[A-Z0-9]{4}$/);
  assert.match(idNusantara, /^MSN-NST-261201-[A-Z0-9]{4}$/);
  assert.notEqual(idNusantara, idNusantaraOther);
});

test('generateQrMatrix and generateBarcodeBars produce deterministic outputs keyed on bookingId', () => {
  const qr1a = generateQrMatrix('MSN-PRJ-261201-A7K9');
  const qr1b = generateQrMatrix('MSN-PRJ-261201-A7K9');
  const qr2 = generateQrMatrix('MSN-NST-261201-B4M2');

  assert.equal(qr1a.length, 21);
  assert.deepEqual(qr1a, qr1b);
  assert.notDeepEqual(qr1a, qr2);
  // Top-left 7x7 finder corner border must be filled
  assert.equal(qr1a[0][0], true);
  assert.equal(qr1a[3][3], true);

  const bars1 = generateBarcodeBars('MSN-PRJ-261201-A7K9');
  const bars2 = generateBarcodeBars('MSN-NST-261201-B4M2');
  assert.ok(bars1.length > 20);
  assert.notDeepEqual(bars1, bars2);
});

test('validateVisitorInfo rejects empty or malformed fields and accepts valid data', () => {
  const invalid = validateVisitorInfo({
    fullName: 'Al',
    email: 'not-an-email',
    phone: '123',
  });
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.phone);

  const valid = validateVisitorInfo({
    fullName: 'Naufal Pratama',
    email: 'naufal@example.com',
    phone: '081234567890',
  });
  assert.equal(valid.isValid, true);
  assert.deepEqual(valid.errors, {});
});

test('SCREEN_TRANSITION_VARIANTS uses directional x: 40 -> 0 forward and x: -40 -> 0 backward at 0.35s easeOut', () => {
  assert.deepEqual(SCREEN_TRANSITION_VARIANTS.initial(1), { x: 40, opacity: 0 });
  assert.deepEqual(SCREEN_TRANSITION_VARIANTS.initial(-1), { x: -40, opacity: 0 });
  assert.equal(SCREEN_TRANSITION_VARIANTS.animate.x, 0);
  assert.equal(SCREEN_TRANSITION_VARIANTS.animate.transition.duration, 0.35);
  assert.equal(SCREEN_TRANSITION_VARIANTS.animate.transition.ease, 'easeOut');
  assert.equal(SCREEN_TRANSITION_VARIANTS.exit(1).x, -40);
  assert.equal(SCREEN_TRANSITION_VARIANTS.exit(-1).x, 40);
});
