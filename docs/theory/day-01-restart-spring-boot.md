# День 1 перезапуска. Spring Boot: как приложение поднимается

Дата: 1 января 2027. Это глава 2 книги и первый день перезапуска. Старый день 1 про окружение и первый эндпоинт уже закрыт; сегодня не создаём новый проект, а разбираем, как уже существующий `booking-service` стартует.

Проверено на проекте 1 января 2027: Spring Boot 4.1.1, Spring Framework 7.0.9, Java 21.0.13.1 (OpenJDK 21 из Homebrew), Gradle 9.8.1, PostgreSQL 18.7 в Docker, Hibernate 7.4.5. Приложение поднялось на порту 8080 за 2.091 секунды, Flyway применил миграции V1–V4.

Источники: официальная документация Spring Boot 4.x — Auto-configuration, SpringApplication, Externalized Configuration, Profiles, Actuator endpoints; исходники зависимостей проекта в Gradle-кэше; фактический лог запуска. Ссылки на документацию — в конце.

---

## 1. Spring Framework и Spring Boot — не одно и то же

- **Spring Framework** — библиотека: контейнер бинов (IoC/DI), MVC, транзакции, AOP, интеграция с БД. Сама по себе ничего не знает про то, «готово ли приложение к запуску»: конфигурацию DataSource, EntityManagerFactory, TransactionManager, DispatcherServlet и Tomcat пришлось бы писать вручную.
- **Spring Boot** — надстройка над Framework. Добавляет авто-конфигурацию, встроенный веб-сервер, стартеры с согласованными версиями, Actuator, внешнюю конфигурацию и профили.
- **Spring Data, Spring Security, Spring Kafka** — отдельные проекты, которые работают поверх Framework и Boot.
- Проект использует **Boot 4.1.1** и **Framework 7.0.9**. Boot 4 модульный: даже авто-конфигурация Tomcat и JPA живёт в отдельных модулях. Поэтому пакеты классов в логах могут отличаться от статей под Boot 2/3 — смотри на имя класса и модуль, а не заучивай старый пакет.

Android-аналогия: Spring Framework — это библиотека DI и сетевого слоя, а Boot — набор готовых «сценариев подключения», как если бы Dagger/Hilt, Room и Retrofit сами собирались бы в рабочее приложение по факту наличия зависимостей в Gradle.

---

## 2. Точка входа и `@SpringBootApplication`

В проекте:

```kotlin
@OpenAPIDefinition(info = Info(title = "Booking API", version = "v1"))
@SpringBootApplication
@ConfigurationPropertiesScan
class BookingServiceApplication

fun main(args: Array<String>) {
    runApplication<BookingServiceApplication>(*args)
}
```

`@SpringBootApplication` — это одна аннотация, за которой стоят три:

- `@SpringBootConfiguration` — частный случай `@Configuration`, помечает класс как источник конфигурации.
- `@ComponentScan` — сканирует пакет главного класса и его подпакеты, ищет `@Component`, `@Service`, `@Repository`, `@Controller`, `@RestController`, `@Configuration` и регистрирует их как бины.
- `@EnableAutoConfiguration` — включает импорт автоконфигураций, подходящих под classpath.

Важно: `@ConfigurationPropertiesScan` — **не часть** `@SpringBootApplication`. Это отдельная аннотация, которая находит классы с `@ConfigurationProperties`. Без неё (или без `@EnableConfigurationProperties`) `BookingProperties` не станет бином.

### Почему пакет главного класса важен

Компонент-скан идёт **вниз** от пакета `dev.pavel.booking`. Класс `dev.pavel.booking.booking.BookingController` будет найден, а класс `dev.pavel.other.FooService` — нет, даже если он с `@Service`. Варианты: перенести класс под дерево главного класса, задать `@SpringBootApplication(scanBasePackages = [...])` или импортировать конфигурацию явно.

Аналогия с Hilt: Hilt тоже собирает граф по аннотациям, но на этапе компиляции и по компонентам/модулям. Spring сканирует classpath в рантайме, поэтому ошибка «сервис не найден» превращается из ошибки компиляции в `NoSuchBeanDefinitionException` при старте.

