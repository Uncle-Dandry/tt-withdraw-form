# Withdraw USDT Form

Реализация формы согласно `docs/TERMS_OF_REFERENCE.md`.

## Стек

- Next.js 16
- TypeScript
- React Hook Form + Zod
- TanStack Query
- Axios
- Tailwind CSS
- Vitest + Testing Library + MSW
- Playwright (E2E)

## Фичи

- Страница `Withdraw` с обязательными полями:
  - `amount` (`> 0`)
  - `destination` (`0x...`) предполагаем, что используется одна из сетей Ethereum
  - `confirm` (checkbox)
- Кнопка submit активна только при валидной форме и блокируется во время запроса
- API-интеграция (сделана моком на next.js routes):
  - `POST /v1/withdrawals`
  - `GET /v1/withdrawals/{id}`
- Для работы с запросами и состояниями используется TanStack Query
- При создании заявки отправляется `idempotency_key`
- `409 Conflict` показывается понятным текстом
- Для сетевых ошибок и `5xx` включен retry
- Состояния UI: `idle / loading / success / error`
- Защита от двойного submit
- История последних заявок на фронте (до 20, новые сверху, хранится в упрощенной форме)
- Восстановление последней заявки после reload (TTL 5 минут из localStorage)

## Упрощения

- Один пользователь
- Одна валюта: `USDT`
- Логика ориентирована на Ethereum-подобный сценарий:
  - `destination` валидируется как адрес с префиксом `0x`
- Реальная Web3/on-chain интеграция не требуется (используется локальный mock API), amount отправляется без преобразования в BigInt
- Без полноценной auth-системы

## Архитектура

- `app/` — роутинг Next.js и mock API route handlers
- `src/entities/withdrawal` — доменные типы и API-функции
- `src/features/create-withdrawal` — модель формы, UI, persistence, история
- `src/shared` — общий API-клиент и UI-примитивы

Кастомные `Input`, `NumberInput`, `Checkbox` сделаны на базе библиотеки `shadcn/ui` и упрощены под задачу.

## Безопасность

- Рекомендуемый прод-подход:
  - `HttpOnly + Secure + SameSite` cookies
  - CSRF-токен для защиты от одноименных атак

## Переменные окружения

При необходимости можно скопировать `.env.example` в `.env.local` и добавить свою API, если она соответствует заявленной схеме:

```env
NEXT_PUBLIC_API_BASE_URL=
```

Пустое значение по умолчанию означает same-origin запросы (на нем работавют встроенные мок- route handlers в этом проекте).

## Локальный запуск

```bash
pnpm install
pnpm dev
```

Открыть: `http://localhost:3000`.

## Скрипты

```bash
pnpm dev
pnpm build
pnpm start
pnpm lint

pnpm test
pnpm test:watch
pnpm test:e2e
pnpm test:e2e:ui
```

## Тестирование

### Unit/Integration (Vitest)

Реализованы 3 обязательных теста из ТЗ:

1. Happy-path submit
2. Ошибка API (`409`)
3. Защита от двойного submit

Запуск:

```bash
pnpm test
```

### E2E (Playwright)

Реализован дополнительный E2E сценарий:

- отправка заявки через UI
- проверка появления в истории
- reload страницы и проверка восстановления

Запуск:

```bash
pnpm test:e2e
```

## Ручная проверка

1. Заполнить валидную форму (`amount`, `destination` с `0x`, включенный `confirm`)
2. Убедиться, что во время запроса submit заблокирован
3. Убедиться, что заявка появляется в истории
4. Смоделировать `409` и проверить понятный текст ошибки
5. Перезагрузить страницу и проверить восстановление последней заявки в течение 5 минут
