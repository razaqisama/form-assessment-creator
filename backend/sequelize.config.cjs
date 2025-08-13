require('dotenv').config();

/** @type {import('sequelize-cli').SeederConfig | import('sequelize-cli').MigrationOptions} */
const common = {
  dialect: 'postgres',
  use_env_variable: 'DATABASE_URL',
  dialectOptions: {},
};

module.exports = {
  development: { ...common },
  test: { ...common },
  production: { ...common },
};