У `@ComponentScan` внутри `@SpringBootApplication` есть `excludeFilters` для `TypeExcludeFilter` и `AutoConfigurationExcludeFilter`. Практический смысл: авто-конфигурации не превращаются в обычные компоненты и тестовые срезы (`@WebMvcTest` и др.) могут исключать лишние бины. Для первого дня достаточно знать, что такие фильтры есть; пригодится на дне тестов.

### Kotlin-плагин

`kotlin("plugin.spring")` снимает `final` с классов, которые Spring должен проксировать (`@Component`, `@Service`, `@Configuration`, `@RestController` и др.). Для `@Entity` этого мало — сущности открывает `kotlin("plugin.jpa")` и `allOpen { annotations("jakarta.persistence.Entity", ...) }`. Это понадобится для `@Transactional`, `@Async` и lazy-прокси Hibernate.

---

## 3. Автоконфигурация: механизм

Упрощённо — три шага.

1. `@EnableAutoConfiguration` импортирует `AutoConfigurationImportSelector`. Тот читает из всех jar файлы `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` и собирает список классов-кандидатов. Старый `spring.factories` для этого больше не используется (Boot 2.7/3+).
2. Кандидаты упорядочиваются через `@AutoConfigureBefore`, `@AutoConfigureAfter`, `@AutoConfigureOrder`, чтобы, например, `DataSource` был готов раньше `EntityManagerFactory`.
3. Для каждого кандидата проверяются условия-аннотации:
   - `@ConditionalOnClass` / `@ConditionalOnMissingClass` — есть ли класс в classpath;
   - `@ConditionalOnBean` / `@ConditionalOnMissingBean` — есть ли уже бин такого типа в контейнере;
   - `@ConditionalOnProperty` — включён ли ключ настройки;
   - `@ConditionalOnWebApplication` / `@ConditionalOnNotWebApplication` — веб-ли приложение;
   - также `@ConditionalOnResource`, `@ConditionalOnJava`, `@ConditionalOnCloudPlatform` и др.

Ключевая формула: **автоконфигурация — это «включи сценарий, если классы есть и ты не объявил своё»**. Пользовательские конфигурации регистрируются раньше, поэтому `@ConditionalOnMissingBean` видит твой бин и отступает. Если объявить свой `DataSource`, стандартный не создастся, но Hibernate/Flyway продолжат работать с твоим.

### Как это проявилось в нашем проекте

В `build.gradle.kts` есть `spring-boot-starter-data-jpa`, `spring-boot-starter-flyway`, `flyway-database-postgresql` и `postgresql` (runtime). В `application.yml` заданы `spring.datasource.*`. Поэтому в логе старта появились:

- `DataSourceAutoConfiguration` → HikariPool;
- `FlywayAutoConfiguration` → миграции V1–V4;
- Hibernate/JPA → `EntityManagerFactory` и `Hibernate ORM core version 7.4.5.Final`;
- Spring Data → «Found 3 JPA repository interfaces»;
- Tomcat → встроенный сервер на 8080.

Если убрать `postgresql` или starter Data JPA, конструкция не соберётся: условия `@ConditionalOnClass` не сойдутся, и `DataSource`/`EntityManagerFactory` не появятся. Если указать неверный URL, Hikari упадёт при старте — это уже не ошибка автоконфигурации, а ошибка подключения.

### Как отладить

- Запустить с `--debug`: в логе будет отчёт `Condition evaluation report` с разделами `Positive matches` и `Negative matches`. Мы так и проверяли: `DataSourceAutoConfiguration matched`, `FlywayAutoConfiguration matched`, а, например, встраиваемая H2-конфигурация не сработала.
- Открыть Actuator endpoint `conditions`, если добавить его в `management.endpoints.web.exposure.include`. В текущем `application.yml` открыты только `health, info, env, configprops`.
- Посмотреть, какие стартеры реально попали в classpath: `./gradlew dependencies --configuration runtimeClasspath`.

### Как выключить

Через `@SpringBootApplication(exclude = [DataSourceAutoConfiguration::class])`, `excludeName`, либо свойством `spring.autoconfigure.exclude`. На практике чаще не выключают, а объявляют свой бин: тогда `@ConditionalOnMissingBean` сам уберёт стандартный вариант.

