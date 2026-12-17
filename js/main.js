'use strict';

/* Логика страниц: прайс, статус, курьер, форма заявки. */

var LEAD_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxIeur8_LsfnE7kJYXK5L0sIob7GUuqodgaZT3YqgEyCAYcQ0BzyqmDQNtpcqDwUeeMaw/exec';

function money(value) {
  return new Intl.NumberFormat('ru-RU').format(value) + ' ₽';
}

function initPrices() {
  var table = document.getElementById('price-rows');
  if (!table) return;
  var search = document.getElementById('model-search');
  var brand = document.getElementById('brand-filter');
  var counter = document.getElementById('result-count');

  fetch('data/prices.json')
    .then(function (response) { return response.json(); })
    .then(function (data) {
      window.PF_PRICES = data;
      render();
      brand.addEventListener('change', render);
      search.addEventListener('input', render);
    })
    .catch(function () {
      table.innerHTML = '<tr><td colspan="3">Не удалось загрузить прайс. Обновите страницу.</td></tr>';
    });

  function render() {
    var query = search.value.trim().toLowerCase();
    var selected = brand.value;
    var rows = window.PF_PRICES.models.filter(function (item) {
      var brandOk = selected === 'all' || item.brand === selected;
      var modelOk = !query || item.model.toLowerCase().indexOf(query) !== -1;
      return brandOk && modelOk;
    });

    table.innerHTML = rows.map(function (item) {
      var prices = window.PF_PRICES.repairs;
      var cells = Object.keys(prices).map(function (key) {
        var part = item.parts[key];
        return '<div class="price-actions">' +
          '<span>' + prices[key] + '<br><span class="note">' + part + '</span></span>' +
          '<span class="price">' + money(item.prices[key]) + '</span>' +
          '<a class="btn secondary" href="contacts.html?model=' + encodeURIComponent(item.model) +
          '&repair=' + encodeURIComponent(key) +
          '" data-event="repair_select" data-device-model="' + item.model +
          '" data-repair-type="' + key + '" data-price="' + item.prices[key] + '">Оформить</a>' +
          '</div>';
      }).join('');

      return '<tr><td><b>' + item.brand + '</b><br>' + item.model + '</td><td colspan="2">' +
        cells.replace(/<\/div><div class="price-actions">/g, '</div><hr><div class="price-actions">') +
        '</td></tr>';
    }).join('');

    search.dataset.results = rows.length;
    counter.textContent = rows.length
      ? 'Найдено моделей: ' + rows.length
      : 'Ничего не найдено. Проверьте название модели или позвоните нам.';

    if (!rows.length) {
      table.innerHTML = '<tr><td>По запросу ничего нет. Позвоните по телефону +7 (900) 616-16-16, подскажем по вашей модели.</td></tr>';
    }
  }
}

var ORDERS = [
  { id: 'PF-1001', stage: 'принят', note: 'Устройство принято в пункте на пр. Связистов, 16.' },
  { id: 'PF-1002', stage: 'диагностика', note: 'Инженер проверяет плату и разъём питания.' },
  { id: 'PF-1003', stage: 'ждёт детали', note: 'Заказан модуль экрана, срок поставки 2 дня.' },
  { id: 'PF-1004', stage: 'в ремонте', note: 'Идёт замена батареи, срок от 40 минут.' },
  { id: 'PF-1005', stage: 'готов', note: 'Можно забирать с 10:00 до 20:00.' },
  { id: 'PF-1006', stage: 'принят', note: 'Устройство принято, диагностика в течение часа.' },
  { id: 'PF-1007', stage: 'диагностика', note: 'Проверяем герметичность после воды.' },
  { id: 'PF-1008', stage: 'ждёт детали', note: 'Ожидается разъём зарядки, срок 1 день.' },
  { id: 'PF-1009', stage: 'в ремонте', note: 'Замена экрана, срок от 40 минут.' },
  { id: 'PF-1010', stage: 'готов', note: 'Устройство готово, гарантийный талон в комплекте.' }
];

function initStatus() {
  var form = document.getElementById('status-form');
  if (!form) return;
  var input = document.getElementById('order-number');
  var box = document.getElementById('status-result');

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var value = input.value.trim().toUpperCase();
    var order = ORDERS.find(function (item) { return item.id === value; });

    form.dataset.found = order ? 'yes' : 'no';
    box.className = 'status-box ' + (order ? 'ok' : 'bad');
    box.textContent = order
      ? 'Заказ ' + order.id + ': этап «' + order.stage + '». ' + order.note
      : 'Заказ не найден. Проверьте номер на чеке.';
  });
}

function initCourier() {
  var form = document.getElementById('courier-form');
  if (!form) return;
  var zone = document.getElementById('courier-zone');
  var sum = document.getElementById('courier-sum');
  var output = document.getElementById('courier-result');

  function calc() {
    var repair = Number(sum.value) || 0;
    var price = repair > 7000 ? 0 : (zone.value === 'center' ? 300 : 500);
    form.dataset.price = price;
    output.textContent = price === 0
      ? 'Курьер бесплатный: сумма ремонта больше 7 000 ₽.'
      : 'Курьер: ' + money(price) + '. Бесплатно при ремонте дороже 7 000 ₽.';
  }

  zone.addEventListener('change', calc);
  sum.addEventListener('input', calc);
  calc();
}

