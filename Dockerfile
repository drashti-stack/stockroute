# ===== Build React UI =====
FROM node:22-bookworm AS frontend
WORKDIR /src
COPY frontend/package.json frontend/package-lock.json ./frontend/
RUN cd frontend && npm ci
COPY frontend ./frontend
# Vite writes into ../backend/public/spa — create path
RUN mkdir -p backend/public
ENV VITE_API_URL=/api
RUN cd frontend && npm run build

# ===== Laravel API + UI =====
FROM php:8.4-cli-bookworm

RUN apt-get update && apt-get install -y --no-install-recommends \
    git unzip libpq-dev libzip-dev \
 && docker-php-ext-install pdo_pgsql pcntl zip opcache \
 && echo 'opcache.enable_cli=1' > /usr/local/etc/php/conf.d/opcache-cli.ini \
 && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

COPY backend/composer.json backend/composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist

COPY backend/ ./
COPY --from=frontend /src/backend/public/spa ./public/spa

RUN composer dump-autoload --optimize \
 && mkdir -p storage/framework/{cache,sessions,views} storage/logs bootstrap/cache \
 && chmod -R 775 storage bootstrap/cache \
 && php artisan package:discover --ansi || true

ENV APP_ENV=production
ENV APP_DEBUG=false
# Let `artisan serve` handle several requests at once; with one worker the SPA's
# parallel API calls queue behind each other and pages hang on "Loading…".
ENV PHP_CLI_SERVER_WORKERS=4
# Keep the connection to the remote Postgres open between requests
ENV DB_PERSISTENT=true
EXPOSE 8000

# Run migrations, cache config/routes (env vars are read here at startup), then serve
CMD ["bash", "-lc", "php artisan migrate --force && php artisan db:seed --force && php artisan config:cache && php artisan route:cache && php artisan serve --host=0.0.0.0 --port=${PORT:-8000}"]
