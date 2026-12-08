import { INestApplication } from '@nestjs/common';

const frontendOrigin = 'http://localhost:5173';

export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api');
  app.enableCors({ origin: frontendOrigin });
}
