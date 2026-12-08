import {
  INestApplication,
  StandardSchemaValidationPipe,
} from '@nestjs/common';

const DEFAULT_FRONTEND_ORIGIN = 'http://localhost:5173';

export function resolveFrontendOrigin(
  env: NodeJS.ProcessEnv = process.env,
): string {
  const configured = env.FRONTEND_ORIGIN?.trim();
  return configured && configured.length > 0
    ? configured
    : DEFAULT_FRONTEND_ORIGIN;
}

export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api');
  app.enableCors({ origin: resolveFrontendOrigin() });
  app.useGlobalPipes(new StandardSchemaValidationPipe());
}
