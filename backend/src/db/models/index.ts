import { Sequelize } from 'sequelize';

import { initModels } from './associations';
import { env } from '../../config/env';
import { logger } from '../../lib/logger';

export const sequelize = new Sequelize(env.DATABASE_URL, {
  dialect: 'postgres',
  logging: (msg) => logger.debug({ sql: msg }),
});

export async function connectToDatabase(): Promise<void> {
  try {
    await sequelize.authenticate();
    initModels(sequelize);
    logger.info('Database connection has been established successfully.');
  } catch (error) {
    logger.error({ err: error }, 'Unable to connect to the database');
    process.exit(1);
  }
}
