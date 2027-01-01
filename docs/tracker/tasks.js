// Сгенерировано build-tasks.py из docs/learning-plan.md. Руками не править.
// Правки прогресса живут в localStorage браузера (трекер), план — в learning-plan.md.
window.TRACKER_PLAN = {
 "source": "docs/learning-plan.md",
 "generated": "build-tasks.py",
 "start": "2026-10-20",
 "sprintCount": 4,
 "dayCount": 30,
 "sprints": [
  {
   "id": 1,
   "title": "Спринт 1",
   "days": [
    1,
    2,
    3,
    4,
    5,
    6,
    7
   ]
  },
  {
   "id": 2,
   "title": "Спринт 2",
   "days": [
    8,
    9,
    10,
    11,
    12,
    13,
    14
   ]
  },
  {
   "id": 3,
   "title": "Спринт 3",
   "days": [
    15,
    16,
    17,
    18,
    19,
    20,
    21
   ]
  },
  {
   "id": 4,
   "title": "Спринт 4",
   "days": [
    22,
    23,
    24,
    25,
    26,
    27,
    28,
    29,
    30
   ]
  }
 ],
 "days": [
  {
   "n": 1,
   "title": "Окружение и первый сервис на Kotlin + Spring Boot",
   "status": "готово",
   "sprint": 1,
   "kind": "Теория, Практика",
   "summary": "Поднять рабочее окружение и понять, чем Spring Boot отличается от Android-приложения: жизненный цикл, сервер, конфиги.",
   "tasks": [
    {
     "text": "Поставить JDK 21 (LTS), IntelliJ IDEA, Docker Desktop",
     "done": true
    },
    {
     "text": "Сгенерировать проект booking-service: Kotlin, Gradle Kotlin DSL, Web, Actuator",
     "done": true
    },
    {
     "text": "Сделать GET /health и GET /api/hello с параметром",
     "done": true
    },
    {
     "text": "Завести GitHub-репозиторий, README с целью проекта",
     "done": true
    },
    {
     "text": "Разобрать application.yml и профили dev/test",
     "done": true
    }
   ],
   "questions": [
    "Что делает @SpringBootApplication?",
    "Как Spring Boot запускает встроенный Tomcat?",
    "Зачем плагин kotlin-spring (all-open)?"
   ],
   "theory": [
    {
     "title": "Spring Boot + Kotlin: официальный туториал",
     "url": "https://spring.io/guides/tutorials/spring-boot-kotlin"
    },
    {
     "title": "Kotlin docs: Spring Boot",
     "url": "https://kotlinlang.org/docs/jvm-get-started-spring-boot.html"
    },
    {
     "title": "Spring Initializr",
     "url": "https://start.spring.io/"
    }
   ],
   "notes": "Мини-собес 19.10, средняя ~7.2/10.\nОценки: прокси/kotlin-spring 7 · синглтоны и потоки 7 · component scan 8.5 · приоритет конфигов 8 · старт Tomcat 5 · @RequestParam 9 · встроенный сервер 6.\n\nПодтянуть к ревью (день 7):\n- Отвечать механизмом, а не только выводом: «почему» и «что будет иначе».\n- Автоконфигурация: AutoConfiguration.imports + @ConditionalOnClass / @ConditionalOnMissingBean → TomcatServletWebServerFactory → ServletWebServerApplicationContext.\n- Главный тезис: бины stateless; атомики/synchronized — запасной вариант (synchronized сериализует запросы).\n- application.yml — базовый конфиг, не «продовый»; prod = отдельный профиль.\n- Встроенный сервер: один артефакт, изоляция, Docker/K8s, масштабирование репликами.\n\nПрактика дня: гонка на счётчике — потеряно 54/11/10 из 10000; после AtomicLong — 0.",
   "score": 7.2
  },
  {
   "n": 2,
   "title": "Spring Core: IoC, DI, бины, прокси",
   "status": "готово",
   "sprint": 1,
   "kind": "Теория, Собес",
   "summary": "Разобраться в контейнере так, чтобы спокойно отвечать на «расскажите жизненный цикл бина». Это частый вопрос на собеседованиях.",
   "tasks": [
    {
     "text": "Сравнить DI в Spring и Dagger/Hilt: таблица в README",
     "done": true
    },
    {
     "text": "Написать BeanPostProcessor, который логирует время вызова методов",
     "done": true
    },
    {
     "text": "Проверить на практике singleton vs prototype scope",
     "done": true
    },
    {
     "text": "Воспроизвести проблему self-invocation с @Transactional/@Async",
     "done": true
    },
    {
     "text": "Сделать @ConfigurationProperties для настроек сервиса",
     "done": true
    }
   ],
   "questions": [
    "Жизненный цикл бина",
    "JDK dynamic proxy vs CGLIB",
    "Почему вызов this.method() не проходит через прокси?",
    "Как работает autoconfiguration и @Conditional?"
   ],
   "theory": [
    {
     "title": "Spring Framework Reference: IoC container",
     "url": "https://docs.spring.io/spring-framework/reference/core/beans.html"
    },
    {
     "title": "Spring AOP и прокси",
     "url": "https://docs.spring.io/spring-framework/reference/core/aop.html"
    },
    {
     "title": "Baeldung: Spring Bean Scopes",
     "url": "https://www.baeldung.com/spring-bean-scopes"
    }
   ],
   "notes": "Мини-собес 20.10, средняя ~7.3/10 (день 1 был 7.2).\nОценки: жизненный цикл 8 · JDK proxy vs CGLIB 7 · prototype в singleton 6.5 · BFPP vs BPP 8 · @ConfigurationProperties vs @Value 8 · автоконфигурация 6.5.\n\nПодтянуть к ревью (день 7):\n- Короткие ответы без механизма (Q3, Q6): сначала «что происходит внутри», потом «как чинить».\n- CGLIB: называть final (Kotlin + kotlin-spring); self-invocation — общая проблема прокси, не CGLIB.\n- Валидация конфига — при старте, не при компиляции; Duration, не DateTime; нужен @Validated.\n- Автоконфигурация: цепочка @EnableAutoConfiguration → AutoConfiguration.imports → @ConditionalOnClass (classpath) → @ConditionalOnMissingBean (бины) → фабрика; автоконфиги идут после пользовательских; отладка — --debug / /actuator/conditions.\n- Первый вызов медленный = прогрев JVM (загрузка классов, JIT), а не ленивый прокси.\n\nПрактика: lab/ (жц, scope, @Async self-invocation + фикс @Lazy self, прокси руками, @LogTime BPP), BookingProperties, таблица DI в README. Коммит eed8dc2.",
   "score": 7.3
  },
  {
   "n": 3,
   "title": "REST API на Spring MVC",
   "status": "готово",
   "sprint": 1,
   "kind": "Практика",
   "summary": "Собрать CRUD-эндпоинты бронирований с валидацией, обработкой ошибок и документацией.",
   "tasks": [
    {
     "text": "CRUD /api/bookings (пока in-memory)",
     "done": true
    },
    {
     "text": "DTO + Bean Validation (@Valid, @NotBlank, кастомный валидатор)",
     "done": true
    },
    {
     "text": "@RestControllerAdvice + ProblemDetail для ошибок",
     "done": true
    },
    {
     "text": "Пагинация и сортировка через query-параметры",
     "done": true
    },
    {
     "text": "Swagger UI через springdoc",
     "done": true
    }
   ],
   "questions": [
    "Идемпотентность HTTP-методов",
    "PUT vs PATCH",
    "Какие статусы вернуть при конфликте и при ошибке валидации?",
    "Как устроен DispatcherServlet?"
   ],
   "theory": [
    {
     "title": "Spring Web MVC Reference",
     "url": "https://docs.spring.io/spring-framework/reference/web/webmvc.html"
    },
    {
     "title": "Error Responses / ProblemDetail",
     "url": "https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html"
    },
    {
     "title": "springdoc-openapi",
     "url": "https://springdoc.org/"
    }
   ],
   "notes": "Коммит 64e09fa, запушен.\nШаг 4: page/size/sortBy(enum)/direction. Баг @Min(0) на size -> деление на 0 -> 500, исправлено на @Min(1). Бонус: handleHandlerMethodValidationException с errors по параметрам. Урок: формат timestamp/error/path = упал сам обработчик.\nШаг 5: springdoc 3.1.1 на Boot 4.1.1. @Tag/@Operation/@ApiResponse, paths-to-match, @OpenAPIDefinition. Урок: начал перечислять @ApiResponse — перечисли все. DELETE ≠ «отменить».\nМини-собес: идемпотентность 5.5, PUT/PATCH 7, статусы 5.5, DispatcherServlet 5.5, Filter/Interceptor/AOP 4.5; среднее 5.6.\nПовторить: определение идемпотентности (N запросов = 1, не «не меняет»), PATCH «не обязан» быть идемпотентным, Idempotency-Key, НЕ GET для изменений; 409 Conflict (тест: успех при другом состоянии сервера), 403 vs 404/IDOR, 422 vs 400; цепочка Filter -> HandlerMapping -> ArgumentResolver (+@Valid) -> метод -> MessageConverter -> HandlerExceptionResolver -> /error; отвечать на все подвопросы.",
   "score": 5.6
  },
  {
   "n": 4,
   "title": "PostgreSQL: SQL, индексы, транзакции",
   "status": "готово",
   "sprint": 1,
   "kind": "Теория, Практика",
   "summary": "SQL и Postgres проверяют на любом бэкенд-собеседовании. Цель: писать JOIN и GROUP BY без раздумий, читать EXPLAIN и знать уровни изоляции.",
   "tasks": [
    {
     "text": "Поднять Postgres в Docker, подключиться из IDE",
     "done": true
    },
    {
     "text": "pgexercises.com: разделы Basic, Joins, Aggregates",
     "done": true
    },
    {
     "text": "LeetCode SQL 50: первые 15 задач (отложено под live coding)",
     "done": false
    },
    {
     "text": "На таблице с 1 млн строк сравнить EXPLAIN ANALYZE до и после индекса",
     "done": true
    },
    {
     "text": "Воспроизвести non-repeatable read на Read Committed в двух сессиях",
     "done": true
    }
   ],
   "questions": [
    "Как устроен B-tree индекс и когда он не используется?",
    "Уровни изоляции и аномалии",
    "Что такое MVCC и VACUUM?",
    "Составной индекс: важен ли порядок колонок?"
   ],
   "theory": [
    {
     "title": "PostgreSQL Tutorial (официальный)",
     "url": "https://www.postgresql.org/docs/current/tutorial.html"
    },
    {
     "title": "Use The Index, Luke",
     "url": "https://use-the-index-luke.com/"
    },
    {
     "title": "Уровни изоляции транзакций",
     "url": "https://www.postgresql.org/docs/current/transaction-iso.html"
    },
    {
     "title": "MVCC",
     "url": "https://www.postgresql.org/docs/current/mvcc-intro.html"
    }
   ],
   "notes": "Postgres 18.6 в Docker (compose.yaml). Лабы: sql/explain-lab.sql (индексы, EXPLAIN, skip scan PG18, text_pattern_ops, Index Only Scan + VACUUM), sql/transactions-lab.sql (RC/RR, could not serialize, lost update). Конспект: docs/theory/day-04-postgres.md. Коммиты fee422a, 0e43cf6, 40297eb.\npgexercises Joins/Aggregates — решения на другой машине, не запушены.\n\nМини-собес 5.4/10: JOIN ON/WHERE+count 7; функция над колонкой 5; составной индекс 4; селективность/частичный индекс 4; MVCC/VACUUM 7; изоляция/аномалии 8; lost update 3; «запрос тормозит» 5.\nПодтянуть к дню 7: order by по 2-й колонке составного индекса (сортировки нет), порядок колонок (= потом диапазон); unique (дубликаты) vs атомарный UPDATE/for update/@Version (lost update); частичный индекс; pg_stat_statements = статистика запросов, размеры = pg_relation_size; create index concurrently; оптимистичная блокировка для долгих форм; отвечать механизмом и на все пункты.",
   "score": 5.4
  },
  {
   "n": 5,
   "title": "Spring Data JPA, Hibernate, миграции",
   "status": "в работе",
   "sprint": 1,
   "kind": "Теория, Практика, Собес",
   "summary": "Перевести сервис на Postgres через JPA и разобрать типичные ловушки: N+1, lazy loading, границы транзакций.",
   "tasks": [
    {
     "text": "Сущности Booking, Room, User со связями",
     "done": false
    },
    {
     "text": "Flyway-миграции вместо ddl-auto",
     "done": true
    },
    {
     "text": "Воспроизвести N+1 и починить через JOIN FETCH или @EntityGraph",
     "done": true
    },
    {
     "text": "Проверить propagation REQUIRED vs REQUIRES_NEW",
     "done": false
    },
    {
     "text": "Optimistic locking (@Version) от двойного бронирования",
     "done": false
    }
   ],
   "questions": [
    "Как решить N+1?",
    "Что такое persistence context и dirty checking?",
    "Почему LazyInitializationException?",
    "Propagation и isolation в @Transactional",
    "Optimistic vs pessimistic locking"
   ],
   "theory": [
    {
     "title": "Spring Data JPA Reference",
     "url": "https://docs.spring.io/spring-data/jpa/reference/"
    },
    {
     "title": "Vlad Mihalcea: Hibernate tutorials",
     "url": "https://vladmihalcea.com/tutorials/hibernate/"
    },
    {
     "title": "Spring Boot: миграции БД (Flyway/Liquibase)",
     "url": "https://docs.spring.io/spring-boot/how-to/data-initialization.html"
    },
    {
     "title": "Transaction management",
     "url": "https://docs.spring.io/spring-framework/reference/data-access/transaction.html"
    }
   ],
   "notes": "",
   "score": null
  },
  {
   "n": 6,
   "title": "Тесты: JUnit 5, MockK, Testcontainers",
   "status": "не начат",
   "sprint": 1,
   "kind": "Практика",
   "summary": "Покрыть сервис тестами так, как принято в бэкенде: интеграционные тесты на настоящей базе в контейнере.",
   "tasks": [
    {
     "text": "Unit-тесты сервисного слоя на MockK",
     "done": false
    },
    {
     "text": "@WebMvcTest для контроллера, включая ошибки валидации",
     "done": false
    },
    {
     "text": "@DataJpaTest и Testcontainers Postgres",
     "done": false
    },
    {
     "text": "Один сквозной @SpringBootTest сценарий бронирования",
     "done": false
    },
    {
     "text": "Подключить Jacoco и посмотреть покрытие",
     "done": false
    }
   ],
   "questions": [
    "Пирамида тестирования в бэкенде",
    "Чем @SpringBootTest отличается от тест-слайсов?",
    "Зачем Testcontainers, если есть H2?"
   ],
   "theory": [
    {
     "title": "Testcontainers Guides",
     "url": "https://testcontainers.com/guides/"
    },
    {
     "title": "Spring Boot Testing",
     "url": "https://docs.spring.io/spring-boot/reference/testing/index.html"
    },
    {
     "title": "MockK",
     "url": "https://mockk.io/"
    }
   ],
   "notes": "",
   "score": null
  },
  {
   "n": 7,
   "title": "Ревью спринта 1 и мини-собес",
   "status": "не начат",
   "sprint": 1,
   "kind": "Собес",
   "summary": "Закрепить пройденное и проверить себя вопросами по Spring, JPA и SQL.",
   "tasks": [
    {
     "text": "Ответить вслух на все вопросы карточек 1–6",
     "done": false
    },
    {
     "text": "Попросить Claude провести 30-минутное собеседование по Spring/JPA",
     "done": false
    },
    {
     "text": "Рефакторинг проекта, README с описанием API",
     "done": false
    },
    {
     "text": "Записать слабые места в заметки",
     "done": false
    }
   ],
   "questions": [
    "Расскажите, как обрабатывается HTTP-запрос от сокета до репозитория"
   ],
   "theory": [
    {
     "title": "Spring Boot Reference (оглавление для повторения)",
     "url": "https://docs.spring.io/spring-boot/reference/"
    }
   ],
   "notes": "",
   "score": null
  },
  {
   "n": 8,
   "title": "Docker и Docker Compose",
   "status": "не начат",
   "sprint": 2,
   "kind": "Теория, Практика",
   "summary": "Упаковать сервис в образ и поднимать всё окружение одной командой.",
   "tasks": [
    {
     "text": "Multi-stage Dockerfile для booking-service",
     "done": false
    },
    {
     "text": "Сравнить с bootBuildImage (Buildpacks): размер и слои",
     "done": false
    },
    {
     "text": "docker-compose.yml: сервис + Postgres + Adminer",
     "done": false
    },
    {
     "text": "Healthcheck и depends_on с условием",
     "done": false
    },
    {
     "text": "Передать конфиг через переменные окружения",
     "done": false
    }
   ],
   "questions": [
    "Образ vs контейнер, слои и кеширование",
    "Почему контейнер не должен хранить состояние?",
    "CMD vs ENTRYPOINT"
   ],
   "theory": [
    {
     "title": "Docker: Get started",
     "url": "https://docs.docker.com/get-started/"
    },
    {
     "title": "Docker Compose",
     "url": "https://docs.docker.com/compose/"
    },
    {
     "title": "Spring Boot: контейнерные образы",
     "url": "https://docs.spring.io/spring-boot/reference/packaging/container-images/index.html"
    }
   ],
   "notes": "",
   "score": null
  },
  {
   "n": 9,
   "title": "Kafka: теория",
   "status": "не начат",
   "sprint": 2,
   "kind": "Теория, Собес",
   "summary": "Kafka упоминается в большинстве Java/Kotlin-вакансий. Разобраться в устройстве на уровне, достаточном для собеседования.",
   "tasks": [
    {
     "text": "Пройти курс Kafka 101 на Confluent Developer",
     "done": false
    },
    {
     "text": "Поднять Kafka (KRaft) в Docker Compose",
     "done": false
    },
    {
     "text": "Через CLI создать топик с 3 партициями, писать и читать в двух consumer group",
     "done": false
    },
    {
     "text": "Нарисовать схему: брокер, топик, партиция, offset, consumer group",
     "done": false
    }
   ],
   "questions": [
    "Как гарантируется порядок сообщений?",
    "At-most / at-least / exactly-once",
    "Что такое rebalance и чем он плох?",
    "Идемпотентный продюсер, acks=all, min.insync.replicas",
    "Kafka vs RabbitMQ"
   ],
   "theory": [
    {
     "title": "Confluent Developer: курсы по Kafka",
     "url": "https://developer.confluent.io/courses/"
    },
    {
     "title": "Apache Kafka Documentation",
     "url": "https://kafka.apache.org/documentation/"
    },
    {
     "title": "Spring for Apache Kafka",
     "url": "https://docs.spring.io/spring-kafka/reference/"
    }
   ],
   "notes": "",
   "score": null
  },
  {
   "n": 10,
   "title": "Spring Kafka: второй сервис",
   "status": "не начат",
   "sprint": 2,
   "kind": "Практика",
   "summary": "Создать payment-service, который общается с booking-service через события.",
   "tasks": [
    {
     "text": "booking-service публикует BookingCreated",
     "done": false
    },
    {
     "text": "payment-service слушает и публикует PaymentCompleted/Failed",
     "done": false
    },
    {
     "text": "Retry и dead-letter topic для ошибок",
     "done": false
    },
    {
     "text": "Ключ сообщения = bookingId (порядок по брони)",
     "done": false
    },
    {
     "text": "Интеграционный тест с Testcontainers Kafka",
     "done": false
    }
   ],
   "questions": [
    "Что будет, если consumer упал после обработки, но до коммита offset?",
    "Как обрабатывать «ядовитые» сообщения?"
   ],
   "theory": [
    {
     "title": "Spring Kafka: receiving messages",
     "url": "https://docs.spring.io/spring-kafka/reference/kafka/receiving-messages.html"
    },
    {
     "title": "Spring Kafka: error handling и DLT",
     "url": "https://docs.spring.io/spring-kafka/reference/retrytopic.html"
    }
   ],
   "notes": "",
   "score": null
  },
  {
   "n": 11,
   "title": "Паттерны: outbox, saga, идемпотентность",
   "status": "не начат",
   "sprint": 2,
   "kind": "Теория, Практика, Собес",
   "summary": "Решить проблему dual write и научиться объяснять eventual consistency. Это частая тема на собеседованиях Middle+.",
   "tasks": [
    {
     "text": "Таблица outbox и шедулер-релей в Kafka",
     "done": false
    },
    {
     "text": "Идемпотентный consumer: таблица processed_events",
     "done": false
    },
    {
     "text": "Хореографическая сага: бронь → оплата → подтверждение или отмена",
     "done": false
    },
    {
     "text": "Убить сервис посередине и убедиться, что данные согласованы",
     "done": false
    }
   ],
   "questions": [
    "Что такое dual write и почему он опасен?",
    "Оркестрация vs хореография саги",
    "Как сделать операцию идемпотентной?"
   ],
   "theory": [
    {
     "title": "Transactional Outbox",
     "url": "https://microservices.io/patterns/data/transactional-outbox.html"
    },
    {
     "title": "Saga",
     "url": "https://microservices.io/patterns/data/saga.html"
    },
    {
     "title": "Idempotent Consumer",
     "url": "https://microservices.io/patterns/communication-style/idempotent-consumer.html"
    }
   ],
   "notes": "",
   "score": null
  },
  {
   "n": 12,
   "title": "Redis и кеширование",
   "status": "не начат",
   "sprint": 2,
   "kind": "Теория, Практика",
   "summary": "Добавить кеш и понять его проблемы: инвалидацию, stampede, TTL.",
   "tasks": [
    {
     "text": "Redis в compose, @Cacheable для каталога номеров",
     "done": false
    },
    {
     "text": "Инвалидация через @CacheEvict при изменении",
     "done": false
    },
    {
     "text": "Rate limiter на Redis (fixed window) для POST /bookings",
     "done": false
    },
    {
     "text": "Замерить latency с кешем и без",
     "done": false
    }
   ],
   "questions": [
    "Стратегии: cache-aside, write-through, write-behind",
    "Cache stampede и как его избежать",
    "Почему распределённый лок на Redis — это непросто?"
   ],
   "theory": [
    {
     "title": "Spring Boot: Caching",
     "url": "https://docs.spring.io/spring-boot/reference/io/caching.html"
    },
    {
     "title": "Redis docs",
     "url": "https://redis.io/docs/latest/"
    }
   ],
   "notes": "",
   "score": null
  },
  {
   "n": 13,
   "title": "Spring Security, JWT, OAuth2",
   "status": "не начат",
   "sprint": 2,
   "kind": "Теория, Практика",
   "summary": "Закрыть API авторизацией так, как делают в продакшене: resource server и внешний identity provider.",
   "tasks": [
    {
     "text": "Keycloak в compose, realm и клиент",
     "done": false
    },
    {
     "text": "booking-service как OAuth2 resource server",
     "done": false
    },
    {
     "text": "Роли USER/ADMIN и @PreAuthorize",
     "done": false
    },
    {
     "text": "Тесты с @WithMockUser и jwt()",
     "done": false
    }
   ],
   "questions": [
    "Как устроен SecurityFilterChain?",
    "Сессии vs JWT: плюсы и минусы",
    "Как отозвать JWT?",
    "Authentication vs authorization"
   ],
   "theory": [
    {
     "title": "Spring Security: Architecture",
     "url": "https://docs.spring.io/spring-security/reference/servlet/architecture.html"
    },
    {
     "title": "OAuth2 Resource Server JWT",
     "url": "https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html"
    },
    {
     "title": "Keycloak: Getting started (Docker)",
     "url": "https://www.keycloak.org/getting-started/getting-started-docker"
    }
   ],
   "notes": "",
   "score": null
  },
  {
   "n": 14,
   "title": "Межсервисные вызовы и отказоустойчивость",
   "status": "не начат",
   "sprint": 2,
   "kind": "Теория, Практика",
   "summary": "Синхронные вызовы между сервисами с таймаутами, ретраями и circuit breaker.",
   "tasks": [
    {
     "text": "booking-service вызывает pricing-заглушку через RestClient",
     "done": false
    },
    {
     "text": "Таймауты, retry с backoff, circuit breaker",
     "done": false
    },
    {
     "text": "Fallback-ответ при открытом breaker",
     "done": false
    },
    {
     "text": "Ревью спринта 2: ответить вслух на вопросы карточек 8–13",
     "done": false
    }
   ],
   "questions": [
    "Почему ретраи без идемпотентности опасны?",
    "Состояния circuit breaker",
    "REST vs gRPC vs события"
   ],
   "theory": [
    {
     "title": "Spring: RestClient",
     "url": "https://docs.spring.io/spring-framework/reference/integration/rest-clients.html"
    },
    {
     "title": "Resilience4j",
     "url": "https://resilience4j.readme.io/docs"
    }
   ],
   "notes": "",
   "score": null
  },
  {
   "n": 15,
   "title": "Kubernetes: основы и деплой",
   "status": "не начат",
   "sprint": 3,
   "kind": "Теория, Практика",
   "summary": "Задеплоить систему в локальный кластер. Разработчику k8s нужен на уровне «разворачиваю свой сервис и читаю манифесты».",
   "tasks": [
    {
     "text": "Поднять кластер kind",
     "done": false
    },
    {
     "text": "Deployment + Service + ConfigMap + Secret для booking-service",
     "done": false
    },
    {
     "text": "Liveness/readiness через Actuator",
     "done": false
    },
    {
     "text": "requests/limits, посмотреть OOMKilled при маленьком limit",
     "done": false
    },
    {
     "text": "Rolling update без даунтайма",
     "done": false
    }
   ],
   "questions": [
    "Pod vs Deployment vs Service",
    "Liveness vs readiness",
    "Как JVM видит лимиты памяти контейнера?"
   ],
   "theory": [
    {
     "title": "Kubernetes Basics (официальный туториал)",
     "url": "https://kubernetes.io/docs/tutorials/kubernetes-basics/"
    },
    {
     "title": "kind: локальный кластер",
     "url": "https://kind.sigs.k8s.io/"
    },
    {
     "title": "Probes",
     "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/"
    }
   ],
   "notes": "",
   "score": null
  },
  {
   "n": 16,
   "title": "Наблюдаемость: метрики, логи, трейсинг",
   "status": "не начат",
   "sprint": 3,
   "kind": "Теория, Практика",
   "summary": "Видеть, что происходит с сервисами: метрики в Grafana и сквозной trace через Kafka.",
   "tasks": [
    {
     "text": "Prometheus и Grafana в compose, дашборд RPS/latency/errors",
     "done": false
    },
    {
     "text": "Кастомная бизнес-метрика: bookings_created_total",
     "done": false
    },
    {
     "text": "Structured JSON-логи с traceId",
     "done": false
    },
    {
     "text": "Трейсинг booking → kafka → payment в Zipkin или Jaeger",
     "done": false
    }
   ],
   "questions": [
    "RED и USE метрики",
    "Зачем correlation/trace id?",
    "Counter vs Gauge vs Histogram"
   ],
   "theory": [
    {
     "title": "Spring Boot Actuator",
     "url": "https://docs.spring.io/spring-boot/reference/actuator/index.html"
    },
    {
     "title": "Micrometer",
     "url": "https://docs.micrometer.io/micrometer/reference/"
    },
    {
     "title": "Prometheus: Overview",
     "url": "https://prometheus.io/docs/introduction/overview/"
    },
    {
     "title": "OpenTelemetry Java",
     "url": "https://opentelemetry.io/docs/languages/java/"
    }
   ],
   "notes": "",
   "score": null
  },
  {
   "n": 17,
   "title": "CI/CD на GitHub Actions",
   "status": "не начат",
   "sprint": 3,
   "kind": "Практика",
   "summary": "Каждый push собирает, тестирует и публикует образ. Это хорошо смотрится в портфолио.",
   "tasks": [
    {
     "text": "Workflow: build + test (Testcontainers работают на ubuntu-runner)",
     "done": false
    },
    {
     "text": "Сборка Docker-образа и push в GHCR",
     "done": false
    },
    {
     "text": "Бейдж статуса в README",
     "done": false
    },
    {
     "text": "Ktlint или detekt как обязательная проверка",
     "done": false
    }
   ],
   "questions": [
    "Что такое blue-green и canary деплой?",
    "Как откатить неудачный релиз?"
   ],
   "theory": [
    {
     "title": "GitHub Actions docs",
     "url": "https://docs.github.com/en/actions"
    },
    {
     "title": "Gradle на GitHub Actions",
     "url": "https://docs.github.com/en/actions/use-cases-and-examples/building-and-testing/building-and-testing-java-with-gradle"
    }
   ],
   "notes": "",
   "score": null
  },
  {
   "n": 18,
   "title": "JVM и многопоточность",
   "status": "не начат",
   "sprint": 3,
   "kind": "Теория, Собес",
   "summary": "Закрыть то, что на Android было не так критично: JMM, пулы потоков, GC и virtual threads.",
   "tasks": [
    {
     "text": "Включить virtual threads в Spring Boot и замерить под нагрузкой",
     "done": false
    },
    {
     "text": "Написать и починить race condition (AtomicInteger, synchronized, ConcurrentHashMap)",
     "done": false
    },
    {
     "text": "Снять heap dump и thread dump у работающего сервиса",
     "done": false
    },
    {
     "text": "Сравнить G1 и ZGC на нагрузке",
     "done": false
    }
   ],
   "questions": [
    "happens-before, volatile, synchronized",
    "Как устроен ConcurrentHashMap?",
    "ThreadPoolExecutor: параметры и очередь",
    "Virtual threads: когда помогают, что такое pinning?",
    "Поколения в GC, stop-the-world"
   ],
   "theory": [
    {
     "title": "JEP 444: Virtual Threads",
     "url": "https://openjdk.org/jeps/444"
    },
    {
     "title": "JLS: Java Memory Model (глава 17)",
     "url": "https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html"
    },
    {
     "title": "Garbage Collection Tuning Guide (Java 21)",
     "url": "https://docs.oracle.com/en/java/javase/21/gctuning/"
    }
   ],
   "notes": "",
   "score": null
  },
  {
   "n": 19,
   "title": "Корутины на сервере и реактивный стек",
   "status": "не начат",
   "sprint": 3,
   "kind": "Теория, Практика",
   "summary": "Использовать свой опыт с корутинами в бэкенде и понять, когда WebFlux оправдан.",
   "tasks": [
    {
     "text": "notification-service на WebFlux и suspend-контроллерах",
     "done": false
    },
    {
     "text": "Параллельные вызовы через coroutineScope и async",
     "done": false
    },
    {
     "text": "Сравнить с MVC + virtual threads: код и метрики",
     "done": false
    },
    {
     "text": "Минимальный эндпоинт на Ktor для сравнения",
     "done": false
    }
   ],
   "questions": [
    "Reactive vs virtual threads vs coroutines",
    "Почему нельзя блокировать event loop?",
    "Как корутины интегрируются с Reactor?"
   ],
   "theory": [
    {
     "title": "Spring: Kotlin Coroutines",
     "url": "https://docs.spring.io/spring-framework/reference/languages/kotlin/coroutines.html"
    },
    {
     "title": "Spring WebFlux",
     "url": "https://docs.spring.io/spring-framework/reference/web/webflux.html"
    },
    {
     "title": "Ktor (альтернатива Spring)",
     "url": "https://ktor.io/docs/"
    }
   ],
   "notes": "",
   "score": null
  },
  {
   "n": 20,
   "title": "Продвинутый PostgreSQL",
   "status": "не начат",
   "sprint": 3,
   "kind": "Теория, Практика",
   "summary": "Вопросы для Middle+: блокировки, типы индексов, пагинация, пул соединений.",
   "tasks": [
    {
     "text": "Partial и GIN индексы на реальных запросах проекта",
     "done": false
    },
    {
     "text": "Keyset-пагинация вместо OFFSET и замер разницы",
     "done": false
    },
    {
     "text": "Воспроизвести deadlock и прочитать лог",
     "done": false
    },
    {
     "text": "SELECT … FOR UPDATE SKIP LOCKED для outbox-релея",
     "done": false
    },
    {
     "text": "LeetCode SQL 50: добить до 35 задач",
     "done": false
    }
   ],
   "questions": [
    "Почему OFFSET медленный?",
    "Как найти медленные запросы (pg_stat_statements)?",
    "Репликация и read replicas",
    "Партиционирование: когда нужно"
   ],
   "theory": [
    {
     "title": "Index Types",
     "url": "https://www.postgresql.org/docs/current/indexes-types.html"
    },
    {
     "title": "Explicit Locking",
     "url": "https://www.postgresql.org/docs/current/explicit-locking.html"
    },
    {
     "title": "HikariCP: About Pool Sizing",
     "url": "https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing"
    }
   ],
   "notes": "",
   "score": null
  },
  {
   "n": 21,
   "title": "Нагрузочное тестирование и ревью спринта 3",
   "status": "не начат",
   "sprint": 3,
   "kind": "Практика, Собес",
   "summary": "Найти узкое место системы под нагрузкой и уметь рассказать, как его нашёл.",
   "tasks": [
    {
     "text": "Скрипт k6 на сценарий бронирования",
     "done": false
    },
    {
     "text": "Найти bottleneck по метрикам и трейсам",
     "done": false
    },
    {
     "text": "Одна оптимизация с замером до и после, описать в README",
     "done": false
    },
    {
     "text": "Ответить вслух на вопросы карточек 15–20",
     "done": false
    }
   ],
   "questions": [
    "Расскажите о проблеме производительности, которую вы нашли и решили"
   ],
   "theory": [
    {
     "title": "Grafana k6 docs",
     "url": "https://grafana.com/docs/k6/latest/"
    }
   ],
   "notes": "",
   "score": null
  },
  {
   "n": 22,
   "title": "System design: фундамент",
   "status": "не начат",
   "sprint": 4,
   "kind": "Теория",
   "summary": "Выучить базовые блоки и выработать порядок ответа на system design интервью.",
   "tasks": [
    {
     "text": "Конспект: масштабирование, балансировка, репликация, шардирование, CAP",
     "done": false
    },
    {
     "text": "DDIA: главы 5–7 (репликация, партиционирование, транзакции)",
     "done": false
    },
    {
     "text": "Шаблон ответа: требования → оценки → API → данные → схема → узкие места",
     "done": false
    },
    {
     "text": "Упражнение на back-of-the-envelope оценки",
     "done": false
    }
   ],
   "questions": [
    "CAP и PACELC",
    "Шардирование: выбор ключа и решардинг",
    "Strong vs eventual consistency"
   ],
   "theory": [
    {
     "title": "System Design Primer",
     "url": "https://github.com/donnemartin/system-design-primer"
    },
    {
     "title": "Hello Interview: System Design in a Hurry",
     "url": "https://www.hellointerview.com/learn/system-design/in-a-hurry/introduction"
    },
    {
     "title": "Designing Data-Intensive Applications (книга)",
     "url": "https://dataintensive.net/"
    }
   ],
   "notes": "",
   "score": null
  },
  {
   "n": 23,
   "title": "System design: практика 1",
   "status": "не начат",
   "sprint": 4,
   "kind": "Практика, Собес",
   "summary": "Решить классические задачи по шаблону, рисуя схему за 45 минут.",
   "tasks": [
    {
     "text": "Design: URL shortener",
     "done": false
    },
    {
     "text": "Design: rate limiter",
     "done": false
    },
    {
     "text": "Design: notification system (push/email, ретраи)",
     "done": false
    },
    {
     "text": "Каждый раз засекать 45 минут и рисовать в Excalidraw",
     "done": false
    }
   ],
   "questions": [
    "Как гарантировать уникальность коротких ссылок?",
    "Token bucket vs sliding window"
   ],
   "theory": [
    {
     "title": "System Design Primer: solutions",
     "url": "https://github.com/donnemartin/system-design-primer#system-design-interview-questions-with-solutions"
    }
   ],
   "notes": "",
   "score": null
  },
  {
   "n": 24,
   "title": "System design: практика 2 (свой домен)",
   "status": "не начат",
   "sprint": 4,
   "kind": "Практика, Собес",
   "summary": "Задачи, где можно использовать опыт мобильной разработки: чаты, ленты, синхронизация.",
   "tasks": [
    {
     "text": "Design: мессенджер (WebSocket, доставка, офлайн-синк)",
     "done": false
    },
    {
     "text": "Design: лента новостей (fan-out on write/read)",
     "done": false
    },
    {
     "text": "Design: бронирование отелей (защита от двойной брони, саги)",
     "done": false
    },
    {
     "text": "Mock system design с Claude: попросить роль интервьюера",
     "done": false
    }
   ],
   "questions": [
    "Как сделать бэкенд под офлайн-первый мобильный клиент?",
    "Push vs pull для ленты"
   ],
   "theory": [
    {
     "title": "Hello Interview: разборы задач",
     "url": "https://www.hellointerview.com/learn/system-design/problem-breakdowns/overview"
    }
   ],
   "notes": "",
   "score": null
  },
  {
   "n": 25,
   "title": "Java/Kotlin Core для собеседования",
   "status": "не начат",
   "sprint": 4,
   "kind": "Теория, Собес",
   "summary": "Повторить вопросы по ядру, которые задают на бэкенд-собеседованиях независимо от опыта.",
   "tasks": [
    {
     "text": "HashMap изнутри: бакеты, treeify, resize — пересказать вслух",
     "done": false
    },
    {
     "text": "equals/hashCode, immutability, String pool",
     "done": false
    },
    {
     "text": "Generics: variance (in/out vs ? extends/super), type erasure",
     "done": false
    },
    {
     "text": "Streams vs Sequences, checked exceptions и Kotlin",
     "done": false
    }
   ],
   "questions": [
    "Как устроен HashMap?",
    "Контракт equals/hashCode",
    "ArrayList vs LinkedList",
    "Как Kotlin компилирует data class, object, companion?"
   ],
   "theory": [
    {
     "title": "Kotlin docs",
     "url": "https://kotlinlang.org/docs/home.html"
    },
    {
     "title": "Baeldung: Java interview questions",
     "url": "https://www.baeldung.com/java-interview-questions"
    }
   ],
   "notes": "",
   "score": null
  },
  {
   "n": 26,
   "title": "Spring для собеседования: шпаргалка",
   "status": "не начат",
   "sprint": 4,
   "kind": "Собес",
   "summary": "Собрать свою шпаргалку по Spring и прогнать её до автоматизма.",
   "tasks": [
    {
     "text": "Шпаргалка на одну страницу: бины, прокси, транзакции, autoconfig, security",
     "done": false
    },
    {
     "text": "Ловушки @Transactional: private-методы, self-invocation, checked exceptions",
     "done": false
    },
    {
     "text": "Написать свой spring-boot-starter",
     "done": false
    },
    {
     "text": "Mock-собес по Spring с Claude, 40 минут",
     "done": false
    }
   ],
   "questions": [
    "Почему @Transactional не откатывает checked exception?",
    "Как написать свой starter?",
    "Что нового в Spring Boot 4 (Jackson 3, Kotlin 2.2)?"
   ],
   "theory": [
    {
     "title": "Spring Boot: Auto-configuration",
     "url": "https://docs.spring.io/spring-boot/reference/using/auto-configuration.html"
    }
   ],
   "notes": "",
   "score": null
  },
  {
   "n": 27,
   "title": "Live coding: алгоритмы и SQL",
   "status": "не начат",
   "sprint": 4,
   "kind": "Практика, Собес",
   "summary": "Восстановить скорость на типовых задачах live coding.",
   "tasks": [
    {
     "text": "Arrays & Hashing, Two Pointers: по 5 задач",
     "done": false
    },
    {
     "text": "Sliding Window, Stack: по 3 задачи",
     "done": false
    },
    {
     "text": "Добить SQL 50 до конца",
     "done": false
    },
    {
     "text": "Решать вслух, проговаривая сложность",
     "done": false
    }
   ],
   "questions": [
    "Big-O своего решения и как его улучшить"
   ],
   "theory": [
    {
     "title": "NeetCode Roadmap",
     "url": "https://neetcode.io/roadmap"
    },
    {
     "title": "LeetCode SQL 50",
     "url": "https://leetcode.com/studyplan/top-sql-50/"
    }
   ],
   "notes": "",
   "score": null
  },
  {
   "n": 28,
   "title": "Резюме и упаковка опыта",
   "status": "не начат",
   "sprint": 4,
   "kind": "Практика",
   "summary": "Переписать резюме под бэкенд: senior-опыт из Android плюс бэкенд-проект с измеримыми результатами.",
   "tasks": [
    {
     "text": "README проекта: архитектура, схема, как запустить, что измерено",
     "done": false
    },
    {
     "text": "Резюме: позиционирование «Kotlin/Java backend» и бэкенд-задачи из прошлых Android-проектов",
     "done": false
    },
    {
     "text": "5 историй в формате STAR (конфликт, провал, лидерство, сложный баг, архитектурное решение)",
     "done": false
    },
    {
     "text": "Обновить профили на hh.ru, dev.by, LinkedIn",
     "done": false
    }
   ],
   "questions": [
    "Почему вы уходите из Android?",
    "Расскажите про свой бэкенд-проект за 3 минуты"
   ],
   "theory": [
    {
     "title": "jobs.dev.by",
     "url": "https://jobs.devby.io/"
    },
    {
     "title": "Хабр Карьера",
     "url": "https://career.habr.com/"
    }
   ],
   "notes": "",
   "score": null
  },
  {
   "n": 29,
   "title": "Mock-собеседования",
   "status": "не начат",
   "sprint": 4,
   "kind": "Собес",
   "summary": "Пройти полный цикл собеседования в безопасной обстановке и закрыть пробелы.",
   "tasks": [
    {
     "text": "Mock: техническое интервью (Core + Spring + БД), 60 минут",
     "done": false
    },
    {
     "text": "Mock: system design, 45 минут",
     "done": false
    },
    {
     "text": "Mock: поведенческое интервью",
     "done": false
    },
    {
     "text": "Список пробелов → короткие повторения",
     "done": false
    }
   ],
   "questions": [],
   "theory": [],
   "notes": "",
   "score": null
  },
  {
   "n": 30,
   "title": "Отклики и первые собеседования",
   "status": "не начат",
   "sprint": 4,
   "kind": "Практика",
   "summary": "Выйти на рынок. Первые собеседования тоже тренировка, разбирай каждое.",
   "tasks": [
    {
     "text": "15+ откликов (Java/Kotlin backend, Middle+/Senior)",
     "done": false
    },
    {
     "text": "Сопроводительное письмо с фокусом на Kotlin и проект",
     "done": false
    },
    {
     "text": "После каждого собеседования записывать вопросы в заметки",
     "done": false
    },
    {
     "text": "План поддержки: 1 час в день на пробелы",
     "done": false
    }
   ],
   "questions": [],
   "theory": [
    {
     "title": "jobs.dev.by: Java",
     "url": "https://jobs.devby.io/"
    },
    {
     "title": "hh.ru",
     "url": "https://hh.ru/"
    }
   ],
   "notes": "",
   "score": null
  }
 ]
};
