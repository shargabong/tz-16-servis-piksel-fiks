# События сайта

Все вызовы `gtag('event', …)` находятся в `js/analytics.js`. Кнопки размечены атрибутами `data-event`, `data-button-name`, `data-page-section`, `data-network`, `data-contact-type`, `data-messenger`, `data-device-model`, `data-repair-type`, `data-price`, `data-promo-code`.

Шесть событий собирает расширенная статистика Google без кода: `page_view`, `scroll`, `click`, `file_download`, `form_start`, `form_submit`.

| № | Событие | Тип | Где отправляется | Параметры и примеры |
|---|---|---|---|---|
| 1 | page_view | авто | встроенное измерение тега | page_location `https://…/prices.html`, page_title `Цены на ремонт` |
| 2 | scroll | авто | встроенное измерение тега | percent_scrolled `90` |
| 3 | click | авто | встроенное измерение тега | link_url `https://t.me/pixelfix_example`, outbound `true` |
| 4 | file_download | авто | встроенное измерение тега | file_name `battery-guide.pdf`, file_extension `pdf` |
| 5 | form_start | авто | встроенное измерение тега | form_id `lead-form` |
| 6 | form_submit | своё | `js/main.js`, вручную после ответа приёмника `ok: true`, потому что автоматическое измерение не видит отправку через fetch | form_id `lead-form` |

Остальные пять автоматических событий (`page_view`, `scroll`, `click`, `file_download`, `form_start`) приходят от расширенной статистики Google без кода. Единственное исключение — `form_submit`: форма отправляется запросом `fetch` без перезагрузки страницы, поэтому событие отправляется из кода сразу после успешного ответа приёмника и перед `generate_lead`.
| 7 | generate_lead | своё | `js/main.js`, обработчик отправки формы, после ответа приёмника `{"ok": true}` | lead_issue `battery`, lead_brand `Xiaomi`, lead_source `instagram` |
| 8 | cta_click | своё | `js/analytics.js`, делегированный клик по `[data-event="cta_click"]` | button_name `hero_price`, page_section `hero` |
| 9 | brand_filter | своё | `js/analytics.js`, обработчик `#brand-filter` и ссылки брендов на главной | brand `Apple` |
| 10 | model_search | своё | `js/analytics.js`, ввод в `#model-search`, задержка 1 секунда | search_term `redmi`, results_count `3` |
| 11 | repair_select | своё | `js/analytics.js`, кнопка «Оформить» в прайсе | device_model `Redmi Note 12`, repair_type `battery`, price `2600` |
| 12 | status_check | своё | `js/analytics.js`, отправка `#status-form` | status_found `yes` |
| 13 | courier_calc | своё | `js/analytics.js`, смена района или суммы | zone `center`, courier_price `300` |
| 14 | tip_open | своё | `js/analytics.js`, раскрытие совета на battery-tips | tip_id `3` |
| 15 | contact_click | своё | `js/analytics.js`, ссылки `tel:` и `mailto:` в шапке, подвале и на контактах | contact_type `phone` |
| 16 | messenger_click | своё | `js/analytics.js`, кнопки Telegram и WhatsApp в контактах | messenger `telegram` |
| 17 | social_click | своё | `js/analytics.js`, иконки соцсетей в подвале и на thanks | network `vk`, page_section `footer` |
| 18 | form_error | своё | `js/main.js`, ошибка проверки полей или ответ приёмника | field_name `form`, error_type `server` и `validation` |
| 19 | promo_copy | по выбору | `js/analytics.js`, кнопка копирования промокода | promo_code `BATTERY30` |
| 20 | faq_open | по выбору | `js/analytics.js`, раскрытие вопроса в блоке «Частые вопросы» | question_id `q2` |

## Правила

- Имена событий и параметров в нижнем регистре, латиница и подчёркивание, не длиннее 40 символов.
- Значения параметров обрезаются до 100 символов в `toParams`.
- Имя, телефон и e-mail посетителя в GA4 не передаются.
- `generate_lead` уходит только после ответа приёмника `ok: true`. Если приёмник вернул ошибку или не ответил, отправляется `form_error` с `error_type = server`.
- Отладочный режим включается параметром `debug_mode: true` в `gtag('config', …)` на время проверки и выключается перед сдачей.
