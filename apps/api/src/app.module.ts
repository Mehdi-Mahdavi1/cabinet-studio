import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module.js';
import { ProjectsModule } from './projects/projects.module.js';
import { VisualizerModule } from './visualizer/visualizer.module.js';
import { StorageModule } from './storage/storage.module.js';
import { User } from './auth/user.entity.js';
import { Project } from './projects/project.entity.js';
import { Visualization } from './visualizer/visualization.entity.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 60 }]),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.getOrThrow<string>('DATABASE_URL'),
        entities: [User, Project, Visualization],
        // Dev convenience. Switch to migrations before production.
        synchronize: config.get('NODE_ENV') !== 'production',
      }),
    }),
    StorageModule,
    AuthModule,
    ProjectsModule,
    VisualizerModule,
  ],
})
export class AppModule {}
