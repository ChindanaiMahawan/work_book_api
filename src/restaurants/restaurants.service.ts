import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { QueryRestaurantDto, RegionQueryDto } from './restaurant.schema.js';

@Injectable()
export class RestaurantsService {
  constructor(private readonly prisma: PrismaService) {}

  // ประกอบเงื่อนไขค้นหาเฉพาะตัวเลือกที่ส่งมา
  private buildWhere({ province, foodType, q, michelinOnly }: QueryRestaurantDto) {
    return {
      ...(province ? { district: { province: { name: province } } } : {}),
      ...(foodType ? { foodTypes: { some: { foodType: { name: foodType } } } } : {}),
      ...(q ? { nameTh: { startsWith: q } } : {}),
      ...(michelinOnly ? { michelinAwards: { some: {} } } : {}),
    };
  }

  async findAll(query: QueryRestaurantDto) {
    const { page, limit } = query;
    const where = this.buildWhere(query);

    const total = await this.prisma.restaurant.count({ where });
    const totalPages = Math.ceil(total / limit);
    const data = page > totalPages ? [] : await this.prisma.restaurant.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { id: 'asc' },
      select: {
        id: true,
        nameTh: true,
        nameEn: true,
        district: { select: { name: true, province: { select: { name: true } } } },
        foodTypes: { select: { foodType: { select: { name: true } } } },
        _count: { select: { michelinAwards: true } },
      },
    });

    return {
      data: data.map((r) => ({
        id: r.id,
        nameTh: r.nameTh,
        nameEn: r.nameEn,
        district: r.district.name,
        province: r.district.province.name,
        foodTypes: r.foodTypes.map((f) => f.foodType.name),
        michelinCount: r._count.michelinAwards,
      })),
      meta: { page, limit, total, totalPages },
    };
  }

  // ข้อ 6.2: ร้านในภาคที่ระบุ
  async findByRegion(region: string, { page, limit, foodType }: RegionQueryDto) {
    const where = {
      district: { province: { region: { name: region } } },
      ...(foodType ? { foodTypes: { some: { foodType: { name: foodType } } } } : {}),
    };

    const total = await this.prisma.restaurant.count({ where });
    const totalPages = Math.ceil(total / limit);
    const rows = page > totalPages ? [] : await this.prisma.restaurant.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { id: 'asc' },
      select: {
        id: true,
        nameTh: true,
        nameEn: true,
        district: { select: { name: true, province: { select: { name: true } } } },
        foodTypes: { select: { foodType: { select: { name: true } } } },
      },
    });

    return {
      data: rows.map((r) => ({
        id: r.id,
        nameTh: r.nameTh,
        nameEn: r.nameEn,
        district: r.district.name,
        province: r.district.province.name,
        foodTypes: r.foodTypes.map((f) => f.foodType.name),
      })),
      meta: { page, limit, total, totalPages },
    };
  }

  // ข้อ 6.3: จำนวนร้านต่อจังหวัด นับจาก _count ของอำเภอ ไม่ดึงแถวร้านมา
  async provinceSummary() {
    const provinces = await this.prisma.province.findMany({
      select: {
        name: true,
        districts: { select: { _count: { select: { restaurants: true } } } },
      },
    });

    return provinces
      .map((p) => ({
        province: p.name,
        restaurantCount: p.districts.reduce((sum, d) => sum + d._count.restaurants, 0),
      }))
      .sort((a, b) => b.restaurantCount - a.restaurantCount);
  }

  // ข้อ 6.4: เฉพาะร้านที่เคยได้รางวัล พร้อมปีและระดับ
  async findMichelin() {
    const rows = await this.prisma.restaurant.findMany({
      where: { michelinAwards: { some: {} } },
      orderBy: { id: 'asc' },
      select: {
        id: true,
        nameTh: true,
        nameEn: true,
        michelinAwards: {
          select: { year: true, level: true },
          orderBy: { year: 'asc' },
        },
      },
    });
    return { data: rows, total: rows.length };
  }

  async findOne(id: number) {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id },
      include: {
        district: {
          select: {
            name: true,
            province: { select: { name: true, region: { select: { name: true } } } },
          },
        },
      },
    });

    if (!restaurant) throw new NotFoundException(`ไม่พบร้านอาหารรหัส ${id}`);

    const { district, ...rest } = restaurant;
    return {
      ...rest,
      district: district.name,
      province: district.province.name,
      region: district.province.region.name,
    };
  }

  async searchOrm(keyword: string) {
    return this.prisma.restaurant.findMany({
      where: { nameTh: { contains: keyword } },
      select: { id: true, nameTh: true },
      orderBy: { id: 'asc' },
      take: 20,
    });
  }
}
