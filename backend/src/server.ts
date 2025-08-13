import { createApp } from './app';
import { env } from './config/env';
import { connectToDatabase } from './db/models';
import { logger } from './lib/logger';

async function main() {
  await connectToDatabase();
  const app = createApp();
  const port = Number(env.PORT);
  app.listen(port, () => {
    logger.info({ port }, 'Server listening');
  });
}

main().catch((err) => {
  logger.error({ err }, 'Fatal startup error');
  process.exit(1);
});
