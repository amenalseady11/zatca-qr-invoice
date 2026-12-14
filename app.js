/* ZATCA QR invoice: page logic. Everything runs in the browser; nothing is sent anywhere. */
(function () {
  'use strict';
  const Z = window.Zatca;
  const UI_KEY = 'zatca:ui', SELLER_KEY = 'zatca:seller';
  const T = {
    ar: {
      appName: 'فاتورة ضريبية مع رمز QR', tabCreate: 'إنشاء فاتورة', tabRead: 'قراءة رمز QR والتحقق منه',
      seller: 'بيانات البائع', sellerName: 'اسم البائع (المنشأة)', vatNumber: 'الرقم الضريبي', crNumber: 'السجل التجاري (اختياري)', address: 'العنوان (اختياري)',
      invoice: 'بيانات الفاتورة', invoiceNo: 'رقم الفاتورة', issued: 'تاريخ ووقت الإصدار', buyer: 'اسم العميل (اختياري)',
      items: 'البنود', colItem: 'الصنف أو الخدمة', colQty: 'الكمية', colPrice: 'سعر الوحدة', colDisc: 'الخصم', addLine: '+ إضافة بند',
      inclusive: 'الأسعار شاملة الضريبة', print: 'طباعة / حفظ PDF', downloadQr: 'تنزيل رمز QR', copyB64: 'نسخ نص الرمز (Base64)',
      rawTitle: 'نص رمز QR بصيغة Base64', copied: 'تم النسخ ✓', remove: 'حذف',
      readLabel: 'الصق نص رمز QR (Base64)، أو اختر صورة الرمز', readBtn: 'اقرأ الرمز', readImage: 'اختر صورة رمز QR',
      noQrInImage: 'لم أجد رمز QR في الصورة. جرّب صورة أوضح أو مقصوصة على الرمز.', notZatca: 'هذا الرمز لا يحتوي بيانات فاتورة بصيغة هيئة الزكاة.',
      fSeller: 'البائع', fVat: 'الرقم الضريبي', fTime: 'وقت الإصدار', fTotal: 'الإجمالي شامل الضريبة', fVatTotal: 'مبلغ الضريبة', fExtra: 'حقول إضافية',
      allGood: 'الرمز سليم ✓', hasIssues: 'في الرمز ملاحظات', phase2: 'يحتوي حقول المرحلة الثانية (التوقيع والمفتاح العام).',
      mInvoiceNo: 'رقم الفاتورة', mDate: 'التاريخ', mSeller: 'البائع', mVat: 'الرقم الضريبي', mCr: 'السجل التجاري', mAddress: 'العنوان', mBuyer: 'العميل',
      lItem: 'البند', lQty: 'الكمية', lPrice: 'السعر', lVat: 'الضريبة', lTotal: 'الإجمالي',
      tSubtotal: 'المجموع قبل الخصم', tDiscount: 'الخصم', tTaxable: 'المبلغ الخاضع للضريبة', tVat: 'ضريبة القيمة المضافة 15%', tTotal: 'الإجمالي شامل الضريبة',
      sar: 'ر.س', sample: { seller: 'مؤسسة النموذج للتجارة', item1: 'تصميم موقع إلكتروني', item2: 'استضافة سنوية' },
      note: 'الرمز يتبع صيغة TLV و Base64 بالحقول الخمسة الإلزامية لهيئة الزكاة والضريبة والجمارك (المرحلة الأولى). المرحلة الثانية (الربط) تحتاج نظام فوترة معتمد وتوقيعاً رقمياً. كل شيء يعمل في متصفحك ولا يُرسل أي بيانات.',
      footer: 'أداة مجانية ومفتوحة المصدر'
    },
    en: {
      appName: 'ZATCA QR Invoice', tabCreate: 'Create invoice', tabRead: 'Read and check a QR code',
      seller: 'Seller', sellerName: 'Seller name (business)', vatNumber: 'VAT number', crNumber: 'CR number (optional)', address: 'Address (optional)',
      invoice: 'Invoice', invoiceNo: 'Invoice number', issued: 'Issue date and time', buyer: 'Customer name (optional)',
      items: 'Items', colItem: 'Item or service', colQty: 'Qty', colPrice: 'Unit price', colDisc: 'Discount', addLine: '+ Add line',
      inclusive: 'Prices include VAT', print: 'Print / save PDF', downloadQr: 'Download QR', copyB64: 'Copy QR text (Base64)',
      rawTitle: 'QR content as Base64', copied: 'Copied ✓', remove: 'Remove',
      readLabel: 'Paste the QR text (Base64), or choose a picture of the code', readBtn: 'Read code', readImage: 'Choose QR picture',
      noQrInImage: 'No QR code found in the picture. Try a clearer picture cropped to the code.', notZatca: 'This code does not hold ZATCA invoice data.',
      fSeller: 'Seller', fVat: 'VAT number', fTime: 'Issued at', fTotal: 'Total incl. VAT', fVatTotal: 'VAT amount', fExtra: 'Extra fields',
      allGood: 'The code looks good ✓', hasIssues: 'The code has issues', phase2: 'Contains phase 2 fields (signature and public key).',
      mInvoiceNo: 'Invoice no.', mDate: 'Date', mSeller: 'Seller', mVat: 'VAT no.', mCr: 'CR no.', mAddress: 'Address', mBuyer: 'Customer',
      lItem: 'Item', lQty: 'Qty', lPrice: 'Price', lVat: 'VAT', lTotal: 'Total',
      tSubtotal: 'Subtotal', tDiscount: 'Discount', tTaxable: 'Taxable amount', tVat: 'VAT 15%', tTotal: 'Total incl. VAT',
      sar: 'SAR', sample: { seller: 'Sample Trading Est.', item1: 'Website design', item2: 'Annual hosting' },
      note: 'The QR uses the TLV + Base64 format with the five fields ZATCA requires (phase 1). Phase 2 (integration) needs an approved e-invoicing system and a cryptographic stamp. Everything runs in your browser; no data is sent.',
      footer: 'Free and open source'
    }
  };

  let lang = localStorage.getItem(UI_KEY) || ((navigator.language || 'ar').slice(0, 2) === 'en' ? 'en' : 'ar');
  if (!T[lang]) lang = 'ar';
  const t = k => T[lang][k];
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  let lastB64 = '', lastQr = null;

  // ------------------------------------------------------------- form
  function addLine(l) {
    l = l || { name: '', quantity: 1, unitPrice: '', discount: '' };
    const tr = document.createElement('tr');
    tr.innerHTML = `<td><input type="text" class="f-name" value="${esc(l.name)}"></td>
      <td><input type="number" class="f-qty ltr" min="0" step="any" value="${esc(l.quantity)}"></td>
      <td><input type="number" class="f-price ltr" min="0" step="any" value="${esc(l.unitPrice)}"></td>
      <td><input type="number" class="f-disc ltr" min="0" step="any" value="${esc(l.discount)}"></td>
      <td><button type="button" class="del" aria-label="${t('remove')}">×</button></td>`;
    $('#itemRows').appendChild(tr);
  }

  function readForm() {
    const lines = [...document.querySelectorAll('#itemRows tr')].map(tr => ({
      name: tr.querySelector('.f-name').value.trim(),
      quantity: tr.querySelector('.f-qty').value,
      unitPrice: tr.querySelector('.f-price').value || 0,
      discount: tr.querySelector('.f-disc').value || 0
    })).filter(l => l.name || Number(l.unitPrice) > 0);
    return {
      sellerName: $('#sellerName').value.trim(), vatNumber: $('#vatNumber').value.replace(/\s/g, ''),
      crNumber: $('#crNumber').value.trim(), address: $('#address').value.trim(),
      invoiceNo: $('#invoiceNo').value.trim(), issued: $('#issued').value, buyer: $('#buyer').value.trim(),
      inclusive: $('#inclusive').checked, lines
    };
  }

  function saveSeller(f) {
    localStorage.setItem(SELLER_KEY, JSON.stringify({ sellerName: f.sellerName, vatNumber: f.vatNumber, crNumber: f.crNumber, address: f.address }));
  }

  // ---------------------------------------------------------- render
  function render() {
    const f = readForm();
    const err = $('#formErr');
    saveSeller(f);
    let calc;
    try {
      calc = Z.calculate(f.lines, { pricesIncludeVat: f.inclusive });
    } catch (e) {
      err.hidden = false; err.textContent = Z.message(e.message, lang); return;
    }
    const issued = f.issued ? new Date(f.issued) : new Date();
    let b64 = '';
    try {
      b64 = Z.encodeQr({ sellerName: f.sellerName, vatNumber: f.vatNumber, timestamp: issued, total: calc.total, vatTotal: calc.vatTotal });
      err.hidden = true;
    } catch (e) {
      err.hidden = false; err.textContent = Z.message(e.message, lang);
    }
    lastB64 = b64;
    $('#b64Out').value = b64;
    drawQr(b64);

    const meta = [
      [t('mInvoiceNo'), f.invoiceNo], [t('mDate'), issued.toLocaleString(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB')],
      [t('mSeller'), f.sellerName], [t('mVat'), f.vatNumber], [t('mCr'), f.crNumber], [t('mAddress'), f.address], [t('mBuyer'), f.buyer]
    ].filter(r => r[1]);
    $('#invMeta').innerHTML = meta.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');

    $('#invLines').innerHTML = `<thead><tr><th>${t('lItem')}</th><th class="num">${t('lQty')}</th><th class="num">${t('lPrice')}</th><th class="num">${t('lVat')}</th><th class="num">${t('lTotal')}</th></tr></thead><tbody>` +
      calc.lines.map(l => `<tr><td>${esc(l.name)}</td><td class="num">${l.quantity}</td><td class="num">${fmt(l.unitPrice)}</td><td class="num">${fmt(l.vat)}</td><td class="num">${fmt(l.total)}</td></tr>`).join('') + '</tbody>';

    const rows = [[t('tSubtotal'), calc.subtotal]];
    if (calc.discount) rows.push([t('tDiscount'), -calc.discount]);
    rows.push([t('tTaxable'), calc.taxable], [t('tVat'), calc.vatTotal]);
    $('#invTotals').innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${fmt(v)} ${t('sar')}</dd>`).join('') +
      `<dt class="grand">${t('tTotal')}</dt><dd class="grand">${fmt(calc.total)} ${t('sar')}</dd>`;
    $('#invWords').innerHTML = window.Tafqeet
      ? `<div>${esc(window.Tafqeet.tafqeet(calc.total))}</div><div dir="ltr">${esc(window.Tafqeet.tafqeetEn(calc.total))}</div>` : '';
  }

  function drawQr(b64) {
    const box = $('#qrBox');
    if (!b64) { box.innerHTML = ''; lastQr = null; return; }
    const qr = window.qrcode(0, 'M');
    qr.addData(b64, 'Byte');
    qr.make();
    lastQr = qr;
    box.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  }

  function downloadPng() {
    if (!lastQr) return;
    const n = lastQr.getModuleCount(), cell = 10, margin = 4, size = (n + margin * 2) * cell;
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, size, size); g.fillStyle = '#000';
    for (let r = 0; r < n; r++) for (let col = 0; col < n; col++) if (lastQr.isDark(r, col)) g.fillRect((col + margin) * cell, (r + margin) * cell, cell, cell);
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png'); a.download = 'zatca-qr-' + ($('#invoiceNo').value || 'invoice').replace(/[^\w-]+/g, '_') + '.png'; a.click();
  }

  // ------------------------------------------------------------ read
  function showDecoded(b64) {
    const out = $('#readResult');
    let f;
    try { f = Z.decodeQr(b64); } catch (e) {
      out.innerHTML = `<p class="warn">${esc(/MISSING_TAG|TRUNCATED/.test(e.message) ? t('notZatca') + ' ' + Z.message(e.message, lang) : Z.message(e.message, lang))}</p>`;
      return;
    }
    const issues = Z.checkQr(f);
    const when = new Date(f.timestamp);
    const rows = [[t('fSeller'), f.sellerName], [t('fVat'), f.vatNumber],
      [t('fTime'), f.timestamp + (isNaN(when) ? '' : ' (' + when.toLocaleString(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB') + ')')],
      [t('fTotal'), f.total + ' ' + t('sar')], [t('fVatTotal'), f.vatTotal + ' ' + t('sar')]];
    const extraTags = Object.keys(f.extra);
    out.innerHTML = `<div class="res ${issues.some(i => i.level === 'error') ? 'is-bad' : ''}">
      <div class="res-main">${issues.some(i => i.level === 'error') ? t('hasIssues') : t('allGood')}</div>
      <dl class="kv">${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      ${issues.length ? `<ul class="issues">${issues.map(i => `<li class="${i.level}">${esc(Z.message(i.code, lang))}</li>`).join('')}</ul>` : ''}
      ${extraTags.length ? `<p class="res-sub">${t('fExtra')}: ${extraTags.join(', ')}. ${extraTags.some(x => Number(x) >= 6) ? t('phase2') : ''}</p>` : ''}
    </div>`;
  }

  function loadJsQr() {
    if (window.jsQR) return Promise.resolve(window.jsQR);
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'vendor/jsQR.js'; s.onload = () => res(window.jsQR); s.onerror = rej;
      document.head.appendChild(s);
    });
  }

  function readImage(file) {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => loadJsQr().then(jsQR => {
      const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      const g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height);
      const data = g.getImageData(0, 0, c.width, c.height);
      const code = jsQR(data.data, c.width, c.height, { inversionAttempts: 'attemptBoth' });
      URL.revokeObjectURL(url);
      if (!code) { $('#readResult').innerHTML = `<p class="warn">${t('noQrInImage')}</p>`; return; }
      $('#b64In').value = code.data.trim();
      showDecoded(code.data.trim());
    });
    img.src = url;
  }

  // ----------------------------------------------------------- misc
  function toast(msg) {
    const n = $('#toast'); n.textContent = msg; n.classList.add('show');
    clearTimeout(toast.tm); toast.tm = setTimeout(() => n.classList.remove('show'), 1500);
  }
  function setTab(name) {
    document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
    $('#panel-create').hidden = name !== 'create';
    $('#panel-read').hidden = name !== 'read';
  }
  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach(n => { n.textContent = t(n.dataset.i18n); });
    $('#uiLangBtn').textContent = lang === 'ar' ? 'English' : 'العربية';
    render();
    if ($('#b64In').value.trim()) showDecoded($('#b64In').value.trim());
  }

  function localDateTime(d) {
    const p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  }

  // ----------------------------------------------------------- init
  const saved = JSON.parse(localStorage.getItem(SELLER_KEY) || 'null');
  $('#sellerName').value = saved ? saved.sellerName : t('sample').seller;
  $('#vatNumber').value = saved ? saved.vatNumber : '310122393500003';
  $('#crNumber').value = saved ? saved.crNumber : '';
  $('#address').value = saved ? saved.address : '';
  $('#invoiceNo').value = 'INV-' + new Date().getFullYear() + '-0001';
  $('#issued').value = localDateTime(new Date());
  addLine({ name: t('sample').item1, quantity: 1, unitPrice: 2500, discount: '' });
  addLine({ name: t('sample').item2, quantity: 1, unitPrice: 600, discount: 100 });

  document.querySelectorAll('.tab').forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));
  $('#panel-create').addEventListener('input', e => { if (e.target.closest('input')) render(); });
  $('#addLine').addEventListener('click', () => { addLine(); render(); $('#itemRows tr:last-child .f-name').focus(); });
  $('#itemRows').addEventListener('click', e => { if (e.target.closest('.del')) { e.target.closest('tr').remove(); render(); } });
  $('#printBtn').addEventListener('click', () => window.print());
  $('#pngBtn').addEventListener('click', downloadPng);
  $('#copyB64').addEventListener('click', () => { if (lastB64 && navigator.clipboard) navigator.clipboard.writeText(lastB64).then(() => toast(t('copied'))); });
  $('#readBtn').addEventListener('click', () => { const v = $('#b64In').value.trim(); if (v) showDecoded(v); });
  $('#qrImage').addEventListener('change', e => { if (e.target.files[0]) readImage(e.target.files[0]); });
  $('#uiLangBtn').addEventListener('click', () => { lang = lang === 'ar' ? 'en' : 'ar'; localStorage.setItem(UI_KEY, lang); applyLang(); });
  applyLang();
})();
