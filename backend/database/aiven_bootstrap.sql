-- Run once on Aiven (connected to defaultdb) if you want a dedicated database:
-- CREATE DATABASE stockroute;
-- Then set DB_DATABASE=stockroute in .env and migrate.
SELECT current_database() AS db, current_user AS user;