function initLeadForm() {
  var form = document.getElementById('lead-form');
  if (!form) return;
  var message = document.getElementById('form-status');
  var button = document.getElementById('lead-submit');
  var params = new URLSearchParams(window.location.search);
  var KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];

  // Метки сохраняем в sessionStorage, чтобы они не потерялись при переходах по сайту.
  var saved = {};
  try { saved = JSON.parse(window.sessionStorage.getItem('pf_utm') || '{}'); } catch (e) { saved = {}; }
  KEYS.forEach(function (key) {
    var fromUrl = (params.get(key) || '').trim();
    if (fromUrl) saved[key] = fromUrl;
  });
  try { window.sessionStorage.setItem('pf_utm', JSON.stringify(saved)); } catch (e) {}
  document.getElementById('utm_source').value = saved.utm_source || 'direct';
  document.getElementById('utm_medium').value = saved.utm_medium || 'none';
  document.getElementById('utm_campaign').value = saved.utm_campaign || 'not_set';
  document.getElementById('utm_content').value = saved.utm_content || 'not_set';

  var modelField = document.getElementById('lead-model');
  var issueField = document.getElementById('lead-issue');
  if (params.get('model')) modelField.value = params.get('model');
  if (params.get('repair')) {
    var map = { screen: 'screen', battery: 'battery', charging: 'charging', water: 'water' };
    issueField.value = map[params.get('repair')] || 'other';
  }

  var list = document.getElementById('model-list');
  if (list) {
    fetch('data/prices.json').then(function (r) { return r.json(); }).then(function (data) {
      list.innerHTML = data.models.map(function (item) {
        return '<option value="' + item.brand + ' ' + item.model + '"></option>';
      }).join('');
    }).catch(function () {});
  }

  function showError(text) {
    message.className = 'error';
    message.textContent = text;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!form.reportValidity()) {
      window.pfTrack('form_error', { field_name: 'form', error_type: 'validation' });
      return;
    }

    var data = new FormData(form);
    var payload = new URLSearchParams();
    data.forEach(function (value, key) { payload.append(key, value); });
    payload.set('request_id', 'REQ-' + (window.crypto && crypto.randomUUID ? crypto.randomUUID().toUpperCase() : Date.now()));
    payload.set('utm_source', saved.utm_source || 'direct');
    payload.set('utm_medium', saved.utm_medium || 'none');
    payload.set('utm_campaign', saved.utm_campaign || 'not_set');
    payload.set('utm_content', saved.utm_content || 'not_set');

    if (!LEAD_ENDPOINT) {
      showError('Приёмник заявок ещё не подключён. Позвоните по телефону +7 (900) 616-16-16.');
      return;
    }

    message.className = 'note';
    message.textContent = 'Отправляем заявку…';
    button.disabled = true;

    fetch(LEAD_ENDPOINT, { method: 'POST', body: payload })
      .then(function (response) { return response.json(); })
      .then(function (result) {
        button.disabled = false;
        if (result && result.ok) {
          // Автоматическое измерение не видит отправку через fetch, поэтому
          // событие form_submit отправляем вручную перед generate_lead.
          window.pfTrack('form_submit', { form_id: 'lead-form' });
          window.pfTrack('generate_lead', {
            lead_issue: payload.get('issue') || 'other',
            lead_brand: (payload.get('device_model') || '').split(' ')[0],
            lead_source: payload.get('utm_source')
          });
          window.location.href = 'thanks.html?order=' + encodeURIComponent(payload.get('request_id'));
          return;
        }
        window.pfTrack('form_error', { field_name: 'form', error_type: 'server' });
        showError('Заявка не сохранилась. Проверьте поля и попробуйте ещё раз.');
      })
      .catch(function () {
        button.disabled = false;
        window.pfTrack('form_error', { field_name: 'form', error_type: 'server' });
        showError('Сервер не ответил. Попробуйте ещё раз или позвоните нам.');
      });
  });
}

function initThanks() {
  var box = document.getElementById('order-id');
  if (!box) return;
  var order = new URLSearchParams(window.location.search).get('order');
  box.textContent = order || 'номер придёт в сообщении';
}

function initPromo() {
  var button = document.getElementById('promo-copy');
  if (!button) return;
  button.addEventListener('click', function () {
    var code = button.dataset.promoCode || 'BATTERY30';
    if (navigator.clipboard) navigator.clipboard.writeText(code);
    button.textContent = 'Промокод ' + code + ' скопирован';
  });
}

document.addEventListener('DOMContentLoaded', function () {
  initPrices();
  initStatus();
  initCourier();
  initLeadForm();
  initThanks();
  initPromo();
});