---

## 4. Стартеры, BOM и версии

**Стартер** — это агрегатор зависимостей и авто-конфигураций, а не библиотека с кодом. Например, `spring-boot-starter-webmvc` приносит Spring MVC, Jackson, Tomcat, валидацию и нужные авто-конфигурации. «Стартер» = «включённый по умолчанию сценарий».

Версии зависимостей задаёт BOM Spring Boot (`spring-boot-dependencies`), подключённый через плагин `io.spring.dependency-management` (он есть в проекте). Поэтому в `build.gradle.kts` версии не пишутся для стартеров, драйвера PostgreSQL, Hibernate и т.д. Версию пишем только для того, чего в BOM нет: здесь это `springdoc-openapi-starter-webmvc-ui:3.1.1`.

Практические следствия:

- Обновление версии Boot согласованно поднимает Spring, Hibernate, Jackson, Tomcat и остальные управляемые зависимости.
- Не надо вручную «прибивать» версию Hibernate к версии Spring — легко получить несовместимый набор.
- Если нужна своя версия, это осознанное решение: Platform/BOM, dependency constraints или явное override с проверкой совместимости.

В Boot 4 стоят новые имена стартеров, например `spring-boot-starter-webmvc` вместо привычного в Boot 2/3 `spring-boot-starter-web`. Проект уже использует новые имена.

---

## 5. Что происходит при запуске

`runApplication<BookingServiceApplication>(*args)` — Kotlin-обёртка над `SpringApplication.run`. Упрощённая последовательность:

1. Создаётся `Environment`: аргументы командной строки, переменные окружения, `application.yml`, активные профили.
2. По classpath определяется тип приложения: Servlet, Reactive или None. У нас Servlet, поэтому создаётся `AnnotationConfigServletWebServerApplicationContext`.
3. Загружаются определения бинов: компонент-скан, `@Configuration`, автоконфигурации. Здесь ещё не создаются объекты, а формируется «чертёж» контейнера.
4. `refresh()`:
   - запускаются `BeanFactoryPostProcessor`, обрабатываются определения и placeholder-значения;
   - создаются singleton-бины в порядке зависимостей;
   - `BeanPostProcessor` до/после инициализации — здесь появляются прокси `@Transactional`, `@Async`, `@LogTime`;
   - `onRefresh()` поднимает встроенный веб-сервер;
   - публикуются события `ContextRefreshedEvent`, затем `ApplicationStartedEvent`, после `ApplicationRunner`/`CommandLineRunner` — `ApplicationReadyEvent`.
5. Tomcat начинает слушать порт; в логе видно `Tomcat started on port 8080`, потом `Started BookingServiceApplicationKt`.

Приложение считается live после refresh контекста, а ready — после отработки `ApplicationRunner`/`CommandLineRunner` (официальная документация). Поэтому в Kubernetes/healthcheck полезно различать liveness и readiness; в Boot 4 `/actuator/health` содержит группы `liveness` и `readiness`.

### Кто поднимает Tomcat

Автоконфигурация создаёт бин `ServletWebServerFactory`; в нашем случае это `TomcatServletWebServerFactory` (в Boot 4 класс лежит в модуле `spring-boot-tomcat`). Во время `onRefresh()` контейнер просит фабрику создать сервер. Фабрика создаёт встроенный Tomcat, регистрирует `DispatcherServlet` и стартует connector. Никакого отдельного процесса Tomcat нет: сервер живёт в том же JVM-процессе, что и приложение.

Плюсы: один исполняемый jar, одинаковый запуск локально и в Docker/K8s, простое масштабирование репликами. Минус: JVM — единая точка отказа; падает процесс — падает и сервер.

Android-аналогия: это не `Activity`, а скорее долгоживущий `Service`/процесс с HTTP-сервером внутри. Только `main()` здесь твой собственный, а жизненным циклом приложения управляешь ты, а не система.

### Как читать лог старта

В нашем запуске были строки:

