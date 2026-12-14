# Stage 2 — Header, Hero & Dawn of Titans

**Статус:** готово к визуальной приёмке в ветке `stage-2-dawn-of-titans`; изменения Stage 2 оставлены без финального коммита. Нет push и деплоя. Основа ветки — принятый Stage 1, `b357bb3`.

**Локальный просмотр:** [http://127.0.0.1:4173/](http://127.0.0.1:4173/) (Vite должен быть запущен через `npm run dev -- --port 4173`).

## Реализация

- Прозрачный адаптивный Header: PRIMAL / Before Humanity, Expedition, Archive, About, настройки, состояния hover/focus, активный маршрут и мобильное меню.
- Hero на высоту viewport: требуемый текст, Begin expedition, видимый зауропод с первого кадра, 01 / 08, юрский период, навигация по главам и общий прогресс.
- Scene 01 из 17 независимых графических планов. Камера проходит через ближнюю растительность к долине и гиганту, затем возвращает лес перед освобождением закреплённого viewport. Перекрытия, локальная текстовая тень, контактная тень, туман и маска берега связывают планы.
- Field Note с изображением, данными группы Sauropoda и ссылкой на [Britannica](https://www.britannica.com/animal/sauropod). Диалог закрывается кнопкой, Escape и кликом по фону; фокус и прокрутка восстанавливаются.
- Режимы Motion off, `prefers-reduced-motion` и Light показывают целую статичную композицию. При отключении движения посреди Scene 01 просмотр возвращается к её статичному первому экрану.
- В `scene-manifest.json` записаны семь будущих точек синхронизации ветра, капель, листвы, воды, далёких животных, музыкальной темы и кульминации. Аудиофайлов и автовоспроизведения нет.

## Ресурсы

Девять новых оригинальных PNG: `s01-dawn-titans-base`, `mountain-waterfall-ridge`, `s01-midground-forest`, `s01-ground-riverbank`, `tree-massive`, `fern-bush`, `s01-foreground-right`, `s01-canopy-top`, `dew-leaf`. Их исходный [манифест](public/scene-01/manifest.json) содержит размеры и SHA-256. Из v4 задействованы `sauropod-hero`, `sauropod-upright`, `fog-ground`, `fog-mid`, `fog-deep`, `sunbeams-warm`, `pollen-gold`, `vignette`. Все 17 планов имеют отдельные WebP версии и [манифест производных](public/assets-optimized/scene-01/manifest.json). Исходные PNG не менялись; Scene 02–08 используют прежние пути v4.

## Графические планы и mouse parallax

`order` задаёт наложение, `cameraZ` — виртуальную глубину. В таблице X — максимальное смещение при курсоре у края для viewport от 1440px; по Y используется округлённое 65% X. На более узком экране амплитуда умножается на `min(1, width / 1440)`. Коэффициент сглаживания применяется каждый кадр, отдельно от GSAP scroll-трансформа.

| Order | Layer              | Роль                  | Pointer X, px | Smoothing | cameraZ |
| ----: | ------------------ | --------------------- | ------------: | --------: | ------: |
|     0 | `valley-base`      | панорама              |             4 |      .045 |       0 |
|    10 | `mountain-ridge`   | дальний рельеф        |             7 |      .050 |       4 |
|    12 | `deep-fog`         | дальняя дымка         |             6 |      .055 |       6 |
|    15 | `midground-forest` | лес                   |            10 |      .060 |      12 |
|    20 | `sauropod-upright` | дальний зауропод      |            10 |      .065 |      14 |
|    22 | `sunbeams`         | свет справа           |             5 |      .050 |       8 |
|    24 | `sauropod-hero`    | главный зауропод      |            18 |      .075 |      38 |
|    26 | `riverbank`        | берег с нижней маской |            13 |      .070 |      22 |
|    30 | `ground-fog`       | приземный туман       |            18 |      .080 |      28 |
|    33 | `mid-fog`          | туман среднего плана  |            15 |      .070 |      18 |
|    40 | `tree-massive`     | ближнее дерево        |            31 |      .105 |      75 |
|    48 | `canopy-top`       | верхние ветви         |            30 |      .095 |      80 |
|    50 | `fern-left`        | левый папоротник      |            41 |      .110 |      90 |
|    52 | `foreground-right` | правая растительность |            40 |      .110 |      90 |
|    55 | `dew-leaf`         | макролист             |            52 |      .120 |     110 |
|    60 | `pollen`           | частицы               |            23 |      .090 |      45 |
|    80 | `vignette`         | мягкая виньетка       |             0 |      .040 |       0 |

## Scroll choreography

GSAP ScrollTrigger закрепляет 100svh viewport в секции 260svh на desktop, 235svh на tablet, 215svh на mobile. Scrub равен 1.15; основные переходы обратимы.

1. **0–20%, Awakening:** макролист, ветви и туман обрамляют долину; уже различим гигант и работает курсор.
2. **20–45%, Through the Forest:** лист и папоротники уходят быстрее дальних планов, дерево раскрывает панораму, Hero уступает место названию главы.
3. **45–75%, Dawn of Titans:** зауроподы и долина становятся главными, камера приближается, берег и туман перекрывают нижнюю часть животного.
4. **75–90%, Meet the Giant:** небольшой дополнительный dolly-in, открыта кнопка Field Note.
5. **90–100%, Enter the Ancient Forest:** дерево, лес и ветви возвращаются на передний план, свет смягчается, закрепление освобождается в Chapter 02.

На coarse pointer применяется нативный scroll; Lenis используется для fine pointer. CSS движения тумана, пыльцы и света останавливаются вне viewport, при скрытой вкладке, отключении Motion и reduced motion. GSAP context и RAF обработчики очищаются.

## Адаптивность и качество

Проверены 320, 390, 768, 1024, 1440, 1920, 2560 и 3840px; горизонтального переполнения нет. На mobile отдельно изменены кадрирование панорамы, масштабы животных, близость растительности, типографика, дистанция scroll и интенсивность эффектов. Статичный mobile кадр доступен со всем содержимым и Field Note. На 3840px панорама заметно мягче: оригинал имеет лишь 1672×941px. WebP экономит размер, но не добавляет деталей.

Полноценные циклы ходьбы отсутствуют в библиотеке. Для анатомически правдоподобного шага понадобятся последовательность согласованных кадров одного животного с отдельными положениями ног и контактными тенями либо риг с исходными разделёнными частями тела и анимацией опоры. Сейчас животные не имитируют шаг горизонтальным скольжением. Движение воды остаётся статичным; для локальной ряби понадобится отдельная маска области воды или материал, согласованный с панорамой. Реальный Safari на устройстве не тестировался; WebKit Playwright тестировался.

## Проверки и замеры

- TypeScript typecheck, ESLint, Prettier и production build: пройдены.
- Vitest/component: 4 теста пройдены.
- Playwright: 6 тестов пройдены в Chromium и WebKit. Проверены маршруты, 17 загруженных изображений, прямой/обратный scroll, независимые pointer transform, Field Note и фокус, настройки и их сохранение, 8 ширин, отсутствие горизонтального переполнения и ошибок JS.
- [Данные производительности](docs/stage-2/performance.json): headless Chrome, 1440×900, локальный Vite, 3 секунды в каждом режиме. При неподвижной сцене: 180 интервалов `requestAnimationFrame`, медиана 16.7 мс, p95 16.8 мс, интервалов свыше 20 мс — 0. При прямой и обратной прокрутке: те же 180, 16.7 мс и 16.8 мс, свыше 20 мс — 0. Это частота JS callbacks в тестовой среде, не замер времени композитинга GPU и не подтверждение стабильных 60 FPS на реальном устройстве.

## Визуальная приёмка

Кадры локального прогресса: [0%](docs/stage-2/screenshots/progress-000.png), [20%](docs/stage-2/screenshots/progress-020.png), [45%](docs/stage-2/screenshots/progress-045.png), [75%](docs/stage-2/screenshots/progress-075.png), [90%](docs/stage-2/screenshots/progress-090.png), [100%](docs/stage-2/screenshots/progress-100.png).

Курсор: [верхний левый угол](docs/stage-2/screenshots/pointer-top-left.png), [нижний правый угол](docs/stage-2/screenshots/pointer-bottom-right.png).

Размеры: [1440](docs/stage-2/screenshots/progress-000.png), [1920](docs/stage-2/screenshots/desktop-1920.png), [2560](docs/stage-2/screenshots/desktop-2560.png), [3840](docs/stage-2/screenshots/desktop-3840.png), [1024](docs/stage-2/screenshots/tablet-1024.png), [tablet 768](docs/stage-2/screenshots/tablet-768.png), [mobile 390](docs/stage-2/screenshots/mobile-390.png), [mobile 320](docs/stage-2/screenshots/mobile-320.png), [mobile Motion off](docs/stage-2/screenshots/mobile-motion-off.png). Дополнительно: [tablet 75%](docs/stage-2/screenshots/tablet-768-progress-075.png), [mobile 75%](docs/stage-2/screenshots/mobile-390-progress-075.png), [Field Note](docs/stage-2/screenshots/field-note.png), [настройки](docs/stage-2/screenshots/settings.png).

Видео: [первое открытие](docs/stage-2/videos/01-first-opening.mp4), [полный проход](docs/stage-2/videos/02-full-passage.mp4), [реакция курсора](docs/stage-2/videos/03-pointer-parallax.mp4), [обратная прокрутка](docs/stage-2/videos/04-reverse-scroll.mp4), [мобильный проход](docs/stage-2/videos/05-mobile-passage.mp4). Все пять записаны из браузера и содержат различающиеся последовательные кадры.

## Изменённые файлы

`index.html`; `src/animations/ScrollRuntime.tsx`; `src/components/Primitives.tsx` и `.module.scss`; `src/config/scene-manifest.json`, `scenes.ts`; `src/layouts/SiteLayout.tsx` и `.module.scss`; `src/scenes/Scene01DawnOfTitans.tsx`; новые `src/scenes/dawn/*`; `src/types/scene.ts`; `playwright.config.ts`; `tests/app.test.tsx`, `scenes.test.ts`, `e2e/smoke.spec.ts`, новый `e2e/dawn.spec.ts`; `public/scene-01/*`; `public/assets-optimized/scene-01/*`; `docs/stage-2/*`; `ASSET-AUDIT.md`, `ARCHITECTURE.md`, `ANIMATION-ARCHITECTURE.md`, `PROGRESS.md` и этот отчёт. Остальные семь композиций не редактировались.

## Stage 2.1 — исправление контакта с землёй

После прерванной сессии сохранены все существовавшие изменения. Опорные точки обоих животных опущены до поверхности берега; для mobile положение главного зауропода дополнительно согласовано с более низкой линией земли. Под тремя опорными лапами главного и двумя лапами дальнего животного добавлены локальные контактные тени и общая мягкая тень. Тени находятся в том же элементе, что и животные, поэтому меняют масштаб и положение вместе с ними. Зауроподы, берег и панорама продолжают использовать общие группы камеры и pointer parallax. Отдельного горизонтального движения животных нет; при прокрутке камера плавно приближается к главному зауроподу и земле.

В Chrome проверены кадры начала, 75% и конца сцены на 1440×900 и 390×844. [Измерения опор и масштаба](docs/stage-2.1/ground-anchors-after.json): на desktop нижняя точка главного животного остаётся на 768–769px, а масштаб ближней группы растёт с 1 до 1.49; на mobile нижняя точка остаётся на 652–657px, масштаб растёт с 1 до 1.4. Дальний зауропод сохраняет опору на правом берегу. Новые кадры: [desktop начало](docs/stage-2.1/screenshots/grounded-desktop-000.png), [desktop 75%](docs/stage-2.1/screenshots/grounded-desktop-075.png), [mobile начало](docs/stage-2.1/screenshots/grounded-mobile-000.png), [mobile 75%](docs/stage-2.1/screenshots/grounded-mobile-075.png). Ранние материалы выше оставлены как история Stage 2.

Новые видеозаписи прохождения первой сцены: [desktop](docs/stage-2.1/videos/grounded-full-passage-desktop.mp4) и [mobile](docs/stage-2.1/videos/grounded-full-passage-mobile.mp4). Обе записи сделаны из локального Chrome; длительность 15.64 и 15.12 с соответственно, выборочные кадры проверены. Сборка, ESLint, Vitest и E2E первой сцены в Chromium и WebKit проходят. Git commit, push, deployment и Stage 3 не выполнялись.
