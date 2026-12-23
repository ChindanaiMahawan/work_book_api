import { Controller, Get, Param, Query } from '@nestjs/common';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { RestaurantsService } from './restaurants.service.js';
import {
  QueryRestaurantSchema,
  RestaurantIdParamSchema,
  type QueryRestaurantDto,
  type RestaurantIdParamDto,
} from './restaurant.schema.js';

@Controller({ path: 'restaurants', version: '1' })
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @Get()
  findAll(
    @Query(new ZodValidationPipe(QueryRestaurantSchema)) query: QueryRestaurantDto,
  ) {
    return this.restaurantsService.findAll(query);
  }

  // ต้องอยู่ก่อน ':id' ไม่เช่นนั้นคำว่า michelin จะถูกอ่านเป็นรหัสร้านแล้วได้ 400
  @Get('michelin')
  findMichelin() {
    return this.restaurantsService.findMichelin();
  }

  @Get(':id')
  findOne(
    @Param(new ZodValidationPipe(RestaurantIdParamSchema)) { id }: RestaurantIdParamDto,
  ) {
    return this.restaurantsService.findOne(id);
  }
}