- `Starting BookingServiceApplicationKt using Java 21.0.13.1 ...`;
- `Tomcat initialized with port 8080 (http)`;
- `HikariPool-1 - Start completed`;
- `Flyway ... Successfully applied 4 migrations to schema "public", now at version v4`;
- `Hibernate ORM core version 7.4.5.Final`;
- `Started BookingServiceApplicationKt in 2.091 seconds`.

Если приложение не стартует, смотри **первую** строку `Caused by:`, а не только последнюю. Типичные причины: занят порт, не поднят Postgres, неверный пароль/URL, невалидный `@ConfigurationProperties`, ошибка Flyway checksum, конфликт двух бинов одного типа, циклическая зависимость.

---

## 6. Конфигурация, профили, приоритет источников

`application.yml` — не «конфиг приложения» в единственном числе, а один из `PropertySource` в `Environment`. Упрощённый порядок (от слабого к сильному):

1. значения по умолчанию и `@PropertySource`;
2. упакованные `application.yml` и profile-файлы;
3. внешние файлы рядом с рабочей директорией/jar;
4. переменные окружения;
5. аргументы командной строки (то, что передано через `--...`).

В официальной документации есть более полный порядок (JNDI, `SPRING_APPLICATION_JSON`, системные свойства, test-свойства и т.д.). Главный практический вывод: **аргумент CLI и переменная окружения сильнее yml**, а настройки окружения и секреты не стоит держать в репозитории.

В проекте:

- `application.yml` задаёт базовые значения: `booking.greeting: Hello`, `max-guests: 5`, timeout `10m`;
- второй YAML-документ с `spring.config.activate.on-profile: dev` переопределяет `booking.greeting` на `Привет` и включает DEBUG для `dev.pavel`;
- профиль активируется `--spring.profiles.active=dev` или переменной `SPRING_PROFILES_ACTIVE=dev`;
- CLI `--booking.greeting=Hi` перебивает и базовый, и dev-профиль.

Мы проверили: запуск с `--server.port=9090 --booking.greeting=Hi` дал `/api/hello` = `{"message":"Hi, Pavel",...}`. `--debug` напечатал отчёт условий. Это и есть практика первого дня.

Профиль — это не «прод-конфиг», а набор свойств для среды. Типичные профили: `dev`, `test`, `prod`. В прод секреты приходят из env или секрет-хранилища, а не из закоммиченного yml.

---

## 7. `@ConfigurationProperties` и `@Value`

В проекте `BookingProperties`:

```kotlin
@ConfigurationProperties("booking")
@Validated
data class BookingProperties(
    @field:NotBlank val greeting: String,
    @field:Min(1) @field:Max(20) @param:DefaultValue("4") val maxGuests: Int,
    @param:DefaultValue("15m") val holdTimeout: Duration,
)
```

Он собран через `@ConfigurationPropertiesScan` на главном классе.

Механизм:

- **Relaxed binding**: `booking.max-guests`, `booking.maxGuests`, `BOOKING_MAX_GUESTS` — разные записи одного свойства. Spring приводит имена к полю `maxGuests`.
- **Типы**: `Duration` из `"15m"`, `Int`, `enum`, `DataSize` конвертируются сами. С `@Value` это была бы строка и ручной парсинг.
- **Валидация при старте**: `@Validated` + Jakarta Validation проверяют поля при bind. Неверный конфиг — приложение не стартует. Это лучше, чем 500 через неделю.
- **Kotlin-ловушки**: `@field:` нужен, чтобы Hibernate Validator видел ограничение на поле; `@param:` — чтобы `@DefaultValue` попала в параметр конструктора. Аннотация по умолчанию на `val` в primary constructor может оказаться не там, где её ждут.
- **Группировка и тестируемость**: один объект вместо десяти `@Value`; в юнит-тест можно передать `BookingProperties(...)` вручную.

`@Value("${booking.greeting}")` — точечный SpEL-вариант: хорошо для одного значения, но без группировки, relaxed binding, валидации и typed conversion. Для конфигурационного блока из нескольких related-свойств выбираем `@ConfigurationProperties`.

