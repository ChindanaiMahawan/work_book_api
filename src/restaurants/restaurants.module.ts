import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { AreasController } from './areas_restaurants.js';
import { RestaurantsController } from './restaurants.controller.js';
import { RestaurantsService } from './restaurants.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [RestaurantsController, AreasController],
  providers: [RestaurantsService],
})
export class RestaurantsModule {}
