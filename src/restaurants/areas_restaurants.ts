import { Controller, Get, Param, Query } from '@nestjs/common';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { RegionQuerySchema, type RegionQueryDto } from './restaurant.schema.js';
import { RestaurantsService } from './restaurants.service.js';

@Controller({ version: '1' })
export class AreasController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @Get('regions/:name/restaurants')
  byRegion(
    @Param('name') name: string,
    @Query(new ZodValidationPipe(RegionQuerySchema)) query: RegionQueryDto,
  ) {
    return this.restaurantsService.findByRegion(name, query);
  }

  @Get('provinces/summary')
  provinceSummary() {
    return this.restaurantsService.provinceSummary();
  }
}