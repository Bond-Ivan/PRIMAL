# PRIMAL — UI Polish, Archive Improvements & Chapter 05 Water Animation

Дата: 13 декабря 2026. Ветка: `stage-11-responsive-performance`. База: `806d4cb`.

Все пять исправлений реализованы и проверены локально. Визуальная приёмка пользователя ожидается. Другие этапы не начаты.

## Локальный сайт

- [PRIMAL](http://localhost:4180/)
- [Архив и фильтры](http://localhost:4180/archive#collection)
- [Глава 05](http://localhost:4180/#into-the-depths) — прокрутить к «Левиафану».

Vite оставлен работающим на порту 4180. Проверки выполнялись через второй локальный Vite на 4181 в том же checkout; после проверки дополнительный сервер остановлен.

## 1. Боковое меню

Декоративная рамка привязана к полному содержимому панели. Папоротник расположен в отдельной области после списка глав, без отрицательного нижнего отступа. Область ограничена и мягко затухает по вертикали; клики проходят к содержимому без перекрытий. Декор сохранён. Проверены открытие и закрытие, Escape, возврат фокуса, внутренняя прокрутка, scroll lock фона, короткий экран 320×568 и три языка.

[До](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/before/menu.png) · [После, 390×844 RU](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/after/ru-390-menu.png) · [После, 320×568 RU](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/after/ru-320-menu.png)

## 2. Премиальные dropdown Архива

Три native select заменены на единый select-only combobox с `listbox` и `option`. Значения фильтров, сочетания, URL-параметры, сброс и возврат из экспоната сохранены. Список вынесен в portal корня приложения, позиционируется относительно viewport, открывается вверх при нехватке места снизу и имеет собственную прокрутку.

Добавлены тёмно-зелёная поверхность, бронзовые границы, постоянная колонка для галочки, выбранное и активное состояния, focus/open/disabled, раскрытие 180 мс и reduced motion. Работают Tab/Shift+Tab, стрелки, Home/End, Enter/Space, Escape, поиск по начальным буквам, внешний клик и touch. Фокус остаётся на combobox; `aria-activedescendant` указывает на активную опцию. Имена и пункты локализуются через существующий i18n. В WebKit исправлен пропуск кнопок при Tab: добавлен явный `tabindex=0`.

[До](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/before/archive-filters.png) · [После, раскрытый список RU](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/after/ru-1440-filters.png) · [320×568 RU](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/after/ru-320-filters.png) · [768×1024 简体中文](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/after/zh-Hans-768-filters.png)

## 3. Ровные карточки

Убраны чередующиеся ширины и вертикальные сдвиги карточек. Сетка содержит две равные колонки на широком экране и одну на узком. Рамка изображения едина — 4:3. Общие строки CSS subgrid выравнивают категорию, название, научное имя, описание, факты, разделитель, прогресс и нижние действия в пределах каждого ряда. Длинный текст полностью переносится; содержание, научные данные и прогресс не изменены.

Отдельно устранён минимальный размер загруженного квадратного изображения в Grid: элемент изображения теперь ограничен своей рамкой. Проверка выполняется после загрузки всех картинок, включая их реальные размеры. Нижние ссылки имеют одинаковую область и допускают перенос длинного перевода.

[До, первый ряд](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/before/archive-row-1.png) · [После, полный первый ряд](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/after/row-1.png) · [После, полный второй ряд](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/after/row-2.png)

## 4. Два утверждённых изображения

PNG скопированы без изменения содержимого; SHA-256 совпадает с пакетом. WebP подготовлены `cwebp -q 88 -m 6` в исходном разрешении. Генерация новых изображений не выполнялась. На карточках используется `contain`: рога, голова, хвост и лапы полностью видны, пропорции сохранены.

В реестре добавлено независимое поле `archiveImage` только для двух карточек. Существующие `primaryImage`, интерактивные музейные иллюстрации и их анатомические метки сохранены; графика глав не заменялась. Исходные старые ассеты также сохранены для отката.

| Экспонат            | Оригинал      | WebP      | Размер WebP  |
| ------------------- | ------------- | --------- | ------------ |
| Triceratops         | 1254×1254 PNG | 1254×1254 | 143 610 байт |
| Ancient crocodilian | 1536×1024 PNG | 1536×1024 | 123 456 байт |

SHA-256 исходников:

- `archive-triceratops-new.png`: `ed3ce7b24a491f9ca03339b6a26ec3155819e476b78b6fb5ef082038d0004c72`
- `archive-crocodilian-new.png`: `e66017a79df551cc89d4e2075e6bf4c8a11265a6f3ee59c5c697333d89ebc9d7`

[Трицератопс: до](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/before/triceratops.png) · [После: карточка Triceratops](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/after/ru-triceratops-card.png)

[Крокодилиформ: до](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/before/crocodilian.png) · [После: карточка Crocodyliformes](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/after/ru-ancient-crocodilian-card.png)

![Обе новые карточки](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/after/new-archive-cards.png)

## 5. Верхняя поверхность воды главы 05

Существующая полоса сдвигаемых строк заменена локальной двумерной рефракцией исходной текстуры. Несколько медленных волн идут в разных направлениях; билинейная выборка и слабая модуляция отражённого света дают плавный рисунок без отдельных горизонтальных полос. Маска ограничивает эффект верхними 28% исходного слоя с мягким затуханием. Подводная панорама целиком не сдвигается ради эффекта.

Используется прежний canvas и общий цикл океана. Сохранены throttle 33/66 мс, Full/Light, паузы offscreen/hidden, Motion off, reduced motion и fallback. Кэш ограничен разрешением 836 или 512 пикселей по ширине; массивы переиспользуются и освобождаются при dispose. Новый WebGL-контекст и новый пакет не добавлены. Поза, геометрия, освещение животного, UI, проекции hotspot и существующие лучи не изменены.

Автоматизированная проверка подтверждает изменение пикселей поверхности при фиксированной камере, неизменное положение исходного изображения и нулевую альфу эффекта ниже маски. Дополнительно три адресных повтора WebKit прошли 3/3 после исправления ожидания готовности главы в тесте.

[До](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/before/chapter05.png) · [После](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/after/ru-1440-chapter05.png) · [Видео, 6 секунд MP4](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/chapter05-water.mp4) · [Исходная запись WebM](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/chapter05-water-source.webm)

Для записи камера, поза и свет животного зафиксированы существующими QA-атрибутами, чтобы движение поверхности было проще оценить. В обычном сайте сохранена анимация животного. В каталоге `water-frames` также сохранены 16 кадров и времена океанского эффекта от 4.99 до 12.16 с.

[Кадр 0](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/water-frames/frame-00.png) · [Кадр 8](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/water-frames/frame-08.png) · [Кадр 15](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/water-frames/frame-15.png) · [Точные времена кадров](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/water-frames/times.json)

![Превью верхней поверхности воды](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/water-surface-preview.gif)

## Браузерная матрица

Все перечисленные размеры проверены в EN, RU и zh-Hans. Сохранены снимки фильтров, карточек и главы 05 для каждой комбинации; для мобильного меню — верх и низ панели на 320, 390 и 768 px. Геометрия рядов дополнительно проверена в Chromium и WebKit. Во всех 15 комбинациях матрицы горизонтальный overflow равен 0 px, список помещается в viewport, исключений страницы нет.

| Viewport  | EN: фильтры                                                                                                                            | RU: фильтры                                                                                                                            | zh-Hans: фильтры                                                                                                                            |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 320×568   | [Снимок](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/after/en-320-filters.png)  | [Снимок](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/after/ru-320-filters.png)  | [Снимок](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/after/zh-Hans-320-filters.png)  |
| 390×844   | [Снимок](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/after/en-390-filters.png)  | [Снимок](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/after/ru-390-filters.png)  | [Снимок](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/after/zh-Hans-390-filters.png)  |
| 768×1024  | [Снимок](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/after/en-768-filters.png)  | [Снимок](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/after/ru-768-filters.png)  | [Снимок](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/after/zh-Hans-768-filters.png)  |
| 1440×900  | [Снимок](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/after/en-1440-filters.png) | [Снимок](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/after/ru-1440-filters.png) | [Снимок](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/after/zh-Hans-1440-filters.png) |
| 1920×1080 | [Снимок](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/after/en-1920-filters.png) | [Снимок](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/after/ru-1920-filters.png) | [Снимок](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/after/zh-Hans-1920-filters.png) |

[JSON результатов матрицы](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review/viewport-checks.json)

Проверены увеличенный системный шрифт 20 px, длинные переводы, touch-выбор и раскрытие вверх у нижнего края. В обычном Google Chrome вручную установлен и подтверждён интерфейсом браузера масштаб 125%; видимые фильтры и сетка сохраняют компоновку. После проверки масштаб возвращён к 100%.

## Автоматизированные проверки

| Проверка              | Результат                      |
| --------------------- | ------------------------------ |
| `npm run typecheck`   | Пройдено                       |
| `npm run lint`        | Пройдено                       |
| `npm run format`      | Пройдено                       |
| `npm run i18n:check`  | 835 строк, 3 языка, 7 разделов |
| `npm run test`        | 58/58 Vitest, 18 файлов        |
| `npm run build`       | Production build пройден       |
| `git diff --check`    | Пройдено                       |
| Применимые Playwright | 78/78, Chromium и WebKit       |

Команда финального браузерного прогона:

```sh
PRIMAL_E2E_BASE_URL=http://localhost:4181 npx playwright test \
  tests/e2e/ui-polish.spec.ts tests/e2e/archive.spec.ts \
  tests/e2e/mobile-navigation.spec.ts tests/e2e/ocean-living.spec.ts \
  tests/e2e/species-details.spec.ts tests/e2e/i18n.spec.ts \
  tests/e2e/smoke.spec.ts --workers=2
```

Проверены комбинации и сброс фильтров, URL/history, перевод и сохранение состояния, прогресс заметок, все девять страниц экспонатов, анатомические метки, навигация и scroll lock, работа океана Full/Light/Motion off/reduced motion/без WebGL, hidden/offscreen и возврат анимации. Тесты не отключались. В jsdom остаются сообщения об отсутствии реализации Canvas; реальные canvas проверены браузерными тестами.

## Изменённые файлы

- `src/archive/Archive.tsx` — dropdown, самостоятельный источник изображения карточки и структура footer.
- `src/archive/Archive.module.scss` — равные колонки, subgrid, общая рамка, contain и переносы.
- `src/archive/ArchiveDropdown.tsx`, `ArchiveDropdown.module.scss` — доступный компонент и оформление.
- `src/archive/species.ts` — два независимых `archiveImage`.
- `src/layouts/SiteLayout.tsx`, `MobileNavigation.module.scss` — рамка полного содержимого и декоративная область.
- `src/scenes/ocean/oceanSurface.ts` — ограниченная маской локальная рефракция.
- `src/scenes/ocean/oceanEnvironment.ts` — подключение в существующий цикл и dispose.
- `tests/e2e/archive.spec.ts` — работа с реальным новым UI.
- `tests/e2e/ui-polish.spec.ts` — семь новых сценариев, включая матрицы языков и размеров.
- `public/archive/archive-triceratops-new.png`, `archive-crocodilian-new.png` — неизменённые утверждённые оригиналы.
- `public/assets-optimized/archive/archive-triceratops-new.webp`, `archive-crocodilian-new.webp` — браузерные версии.
- `UI-POLISH-REPORT.md` — этот отчёт.

Пакет распакован в `/tmp/primal-ui-polish-pack` и не добавлен в Git. Скриншоты и видео хранятся вне Git в `/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/ui-polish-review`. Код главы 01 и её параллакс имеют пустой diff относительно `806d4cb`; остальные главы не изменялись. Существующие пользовательские изменения сохранены — исходное рабочее дерево было чистым.

## Ограничения и статус приёмки

Открытых функциональных дефектов в выполненных проверках не обнаружено. Визуальная приёмка пяти правок ожидается. Реальные FPS и GPU-память не измерялись. Проверены ARIA/AX-роли и имена; прослушивание через VoiceOver не выполнялось. Push, merge и deployment не выполнялись.
