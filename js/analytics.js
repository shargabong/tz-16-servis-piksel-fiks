'use strict';

/*
  Все вызовы gtag() для событий сайта собраны в этом файле.
  Разметка кнопок описывает событие атрибутами: data-event, data-button-name,
  data-page-section, data-network, data-contact-type, data-messenger,
  data-device-model, data-repair-type, data-price, data-promo-code.
*/

(function () {
  function toParams(el) {
    var params = {};
    for (var i = 0; i < el.attributes.length; i++) {
      var attr = el.attributes[i];
      if (attr.name.indexOf('data-') !== 0 || attr.name === 'data-event') continue;
      var key = attr.name.slice(5).replace(/-/g, '_');
      if (key === 'price') {
        params[key] = Number(attr.value) || 0;
      } else {
        params[key] = attr.value.slice(0, 100);
      }
    }
    return params;
  }

  window.pfTrack = function (name, params) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, params || {});
    }
  };

  document.addEventListener('click', function (event) {
    var el = event.target.closest('[data-event]');
    if (!el) return;
    var name = el.getAttribute('data-event');
    if (!name) return;
    window.pfTrack(name, toParams(el));
  });

  document.addEventListener('DOMContentLoaded', function () {
    var search = document.getElementById('model-search');
    if (search) {
      var timer = null;
      search.addEventListener('input', function () {
        window.clearTimeout(timer);
        timer = window.setTimeout(function () {
          window.pfTrack('model_search', {
            search_term: search.value.trim().slice(0, 100),
            results_count: Number(search.dataset.results || 0)
          });
        }, 1000);
      });
    }

    var brand = document.getElementById('brand-filter');
    if (brand) {
      brand.addEventListener('change', function () {
        window.pfTrack('brand_filter', { brand: brand.value || 'all' });
      });
    }

    var statusForm = document.getElementById('status-form');
    if (statusForm) {
      statusForm.addEventListener('submit', function () {
        window.pfTrack('status_check', {
          status_found: statusForm.dataset.found === 'yes' ? 'yes' : 'no'
        });
      });
    }

    var courier = document.getElementById('courier-form');
    if (courier) {
      courier.addEventListener('change', function () {
        window.pfTrack('courier_calc', {
          zone: document.getElementById('courier-zone').value,
          courier_price: Number(courier.dataset.price || 0)
        });
      });
    }

    document.querySelectorAll('.tip summary').forEach(function (item) {
      item.addEventListener('click', function () {
        var parent = item.parentElement;
        if (!parent.open) {
          window.pfTrack('tip_open', { tip_id: parent.getAttribute('data-tip') });
        }
      });
    });

    document.querySelectorAll('.faq details').forEach(function (item) {
      item.addEventListener('toggle', function () {
        if (item.open) {
          window.pfTrack('faq_open', { question_id: item.getAttribute('data-question') });
        }
      });
    });
  });
})();