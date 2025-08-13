#!/bin/sh
set -e

# Run database migrations from the backend workspace
npm exec -w backend sequelize-cli db:migrate

# Optionally run seeds once (set SEED_DB=true to enable)
if [ "${SEED_DB:-}" = "true" ]; then
	set +e
	npm exec -w backend sequelize-cli db:seed:all
	set -e
fi

# Exec the passed command (defaults to starting the server)
exec "$@"
