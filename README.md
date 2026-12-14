<div align="center">

# 🧾 فاتورة ضريبية مع رمز QR | ZATCA QR Invoice

**أنشئ فاتورة ضريبية مبسطة مع رمز QR بصيغة هيئة الزكاة والضريبة والجمارك، واقرأ رمز أي فاتورة وتحقق منه.**

**Create simplified tax invoices with a ZATCA (Fatoora) compliant QR code, and read and check the QR code of any Saudi e-invoice. Runs in your browser.**

### [🚀 جرّبها الآن | Try it live](https://amenalseady11.github.io/zatca-qr-invoice/)

![License: MIT](https://img.shields.io/badge/license-MIT-green) ![No build step](https://img.shields.io/badge/build-none-blue) ![Tests](https://img.shields.io/badge/tests-node%20--test-0b6e4f) ![ZATCA Phase 1](https://img.shields.io/badge/ZATCA-phase%201%20QR-0b6e4f)

</div>

---

## ✨ المزايا

- **إنشاء فاتورة ضريبية مبسطة** ببيانات البائع والرقم الضريبي والبنود والخصومات، وحساب الضريبة 15% تلقائياً (الأسعار شاملة أو غير شاملة الضريبة).
- **رمز QR بالحقول الخمسة الإلزامية:** اسم البائع، الرقم الضريبي، وقت الإصدار، الإجمالي شامل الضريبة، ومبلغ الضريبة، بترميز TLV ثم Base64.
- **المبلغ بالحروف** بالعربي والإنجليزي أسفل الفاتورة.
- **طباعة أو حفظ PDF** بتنسيق نظيف، وتنزيل رمز QR كصورة PNG.
- **قراءة رمز QR والتحقق منه:** الصق النص أو ارفع صورة الرمز، وتعرض الأداة الحقول وتنبهك للأخطاء (رقم ضريبي غير صحيح، ضريبة لا تساوي 15%، تاريخ بصيغة خاطئة).
- **يحفظ بيانات منشأتك** في المتصفح للفاتورة القادمة.
- **خصوصية:** كل شيء يعمل في متصفحك، ولا تُرسل أي بيانات لأي خادم.

## ✨ Features

- **Invoice builder:** seller details, line items, discounts, fractional quantities, 15% VAT on VAT-exclusive or VAT-inclusive prices. VAT is rounded per line and summed.
- **ZATCA QR code** with the five mandatory fields (seller name, VAT number, timestamp, total with VAT, VAT total) encoded as TLV then Base64. The encoder matches the widely published ZATCA example byte for byte, and Arabic names use correct UTF-8 byte lengths.
- **Amount in words** in Arabic and English (via [tafqeet-js](https://github.com/amenalseady11/tafqeet-js)).
- **Print or save as PDF**, and download the QR as a PNG.
- **QR reader and checker:** paste the Base64 text or upload a photo of the code. It shows the fields and flags a malformed VAT number, a bad timestamp, VAT larger than the total, or VAT that is not 15% of the total. Phase 2 tags (6 and above) are listed.
- Remembers your business details locally. No server, no sign-up.

> **Scope:** this covers the QR code required since phase 1 (generation phase) of e-invoicing. Phase 2 (integration phase) also needs an approved e-invoicing solution that signs invoices (XML, cryptographic stamp) and reports them to ZATCA. This tool does not do that.

## 🧑‍💻 Use the library

`zatca.js` has no dependencies and works in the browser or Node.js:

```js
const Zatca = require('./zatca.js');   // or <script src="zatca.js"></script> → window.Zatca

const base64 = Zatca.encodeQr({
  sellerName: 'Bobs Records',
  vatNumber: '310122393500003',
  timestamp: '2022-04-25T15:30:00Z',   // or a Date
  total: 1000,                         // invoice total including VAT
  vatTotal: 150
});
// 'AQxCb2JzIFJlY29yZHMCDzMxMDEyMjM5MzUwMDAwMwMUMjAyMi0wNC0yNVQxNTozMDowMFoEBzEwMDAuMDAFBjE1MC4wMA=='

Zatca.decodeQr(base64);                // { sellerName, vatNumber, timestamp, total, vatTotal, extra }
Zatca.checkQr(Zatca.decodeQr(base64)); // [{ level: 'warning', code: 'VAT_NOT_STANDARD_RATE' }]

Zatca.calculate(
  [{ name: 'Design', quantity: 1, unitPrice: 2500 }, { name: 'Hosting', quantity: 1, unitPrice: 600, discount: 100 }],
  { pricesIncludeVat: false }
);
// { subtotal: 3100, discount: 100, taxable: 3000, vatTotal: 450, total: 3450, lines: [...] }
```

Put the Base64 string in any QR library (this demo uses [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator)). Error codes have Arabic and English messages in `Zatca.MESSAGES`.

## ✅ Tests

```bash
node --test
```

Includes the published ZATCA example, Arabic UTF-8 lengths, error cases, VAT maths, and a full round trip: payload → QR image → decoded with jsQR → fields.

## 🛠️ Run locally

```bash
git clone https://github.com/amenalseady11/zatca-qr-invoice.git
cd zatca-qr-invoice
python3 -m http.server 8000   # open http://localhost:8000
```

## 📚 Third-party code

See [`vendor/README.md`](vendor/README.md): qrcode-generator (MIT) and jsQR (Apache-2.0).

## 📄 License

[MIT](LICENSE). This project is not affiliated with ZATCA. إذا أفادتك الأداة، ⭐ النجمة تساعد غيرك يلقاها.