Actuator `configprops` показывает, что бин зарегистрирован и откуда пришли значения, но **в Boot 4 значения по умолчанию маскируются (`******`)**. То же с `env`. Не пугайся и не считай это ошибкой конфига. Для проверки эффекта используй бизнес-эндпоинт вроде `/api/hello`, который возвращает `greeting` в ответе, или логи. Если нужно локально видеть значения, можно включить `management.endpoint.configprops.show-values=always`/`show-values=when-authorized`, но в прод так не делают.

---

## 8. Actuator

Actuator даёт production-эндпоинты. В проекте открыты:

- `/actuator/health` — статус (и группы liveness/readiness в Boot 4);
- `/actuator/info` — метаданные;
- `/actuator/env` — источники и значения свойств (маскируются);
- `/actuator/configprops` — зарегистрированные конфигурационные бины.

Что важно:

- `health` — безопасный базовый endpoint для балансировщика/оркестратора, но детали (`show-details`) стоит открывать не всем.
- `env` и `configprops` — диагностика для локальной разработки. Они могут раскрывать имена переменных и структуру конфигурации, поэтому в проде наружу их не выставляют или закрывают отдельной аутентификацией/портом.
- Список открытых эндпоинтов задаётся `management.endpoints.web.exposure.include`; по умолчанию наружу открыт только `health`.
- Для отладки автоконфигурации можно временно добавить `conditions` в этот список.
- Добавить endpoint без перезапуска можно через JMX/конфиг, но в учебном проекте проще поправить `application.yml` и перезапуститься.

---

## 9. Ловушки старта

- `@Service` лежит вне пакета главного класса → не сканируется.
- Забыт стартер → автоконфигурация не срабатывает, потому что нет нужного класса в classpath. Например, без `spring-boot-starter-data-jpa` не будет `EntityManagerFactory`, хотя `@Entity` есть.
- В `application.yml` не тот ключ (`maxGuest` вместо `max-guests`) → binding либо не произойдёт, либо значение окажется по умолчанию.
- Неверный профиль: `application-dev.yml`/dev-блок не применяется, если `dev` не активирован. Проверяй лог «The following 1 profile is active: dev».
- Аннотация на Kotlin-поле стоит не с `@field:`/`@param:` → валидация/`@DefaultValue` не работают как ожидалось.
- Не зарегистрирован `@ConfigurationProperties` → `NoSuchBeanDefinitionException`/неизвестное свойство.
- Два бина одного типа → `NoUniqueBeanDefinitionException`; авто-конфигурация обычно отступает перед твоим бином, но два твоих бина конфликтуют.
- Запуск без PostgreSQL → падение Hikari/Flyway. Подними базу: `docker compose up -d`.
- `./gradlew` не исполняемый (репозиторий пришёл с Windows) → `chmod +x gradlew`.
- Порт 8080 занят → `--server.port=9090` или освободить порт.

---

## 10. Практика первого дня

Цель — не перепечатать код, а увидеть механизм в собственном логе. Выполняй в терминале macOS; подставляй путь к своей папке проекта.

1. Открой **новое** окно терминала (чтобы применился обновлённый `JAVA_HOME`) и проверь Java: `java -version` → должна быть 21.x. Перейди в проект: `cd ~/Documents/deepseek-harness/default-workspace/booking-service`.
2. Проверь базу: `docker compose ps` → `booking-postgres ... healthy`. Если контейнера нет: `docker compose up -d`. Если Docker Desktop не запущен — открой его.
3. Запусти приложение: `./gradlew bootRun`. В логе найди и выпиши пять строк: версия Java, порт Tomcat, HikariPool, Flyway (сколько миграций применено), `Started ... in ... seconds`.
4. Во втором терминале проверь HTTP: `curl -s http://localhost:8080/actuator/health` → `UP`; `curl -s 'http://localhost:8080/api/hello?name=Pavel'` → сообщение `Hello, Pavel` и имя потока Tomcat. Открой в браузере `http://localhost:8080/swagger-ui.html` — должна открыться Swagger UI.
5. Останови приложение (`Ctrl+C` в первом терминале). Запусти с переопределением: `./gradlew bootRun --args='--server.port=9090 --booking.greeting=Hi'`. Проверь: `curl -s 'http://localhost:9090/api/hello?name=Pavel'` → `Hi, Pavel`. Объясни, какой источник свойства победил и почему.
6. Запусти с отчётом условий: `./gradlew bootRun --args='--debug' > /tmp/booking-debug.log 2>&1` (в фоне или другом окне, затем `Ctrl+C`). Найди в файле `Positive matches:` и `Negative matches:`. Выпиши одну сработавшую автоконфигурацию и одну несработавшую и объясни, какое условие решило исход. Для поиска: `grep -n 'Positive matches\|Negative matches\|DataSourceAutoConfiguration' /tmp/booking-debug.log | head`.
7. Необязательно: запусти с профилем `dev` и убедись, что `/api/hello` возвращает `Привет, ...`. Так проявляется профиль.
8. Запиши в трекер/заметки один вопрос, на который не смог ответить сразу, и отправь результат мне.

