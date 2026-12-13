# Сравнение видеокарт

Учебное Next.js-приложение для каталога и сравнения видеокарт. Записи хранятся в PostgreSQL через Prisma.

Развёрнутое приложение: https://gpu-compare-psi.vercel.app/ (доступ только после входа в Vercel, авторизации в самом приложении нет). Результаты проверок записаны в PLAN.md.

## Требования

- Node.js 20+
- Docker Desktop с Compose
- PostgreSQL для приложения (локально поднимается через Compose)

## Запуск

1. Скопируйте .env.example в .env.
2. Убедитесь, что DATABASE_URL и TEST_DATABASE_URL указывают на локальную базу из Compose.
3. Установите зависимости: npm install. Если установка обрывается с ошибкой ECONNRESET, повторите команду: Prisma скачивает движок отдельно.
4. Запустите PostgreSQL: npm run db:up.
5. Примените миграции и заполните каталог: npm run db:migrate, затем npm run db:seed.
6. Запустите приложение: npm run dev, откройте http://localhost:3000.

## Проверки

- npm test — автотесты проверки ввода и расчёта сравнения, база не нужна.
- npm run test:db — автотесты создания, просмотра и изменения записей. Нужна запущенная база (npm run db:up). Тесты сами применяют миграции и работают в отдельной схеме test из TEST_DATABASE_URL; каталог приложения в схеме public не меняется.
- npm run typecheck — проверка TypeScript.
- npm run build — production-сборка.

## Сценарии MVP

- Добавление видеокарты с проверкой на сервере.
- Поиск по названию, фильтр по производителю, минимальной памяти и максимальному TDP.
- Сравнение от одной до шести карт; лидер равен 100%, остальные показываются пропорционально индексу силы.
- Изменение записи через каталог; данные читаются из PostgreSQL после обновления страницы.

## Cursor MCP (PostgreSQL только для чтения)

В проекте есть конфигурация .cursor/mcp.json и SQL для отдельной роли в prisma/mcp-readonly.sql. MCP не изменяет данные; приложение подключается к БД под отдельной ролью gpu.

1. После запуска базы и миграций создайте роль (PowerShell):

   ```powershell
   Get-Content prisma/mcp-readonly.sql | docker compose exec -T db psql -U gpu -d gpus
   ```

2. Задайте пароль роли. Команда спросит его интерактивно:

   ```powershell
   docker compose exec db psql -U gpu -d gpus -c "\password gpu_mcp_reader"
   ```

3. Скопируйте .env.mcp.example в .env.mcp и впишите тот же пароль. Файл .env.mcp игнорируется Git.
4. Откройте папку проекта в Cursor, перезапустите MCP-сервер и прочитайте строку из Gpu по ID.

### Windows: сервер сразу закрывается (Connection closed)

В пакете версии 0.4.0 для Windows нет файла libwinpthread-1.dll, поэтому сервер не запускается. Файл есть в Git for Windows. После первой попытки подключения, когда npx уже скачал пакет, выполните в обычном PowerShell и перезапустите MCP-сервер в Cursor:

```powershell
$git = Split-Path (Split-Path (Get-Command git).Source)
Get-Item "$env:LOCALAPPDATA\npm-cache\_npx\*\node_modules\@futuretea\postgres-mcp-server-windows-amd64\bin" |
  ForEach-Object { Copy-Item "$git\ucrt64\bin\libwinpthread-1.dll" $_.FullName }
```

После очистки кэша npx файл нужно скопировать снова.

## Развёртывание (Vercel и Neon)

Для развёрнутого приложения нужна отдельная учебная база, не локальная.

1. Создайте проект PostgreSQL в Neon. Понадобятся две строки подключения: прямая (direct) для миграций и с пулом (pooled) для приложения.
2. Скопируйте .env.neon.example в .env.neon и впишите прямую строку. Файл игнорируется Git.
3. Примените миграции и заполните каталог:

   ```powershell
   npm run db:deploy
   npm run db:deploy:seed
   ```

4. Импортируйте репозиторий в Vercel и до первого развёртывания добавьте переменную DATABASE_URL со строкой с пулом. Допишите в конец строки &connect_timeout=15: первое соединение с Neon может занять больше 5 секунд, которые Prisma ждёт по умолчанию.
5. В приложении нет авторизации, поэтому ограничьте доступ: Settings → Deployment Protection → Vercel Authentication → All Deployments. Standard Protection основной адрес не закрывает. Проверьте адрес в окне инкогнито: должен открыться вход Vercel.

Файлы .env, .env.mcp, .env.neon, node_modules и файлы сборки не добавляйте в Git.
