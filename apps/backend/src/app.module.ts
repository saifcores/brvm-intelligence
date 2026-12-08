import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { z } from 'zod';
import { HealthModule } from './health/health.module.js';
import { MarketModule } from './market/market.module.js';

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  BACKEND_PORT: z.coerce.number().default(8080),
  FRONTEND_ORIGIN: z.string().url().default('http://localhost:5173'),
});

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
      validationSchema: envSchema,
    }),
    ThrottlerModule.forRoot({
      throttlers: [{ name: 'default', ttl: 60_000, limit: 100 }],
    }),
    HealthModule,
    MarketModule,
  ],
})
export class AppModule {}


