import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { BooksModule } from './books/books.module.js';
import { RestaurantsModule } from './restaurants/restaurants.module.js';

@Module({
  imports: [BooksModule, RestaurantsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}