Не нужно делать всё за один присест: минимум — шаги 1–4. Главное в практиковании — объяснять, что ты видишь в логе, а не просто копировать команды.

---

## 11. Вопросы для самопроверки

Отвечай вслух и своими словами, потом проверяй ответы. Если ответ сводится к «Boot сам настраивает» — это не ответ; назови механизм и условие.

1. Чем Spring Boot отличается от Spring Framework? Что именно он добавил в проект?
2. Что делает `@SpringBootApplication`? Из каких трёх аннотаций она состоит?
3. Почему `@Service` из соседнего пакета не находится? Как это исправить?
4. Как работает автоконфигурация? Назови три шага и минимум три условия.
5. Почему твой собственный бин `DataSource` отключает стандартный? Что произойдёт, если убрать `postgresql` драйвер?
6. Чем стартер отличается от обычной зависимости? Почему версии зависимостей обычно не указывают?
7. Что происходит при `SpringApplication.run`? Перечисли этапы до `Started`.
8. Кто и когда поднимает Tomcat? Что даёт встроенный сервер и в чём его слабое место?
9. Как Spring Boot выбирает значение свойства при конфликте? Поставь по приоритету CLI, env, yml и профиль.
10. Зачем профили? Как активировать `dev` и чем профиль отличается от базового `application.yml`?
11. Сравни `@ConfigurationProperties` и `@Value`: что даёт relaxed binding, типы, валидация, что важно в Kotlin.
12. Что открывает Actuator и почему `/actuator/env` и `/actuator/configprops` нельзя бездумно оставлять в проде?
13. Как отладить автоконфигурацию, если непонятно, почему бин не создаётся?
14. Бонус из старого дня 1: зачем `kotlin("plugin.spring")` и `allOpen` для JPA? Что случится с `@Transactional` без прокси?

---

## 12. Ответы для самопроверки

