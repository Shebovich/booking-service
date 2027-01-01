# Прогресс и как продолжить

Обновлено: 2026-12-10. Полный план по дням — в [learning-plan.md](learning-plan.md).
Доска с живым прогрессом: https://claude.ai/artifact/AdexrCZWNdHTP4vjjRhS3D (открывается с любого устройства под тем же аккаунтом claude.ai).

## Текущий план: перезапуск с 4 января 2027

Подробно: [plan-restart.md](plan-restart.md). Коротко: 25 минут в день, 5 дней в неделю; старт 1 января 2027 (глава 2),
4 января — глава 3, 5 января — глава 4, 6 января — глава 5, 7 января — глава 6 и закрытие дня 5, 8 января — мини-тест;
15 января мини-собес, 31 января чекпоинт (60 минут вопросов + проектирование).
Минимальный день — 5 минут (серия не рвётся). В трекере вкладка «Сегодня»: занятие дня по календарю, долги,
серия, очередь повторения (1 → 3 → 7 → 14 → 30 дней) и итог недели.

## Трекер и заметки

Сайт (GitHub Pages): **https://shebovich.github.io/booking-service/** — открывается с телефона и с любой машины;
трекер — `/tracker/`, книга — `/theory/book.html`. Данные всё равно в браузере устройства: между телефоном и ПК
переносится через «Настройки → Экспортировать всё» / «Импортировать файл».

[tracker/index.html](tracker/index.html) — сайт-трекер: 30 дней, 4 спринта, 130 задач из `learning-plan.md`.
Отметки задач, оценки мини-собесов, свои задачи и заметки по дням; прогресс хранится в localStorage браузера,
экспорт/импорт — в «Настройках». Если правка плана в `learning-plan.md` — пересобрать данные:
`python docs/tracker/build-tasks.py`.

Заметки к тексту — в книге: выдели фразу → кнопка «Заметка» → вопрос. Место подсвечивается, вопросы видны
в панели книги и в разделе «Заметки» трекера (общий ключ `bs.notes` в localStorage). «Скопировать вопросы»
даёт markdown, который можно отправить на разбор.

## Теория для повторения

Вся теория дней 1–5 собрана в одну страницу: [theory/book.html](theory/book.html) — открыть в браузере,
и [theory/book.pdf](theory/book.pdf) — та же книга для телефона/читалки (50 страниц, ответы на карточки раскрыты).
Главы: общая картина → Spring Boot → контейнер бинов → HTTP и MVC → PostgreSQL → JPA → сквозной путь запроса →
карточки для повторения → команды и глоссарий. Страница помнит, где остановился, есть тёмная/светлая тема и размер шрифта.

## Где остановились

**День 5 «Spring Data JPA, Hibernate, миграции» — в процессе.** Конспект: [theory/day-05-jpa.md](theory/day-05-jpa.md).

Сделано в дне 5:
- шаг 1 — Postgres + Flyway: зависимости, `datasource`/`jpa` в `application.yml` (`open-in-view: false`, `ddl-auto: validate`),
  миграция `V1__create_bookings.sql` применена (лабораторные таблицы дня 4 из базы удалены; V1 больше не менять — checksum);
- шаг 2 — `Booking` стал `@Entity`, `plugin.jpa` + `allOpen`, лог SQL, `BookingRepository : JpaRepository<Booking, UUID>`,
  сервис с `@Transactional`, пагинация и сортировка в базе (`PageRequest` + `Sort` + `.and(Sort.by("id"))`). CRUD проверен (коммит `51cd268`).
- **на другой машине** в базе ещё лежат таблицы лабораторных дня 4 — Flyway упадёт с «Found non-empty schema(s)». Перед первым
  запуском: `docker exec booking-postgres psql -U booking -d booking -c "drop table if exists lab_bookings, accounts;"`.
  Файлы из `db/migration` руками не запускать — их выполняет только Flyway.

Дальше по дню 5 (сделано 2026-11-05, попало в git 2026-12-10):
- шаг 2.6 — SELECT перед INSERT починен: `@Version var version: Long? = null` + миграция `V2__add_booking_version.sql`.
  Теперь Spring Data видит `id` заполненным, но версию `null` → `persist` вместо `merge` → лишнего `select` нет.
  Второй способ (`Persistable`) не применяли.
