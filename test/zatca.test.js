// Run with: node --test
const test = require('node:test');
const assert = require('node:assert');
const Z = require('../zatca.js');
const qrcode = require('../vendor/qrcode.js');
const jsQR = require('../vendor/jsQR.js');

const SAMPLE = { sellerName: 'Bobs Records', vatNumber: '310122393500003', timestamp: '2022-04-25T15:30:00Z', total: 1000, vatTotal: 150 };
// Widely published ZATCA example payload for the fields above.
const SAMPLE_B64 = 'AQxCb2JzIFJlY29yZHMCDzMxMDEyMjM5MzUwMDAwMwMUMjAyMi0wNC0yNVQxNTozMDowMFoEBzEwMDAuMDAFBjE1MC4wMA==';

test('encodes the published ZATCA example byte for byte', () => {
  assert.strictEqual(Z.encodeQr(SAMPLE), SAMPLE_B64);
});

test('decodes it back', () => {
  const f = Z.decodeQr(SAMPLE_B64);
  assert.strictEqual(f.sellerName, 'Bobs Records');
  assert.strictEqual(f.vatNumber, '310122393500003');
  assert.strictEqual(f.timestamp, '2022-04-25T15:30:00Z');
  assert.strictEqual(f.total, '1000.00');
  assert.strictEqual(f.vatTotal, '150.00');
});

test('Arabic seller names use UTF-8 byte lengths', () => {
  const name = 'مؤسسة أمين للتقنية';
  const b64 = Z.encodeQr(Object.assign({}, SAMPLE, { sellerName: name }));
  const bytes = Buffer.from(b64, 'base64');
  assert.strictEqual(bytes[0], 1);
  assert.strictEqual(bytes[1], Buffer.byteLength(name, 'utf8'));
  assert.strictEqual(Z.decodeQr(b64).sellerName, name);
});

test('Date objects become UTC ISO 8601 without milliseconds', () => {
  const b64 = Z.encodeQr(Object.assign({}, SAMPLE, { timestamp: new Date('2026-12-14T10:15:30.456Z') }));
  assert.strictEqual(Z.decodeQr(b64).timestamp, '2026-12-14T10:15:30Z');
});

test('input errors', () => {
  assert.throws(() => Z.encodeQr(Object.assign({}, SAMPLE, { sellerName: ' ' })), /SELLER_NAME_REQUIRED/);
  assert.throws(() => Z.encodeQr(Object.assign({}, SAMPLE, { vatNumber: '123' })), /INVALID_VAT_NUMBER/);
  assert.throws(() => Z.encodeQr(Object.assign({}, SAMPLE, { total: 'abc' })), /INVALID_AMOUNT/);
  assert.throws(() => Z.encodeQr(Object.assign({}, SAMPLE, { sellerName: 'x'.repeat(256) })), /VALUE_TOO_LONG/);
  assert.throws(() => Z.decodeQr('not base64!'), /INVALID_BASE64/);
  assert.throws(() => Z.decodeQr(SAMPLE_B64.slice(0, 40)), /TRUNCATED|INVALID_BASE64/);
  assert.throws(() => Z.decodeQr(Buffer.from([1, 1, 65]).toString('base64')), /MISSING_TAG/);
});

test('checkQr flags wrong VAT and keeps extra tags', () => {
  const ok = Z.decodeQr(Z.encodeQr(Object.assign({}, SAMPLE, { total: 1150, vatTotal: 150 })));
  assert.deepStrictEqual(Z.checkQr(ok), []);
  const off = Z.decodeQr(SAMPLE_B64); // 150 is 15% of 1000, not of a 1000 VAT-inclusive total
  assert.deepStrictEqual(Z.checkQr(off).map(i => i.code), ['VAT_NOT_STANDARD_RATE']);
  const withExtra = Buffer.concat([Buffer.from(SAMPLE_B64, 'base64'), Buffer.from([6, 2, 0xAB, 0xCD])]).toString('base64');
  assert.ok(Z.decodeQr(withExtra).extra[6]);
});

test('calculate(): VAT-exclusive prices, discounts and fractional quantities', () => {
  const r = Z.calculate([
    { name: 'Design', quantity: 1, unitPrice: 2500 },
    { name: 'Hosting', quantity: 1, unitPrice: 600, discount: 100 },
    { name: 'Coffee', quantity: 1.5, unitPrice: 33.33 }
  ]);
  assert.strictEqual(r.subtotal, 3150);
  assert.strictEqual(r.discount, 100);
  assert.strictEqual(r.taxable, 3050);
  assert.strictEqual(r.vatTotal, 457.5);
  assert.strictEqual(r.total, 3507.5);
});

test('calculate(): VAT-inclusive prices', () => {
  const r = Z.calculate([{ name: 'Shirt', quantity: 2, unitPrice: 57.5 }], { pricesIncludeVat: true });
  assert.strictEqual(r.total, 115);
  assert.strictEqual(r.taxable, 100);
  assert.strictEqual(r.vatTotal, 15);
  assert.throws(() => Z.calculate([{ quantity: 0, unitPrice: 5 }]), /INVALID_LINE/);
  assert.throws(() => Z.calculate([{ quantity: 1, unitPrice: 5, discount: 6 }]), /DISCOUNT_TOO_LARGE/);
});

test('the payload survives a real QR code round trip', () => {
  for (const name of ['Bobs Records', 'مؤسسة أمين للتقنية والحلول البرمجية']) {
    const b64 = Z.encodeQr(Object.assign({}, SAMPLE, { sellerName: name, total: 1150 }));
    const qr = qrcode(0, 'M');
    qr.addData(b64, 'Byte');
    qr.make();
    const n = qr.getModuleCount(), cell = 4, margin = 4, size = (n + 2 * margin) * cell;
    const px = new Uint8ClampedArray(size * size * 4).fill(255);
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) {
      for (let y = 0; y < cell; y++) for (let x = 0; x < cell; x++) {
        const i = (((r + margin) * cell + y) * size + (c + margin) * cell + x) * 4;
        px[i] = px[i + 1] = px[i + 2] = 0;
      }
    }
    const found = jsQR(px, size, size);
    assert.ok(found, 'QR not readable');
    assert.strictEqual(found.data, b64);
    assert.strictEqual(Z.decodeQr(found.data).sellerName, name);
  }
});