1. Spring Framework даёт контейнер и инфраструктуру; Boot добавляет авто-конфигурацию, стартеры с BOM, встроенный сервер, Actuator, профили и внешнюю конфигурацию. В проекте Boot 4.1.1 поверх Framework 7.0.9; без Boot пришлось бы вручную описывать DataSource, JPA, Flyway, DispatcherServlet и Tomcat.
2. `@SpringBootConfiguration` (конфигурационный класс), `@ComponentScan` (сканирование своего пакета и вложенных), `@EnableAutoConfiguration` (подбор автоконфигураций по classpath). `@ConfigurationPropertiesScan` в проекте добавлен отдельно и в три не входит.
3. Скан идёт от пакета класса с `@SpringBootApplication` вниз. Соседняя ветка не видна. Исправить: перенести класс, задать `scanBasePackages` или импортировать конфигурацию/бин явно.
4. `@EnableAutoConfiguration` импортирует `AutoConfigurationImportSelector`; тот читает `AutoConfiguration.imports` из jar, сортирует кандидатов и проверяет условия. Условия: `@ConditionalOnClass`, `@ConditionalOnMissingBean`, `@ConditionalOnProperty`, `@ConditionalOnWebApplication` и др. Автоконфиг включается, только если сценарий ещё не заменён своим бином.
5. Пользовательский бин регистрируется раньше; условие `@ConditionalOnMissingBean(DataSource)` видит его и отказывается создавать стандартный. Это нормальное переопределение, а не «выключение Boot». Без драйвера/стартера не сойдётся `@ConditionalOnClass`, и автоконфиг DataSource/JPA не сработает.
6. Стартер — агрегатор зависимостей и авто-конфигураций, а не библиотека с бизнес-кодом. Версии задаёт BOM; вручную версия пишется для того, чего в BOM нет (в проекте — springdoc). Это защищает от несовместимых версий.
7. `Environment` → тип приложения/контекст → загрузка определений бинов (скан + автоконфиг) → `refresh`: post-processors, создание singleton-бинов, прокси, `onRefresh` (Tomcat), события → `ApplicationRunner`/`CommandLineRunner` → `ApplicationReadyEvent`. В логе `Started` появляется после запуска Tomcat и готовности контекста.
8. `ServletWebServerFactory` создаётся автоконфигурацией; в Servlet-приложении `ServletWebServerApplicationContext` вызывает `onRefresh()`, создаёт Tomcat и регистрирует `DispatcherServlet`. Плюсы: один jar, одинаково локально/в проде, масштабирование репликами. Минус: JVM — единая точка отказа.
9. Сильнее всего аргументы командной строки, затем переменные окружения; profile-файл сильнее базового `application.yml`; упакованный yml слабее внешнего. У нас `--booking.greeting=Hi` дал `Hi` и перекрыл `application.yml`, а профиль `dev` дал бы `Привет`, если его активировать.
10. Профиль — набор свойств для среды. Активация: аргумент `--spring.profiles.active=dev` или env `SPRING_PROFILES_ACTIVE=dev`. Файл/документ профиля применяется только при активном профиле и перекрывает базовые свойства; это не «прод сам по себе».
11. `@ConfigurationProperties` связывает группу свойств в typed-объект, поддерживает relaxed binding, конвертацию, валидацию при старте, тестируемость. `@Value` — точечное SpEL-значение. В Kotlin важны `@field:` для валидации и `@param:` для `@DefaultValue`; класс должен быть найден `@ConfigurationPropertiesScan`/`@EnableConfigurationProperties`.
12. Actuator даёт health, info, env, configprops и др. Health безопасен как базовый статус для оркестратора; env/configprops раскрывают структуру и возможные секреты конфигурации, поэтому в проде их не выставляют публично или защищают. В Boot 4 значения маскируются, но это не делает endpoint безопасным по умолчанию.
13. Запусти с `--debug` и смотри `Condition evaluation report`: `Positive matches` / `Negative matches`. В рантайме — endpoint `conditions`, если открыт. Проверь classpath (`./gradlew dependencies`) и наличие своего бина (он может отключить автоконфиг через `@ConditionalOnMissingBean`). Читай первую причину `Caused by`.
14. `kotlin("plugin.spring")` открывает классы с Spring-аннотациями для CGLIB-прокси; `allOpen` с JPA-аннотациями нужен для прокси Hibernate при lazy-связях. Иначе Spring не сможет создать прокси, и `@Transactional`/`@Async`/lazy загрузка будут работать неправильно или упадут при старте. Это тема дня 2.

---

## 13. Что прислать после практики

- вывод `java -version`;
- 3–5 строк из лога старта (Tomcat, Flyway, Hikari, Started);
- ответы `/actuator/health` и `/api/hello` до и после CLI-переопределения;
- один Positive match и один Negative match из `--debug` с объяснением;
- ответы на вопросы 1–4 (можно голосом/текстом). Разберу, что верно, что неточно и чего не хватило для Senior.

---

## Источники

- Spring Boot Reference — Auto-configuration: https://docs.spring.io/spring-boot/reference/using/auto-configuration.html
- Spring Boot Reference — SpringApplication: https://docs.spring.io/spring-boot/reference/features/spring-application.html
- Spring Boot Reference — Externalized Configuration: https://docs.spring.io/spring-boot/reference/features/external-config.html
- Spring Boot Reference — Profiles: https://docs.spring.io/spring-boot/reference/features/profiles.html
- Spring Boot Reference — Actuator Endpoints: https://docs.spring.io/spring-boot/reference/actuator/endpoints.html
- Проект: `build.gradle.kts`, `src/main/resources/application.yml`, `docs/theory/book.html` (глава 2), лог запуска от 2027-01-01.
