# Лабораторная работа №10 — Zen-Money

## Назначение проекта

Backend приложения Zen-Money — серверная часть приложения для учёта доходов и расходов. Сервер предоставляет API для работы с категориями и финансовыми операциями, а данные сохраняются в базе SQLite.

## Используемые технологии

- **Node.js** — среда выполнения JavaScript на сервере.
- **Express** — создание HTTP-сервера и API-маршрутов.
- **SQLite** — хранение категорий и финансовых операций.
- **better-sqlite3** — работа с базой данных SQLite.
- **CORS** — разрешение запросов к серверу с frontend-приложения.

## Структура проекта

```text
server/
├── routes/
│   ├── categories.js
│   ├── index.js
│   ├── transactionById.js
│   └── transactions.js
├── db.js
├── package.json
├── README.md
├── server.js
└── validation.js
```

### Описание файлов

- **server.js** — создаёт Express-приложение, подключает CORS и обработку JSON, подключает маршруты и запускает сервер на порту 3001.
- **db.js** — создаёт базу данных SQLite, таблицы `categories` и `transactions`, добавляет начальные категории при первом запуске.
- **validation.js** — содержит функции проверки входных данных: типов категорий, чисел, идентификаторов, дат и существования категории.
- **routes/index.js** — объединяет маршруты из отдельных файлов.
- **routes/categories.js** — получение и добавление категорий.
- **routes/transactions.js** — получение операций с фильтрами и добавление новых операций.
- **routes/transactionById.js** — изменение и удаление операции по её идентификатору.
- **package.json** — содержит зависимости проекта и команду запуска.

## Установка и запуск

Для запуска требуется Node.js версии 22 или новее и npm.

1. Откройте терминал в папке проекта.
2. Перейдите в папку сервера:

```bash
cd task10-11/server
```

3. Установите зависимости:

```bash
npm install
```

4. Запустите сервер:

```bash
npm start
```

При успешном запуске появится сообщение:

```text
Server is running at http://localhost:3001
```

База данных `database.sqlite` создаётся автоматически при первом запуске. Если таблица категорий пустая, в неё добавляются три начальные категории: Food, Salary и Entertainment.

## API

Все запросы выполняются по адресу `http://localhost:3001`.

| Метод | Адрес | Назначение |
|---|---|---|
| GET | `/categories` | Получить все категории |
| POST | `/categories` | Добавить категорию |
| GET | `/transactions` | Получить список операций |
| POST | `/transactions` | Добавить операцию |
| PUT | `/transactions/:id` | Изменить операцию по ID |
| DELETE | `/transactions/:id` | Удалить операцию по ID |

### Фильтрация операций

Для запроса `GET /transactions` доступны параметры:

- `category_id` — идентификатор категории;
- `type` — тип категории: `income` или `expense`;
- `from` — начальная дата периода;
- `to` — конечная дата периода.

Даты указываются в формате `ГГГГ-ММ-ДД`.

Пример:

```text
http://localhost:3001/transactions?type=expense&from=2026-01-01&to=2026-12-31
```

Фильтрация выполняется непосредственно в SQL с помощью `WHERE` и `JOIN`.

## Обработка ошибок

- **400 Bad Request** — переданы некорректные данные.
- **404 Not Found** — операция не найдена или маршрут не существует.
- **500 Internal Server Error** — произошла внутренняя ошибка сервера или базы данных.

Ошибки возвращаются в формате JSON с полем `error`.

## Примечание

Папки `node_modules` и файл базы данных `database.sqlite` не нужно добавлять в Git. Они создаются локально при установке зависимостей и запуске сервера.

## Проверка API

Backend был запущен локально командой `npm start`. Проверка выполнена с помощью `curl` без использования frontend.

Все шесть основных маршрутов протестированы успешно.

### 1. GET /categories — получение категорий

**Запрос:**
```bash
curl -i http://localhost:3001/categories
```

**Результат:**
```http
HTTP/1.1 200 OK
```

```json
[
  {"id":1,"name":"Food","type":"expense"},
  {"id":2,"name":"Salary","type":"income"},
  {"id":3,"name":"Entertainment","type":"expense"}
]
```

### 2. POST /categories — создание категории

**Запрос:**
```bash
curl -i -X POST http://localhost:3001/categories \
  -H "Content-Type: application/json" \
  -d '{"name":"Transport","type":"expense"}'
```

**Результат:**
```http
HTTP/1.1 201 Created
```

```json
{"id":4,"name":"Transport","type":"expense"}
```

### 3. GET /transactions — получение транзакций

**Запрос:**
```bash
curl -i http://localhost:3001/transactions
```

**Результат после создания тестовой транзакции:**
```http
HTTP/1.1 200 OK
```

```json
[
  {
    "id":1,
    "amount":1500,
    "category_id":1,
    "date":"2026-12-03",
    "comment":"Test purchase",
    "category_name":"Food",
    "type":"expense"
  }
]
```

### 4. POST /transactions — создание транзакции

**Запрос:**
```bash
curl -i -X POST http://localhost:3001/transactions \
  -H "Content-Type: application/json" \
  -d '{"amount":1500,"category_id":1,"date":"2026-12-03","comment":"Test purchase"}'
```

**Результат:**
```http
HTTP/1.1 201 Created
```

```json
{
  "id":1,
  "amount":1500,
  "category_id":1,
  "date":"2026-12-03",
  "comment":"Test purchase",
  "category_name":"Food",
  "type":"expense"
}
```

### 5. PUT /transactions/:id — изменение транзакции

**Запрос:**
```bash
curl -i -X PUT http://localhost:3001/transactions/1 \
  -H "Content-Type: application/json" \
  -d '{"amount":2000,"category_id":1,"date":"2026-12-03","comment":"Updated purchase"}'
```

**Результат:**
```http
HTTP/1.1 200 OK
```

```json
{
  "id":1,
  "amount":2000,
  "category_id":1,
  "date":"2026-12-03",
  "comment":"Updated purchase",
  "category_name":"Food",
  "type":"expense"
}
```

### 6. DELETE /transactions/:id — удаление транзакции

**Запрос:**
```bash
curl -i -X DELETE http://localhost:3001/transactions/1
```

**Результат:**
```http
HTTP/1.1 200 OK
```

```json
{"message":"Transaction deleted successfully"}
```

### Дополнительные проверки

Также протестированы:

- Фильтрация транзакций по категории (`category_id`).
- Фильтрация по типу операции (`type`).
- Фильтрация по диапазону дат (`from`, `to`).
- Отклонение отрицательной суммы — `400 Bad Request`.
- Отклонение несуществующей категории — `400 Bad Request`.
- Обработка отсутствующей транзакции при PUT и DELETE — `404 Not Found`.

**Итог:** все шесть основных API-маршрутов проверены, успешные ответы получены. Ошибочные запросы также обработаны корректно.