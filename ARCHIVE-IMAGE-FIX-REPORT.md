# PRIMAL — окончательная посадка изображений Архива

13 декабря 2026. База: `412baa9`, ветка `stage-11-responsive-performance`.

[Открыть Архив](http://localhost:4180/archive#collection)

## Изменения

- Новые PNG из `PRIMAL-IMAGE-FIX-PACK.zip` подключены только к карточкам Triceratops и древнего крокодила через `archiveImage`.
- Исходники 1672×941 сохранены без изменений. Подготовлены WebP в том же разрешении: Triceratops — 186 852 байт, крокодил — 178 218 байт.
- Вся коллекция использует единую рамку 1672:941. Для двух новых картинок `contain` заполняет её полностью: пропорции исходника и рамки совпадают, дополнительных полей нет. Маска по краям удалена; головы, рога, лапы и хвосты видны целиком.
- Номер и период вынесены в компактную строку под изображением. На первом просмотре подпись перекрывала лапы на 320 px; после исправления выполнен повторный просмотр и браузерный прогон.
- Сохранены выравнивание карточек внутри каждого ряда, полные тексты и адаптивная сетка. Графика интерактивных глав, музейных деталей и остальные файлы изображений Архива не изменены. Предыдущие ассеты сохранены.

## Скриншоты после исправления

| Карточка    | Desktop 1440 px                                                                                                                                          | Mobile 390 px                                                                                                                                           | Узкий экран 320 px                                                                                                                                      |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Triceratops | [Открыть](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/image-fix-review/after/desktop-triceratops-card.png)         | [Открыть](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/image-fix-review/after/mobile-triceratops-card.png)         | [Открыть](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/image-fix-review/after/narrow-triceratops-card.png)         |
| Крокодил    | [Открыть](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/image-fix-review/after/desktop-ancient-crocodilian-card.png) | [Открыть](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/image-fix-review/after/mobile-ancient-crocodilian-card.png) | [Открыть](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/image-fix-review/after/narrow-ancient-crocodilian-card.png) |

Сравнение с соседними карточками: [Triceratops и птерозавр](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/image-fix-review/after/triceratops-neighbours.png), [крокодил и мозазавр](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/image-fix-review/after/crocodilian-neighbours.png). На mobile также просмотрены [птерозавр](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/image-fix-review/after/mobile-pterosaur-card.png) и [мозазавр](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/image-fix-review/after/mobile-mosasaur-card.png).

Исходное состояние: [Triceratops](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/image-fix-review/before/desktop-triceratops-card.png), [крокодил](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/image-fix-review/before/desktop-ancient-crocodilian-card.png).

![Две новые иллюстрации в общей музейной рамке](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/image-fix-review/after/updated-animal-images.png)

## Проверки

- Визуально: 320×568, 390×844, 768×1024, 1440×1000, включая сравнение с соседями и повтор после исправления подписи.
- Playwright: 18/18 в Chromium и WebKit. Проверены рамки без полей и масок, отсутствие наложения подписей, выравнивание, фильтры, прогресс и история. Матрица: пять размеров до 1920×1080, EN/RU/zh-Hans.
- TypeScript, ESLint, Prettier, полнота трёх языков, 4/4 адресных Vitest Архива, production build и `git diff --check` пройдены.
- В визуальном прогоне нет горизонтальной прокрутки или исключений браузера. [Измеренные размеры рамок](/Users/ruabaie/Documents/Codex/2026-12-03/new-chat/outputs/primal-before-humanity/image-fix-review/after/browser-checks.json).

## Изменённые файлы

`src/archive/Archive.tsx`, `Archive.module.scss`, `species.ts`, `tests/e2e/ui-polish.spec.ts`; два новых PNG в `public/archive/` и два WebP в `public/assets-optimized/archive/`; этот отчёт.

PNG совпадают с пакетом по SHA-256:

- Triceratops: `3d4b76e2e34fe0aa35dc24788e0975ecac90a3689b1de520f6612d982882e483`.
- Крокодил: `ee830e2393e049e321f27147723c4acc43130ea7f4f70f1899fc4641109d09cd`.

Сайт оставлен запущенным на порту 4180. Push, merge и deployment не выполнялись. Известных дефектов в выполненных проверках нет; визуальная приёмка пользователя ожидается.
