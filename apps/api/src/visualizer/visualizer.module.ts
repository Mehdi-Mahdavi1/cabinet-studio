import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GeminiModule } from '../gemini/gemini.module.js';
import { Visualization } from './visualization.entity.js';
import { VisualizerController } from './visualizer.controller.js';
import { VisualizerService } from './visualizer.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Visualization]), GeminiModule],
  controllers: [VisualizerController],
  providers: [VisualizerService],
})
export class VisualizerModule {}