- шаг 3 (частично) — `Room` + `V3__create_rooms.sql` (таблица `rooms`, FK `bookings.room_id → rooms.id`),
  `RoomRepository`, в `Booking` вместо `roomId: String` стало `@ManyToOne(fetch = LAZY) val room: Room`,
  в `BookingResponse` добавлен `roomName`. N+1 на списке закрыт `@EntityGraph(attributePaths = ["room"])`
  на переопределённом `findAll(pageable)`.
- шаг 4 (лаборатория готова, эксперимент НЕ сделан) — `audit/AuditLog.kt`, `audit/AuditService.kt` с
  `@Transactional(propagation = REQUIRED)` и TODO внутри, `V4__create_audit_log.sql` (применится при следующем старте),
  в `BookingService.create` временный `if (guestName == "fail") throw`.
- шаг 5 (частично) — `@Version` в сущности есть, сценарий двойной брони ещё не проверялся.
- сущность `User` не делали: авторизации и пользователей пока нет, отложено до дня про безопасность.

**Следующее (точка остановки 2026-11-05):**
1. Эксперимент propagation: POST с `guestName = "fail"` при `REQUIRED` → записи в `audit_log` нет (откат общий);
   поменять на `REQUIRES_NEW` → запись остаётся. В логе `JpaTransactionManager` сравнить
   «Participating in existing transaction» и «Suspending current transaction, creating new transaction».
2. Двойная бронь на один номер через `@Version` → 409 Conflict, а не 500 (`ObjectOptimisticLockingFailureException`).
3. Мини-собес по дню 5, потом README/доска/эта строка.

Итоги дня 4:
- Postgres 18 в Docker (`compose.yaml`). Если после сбоя Docker база не отвечает — `docker compose up -d`
  (можно добавить сервису `restart: unless-stopped`).
- `sql/explain-lab.sql` — индексы и EXPLAIN на 1 млн строк, `sql/transactions-lab.sql` — изоляция и lost update.
- Конспект для повторения: [theory/day-04-postgres.md](theory/day-04-postgres.md).

Хвосты дня 4:
- решения pgexercises Joins и Aggregates лежат на другой машине — закоммитить и запушить в `sql/pgexercises.sql`;
- Basic (из ревью): дописать `;` в задачах 7, 10, 11, 12; задача 6 — `in (1, 5)` вместо строк `('1', '5')`;
- LeetCode SQL 50 отложен под тренировку live coding (из curl отвечал 403 — в браузере не проверено).

## Итоги прошедших дней (кратко)

- День 1 — готово, мини-собес ~7.2/10.
- День 2 — готово, мини-собес ~7.3/10.
- День 3 — готово, мини-собес 5.6/10 (коммит `64e09fa`).
- День 4 — готово, мини-собес 5.4/10.
- Подробные оценки и что подтянуть к ревью на день 7 — в заметках дней в [learning-plan.md](learning-plan.md).

Общие слабые места: отвечать механизмом, а не выводом; отвечать на все подвопросы; 409 Conflict и состояние сервера; цепочка обработки запроса в Spring MVC;
составной индекс и `order by`; не путать `unique` (дубликаты) и защиту от lost update; частичный индекс; `create index concurrently`.

## Как продолжить на другой машине

1. Поставить:
   - JDK 21 (Temurin);
   - IntelliJ IDEA (бесплатная единая версия: HTTP Client и Database-клиент в ней есть, Ultimate не покупаем);
   - Docker Desktop (бесплатен для личного использования);
   - Git.
2. Клонировать проект: `git clone https://github.com/Shebovich/booking-service.git` и открыть папку в IntelliJ.
3. Поднять базу: `docker compose up -d`, дождаться `healthy` в `docker compose ps`.
4. Загрузить базу pgexercises — команды в шапке `sql/pgexercises.sql`. Добавить в IntelliJ два Data Source: базы `booking` и `exercises` (localhost:5432, booking/booking).
5. Запустить приложение: `./gradlew bootRun` (или зелёный треугольник у `main` в `BookingServiceApplication.kt`). Проверка — `http/bookings.http` и Swagger: http://localhost:8080/swagger-ui.html.
6. Для Claude Code: открыть сессию в папке проекта — правила работы подхватятся из `CLAUDE.md` в корне. Сказать: «продолжаем обучение, смотри docs/progress.md».

Что НЕ переедет через git (лежит только на старой машине, в `%USERPROFILE%\.claude\`):
- личный глобальный `CLAUDE.md` (правила про проверку фактов и траты) — скопировать вручную, если нужен;
- автопамять Claude Code. Всё нужное для обучения перенесено в этот файл и в `CLAUDE.md` проекта.
