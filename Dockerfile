FROM --platform=linux/amd64 node:22.14.0-alpine3.21

WORKDIR /app

COPY . .

COPY .env .env

ENV APP_ENV .env

CMD ["sh", "-c", "sleep 1; npm run migrate:latest; sleep 1; npm run seed:run; node index.js"]
