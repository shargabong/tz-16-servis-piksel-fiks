// Приёмник заявок сайта «Пиксель Фикс» (ТЗ-16/2026, раздел 6.2).
// Идентификатор таблицы замените на свой: он берётся из адреса таблицы между /d/ и /edit.
const SPREADSHEET_ID = 'PASTE_SPREADSHEET_ID';
const SHEET_NAME = 'leads';
const HEADERS = ['request_id', 'created_at', 'name', 'phone', 'email', 'device_model',
  'issue', 'delivery', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'status'];
const ISSUES = ['screen', 'battery', 'charging', 'water', 'other'];
const DELIVERIES = ['dropoff', 'courier'];

function doPost(e) {
  const p = (e && e.parameter) || {};
  const clean = key => String(p[key] || '').trim();
  const fail = (error, field) => json({ ok: false, error: error, field: field || '' });

  const requestId = clean('request_id');
  const name = clean('name');
  const phone = clean('phone');
  const email = clean('email');
  const model = clean('device_model');
  const issue = clean('issue');
  const delivery = clean('delivery');

  if (!requestId || !/^REQ-[A-Z0-9-]{8,}$/i.test(requestId)) return fail('invalid_request_id', 'request_id');
  if (name.length < 2 || name.length > 60) return fail('invalid_name', 'name');
  if (!/^\+7[0-9]{10}$/.test(phone)) return fail('invalid_phone', 'phone');
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('invalid_email', 'email');
  if (model.length < 2 || model.length > 200) return fail('invalid_device_model', 'device_model');
  if (ISSUES.indexOf(issue) === -1) return fail('invalid_issue', 'issue');
  if (DELIVERIES.indexOf(delivery) === -1) return fail('invalid_delivery', 'delivery');
  if ([name, email, model, clean('utm_source'), clean('utm_medium'), clean('utm_campaign'), clean('utm_content')]
    .some(value => value.length > 200)) return fail('value_too_long', 'field');

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return fail('busy_retry', '');
  try {
    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
    if (!sheet || sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0].join('|') !== HEADERS.join('|')) {
      return fail('invalid_sheet_schema', '');
    }

    const duplicate = sheet.getRange('A:A').createTextFinder(requestId)
      .matchEntireCell(true).matchCase(false).useRegularExpression(false).findNext();
    if (duplicate) return fail('duplicate_request_id', 'request_id');

    sheet.appendRow([
      requestId,
      new Date(),
      textCell(name),
      textCell(phone),
      textCell(email),
      textCell(model),
      issue,
      delivery,
      textCell(clean('utm_source') || 'direct'),
      textCell(clean('utm_medium') || 'none'),
      textCell(clean('utm_campaign') || 'not_set'),
      textCell(clean('utm_content') || 'not_set'),
      'new'
    ]);
    SpreadsheetApp.flush();
    return json({ ok: true, request_id: requestId });
  } catch (error) {
    return fail('storage_error', '');
  } finally {
    lock.releaseLock();
  }
}

function textCell(value) {
  // Не даём введённому тексту превратиться в формулу Google Sheets.
  return /^[=+@-]/.test(value) ? "'" + value : value;
}

function json(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}