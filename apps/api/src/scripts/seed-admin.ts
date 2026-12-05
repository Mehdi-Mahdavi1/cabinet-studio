import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module.js';
import { AuthService } from '../auth/auth.service.js';

async function run() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 8) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD (min 8 chars) are required.');
  }
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error'] });
  await app.get(AuthService).createAdmin(email, password);
  console.log(`Admin ready: ${email}`);
  await app.close();
}
run();
