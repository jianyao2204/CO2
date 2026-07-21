import { Controller, Get, Param, Req } from '@nestjs/common';
import type { Request } from 'express';
import { BuildingService } from './building.service';
import type {
  BuildingListResponse,
  BuildingOptionListResponse,
  BuildingOverview,
  FloorListResponse,
  SensorListResponse,
  SensorDetail,
} from '@shared/api.interface';

@Controller('api')
export class BuildingController {
  constructor(private readonly buildingService: BuildingService) {}

  @Get('buildings/all')
  async listAllBuildings(): Promise<BuildingOptionListResponse> {
    return this.buildingService.listAllBuildings();
  }

  @Get('buildings')
  async listBuildings(@Req() req: Request): Promise<BuildingListResponse> {
    const { userId } = req.userContext;
    return this.buildingService.listBuildings(userId);
  }

  @Get('buildings/:id')
  async getBuilding(@Param('id') id: string): Promise<BuildingOverview> {
    return this.buildingService.getBuilding(id);
  }

  @Get('buildings/:id/floors')
  async getFloors(@Param('id') id: string): Promise<FloorListResponse> {
    return this.buildingService.getFloors(id);
  }

  @Get('areas/:id/sensors')
  async getAreaSensors(
    @Param('id') id: string,
  ): Promise<SensorListResponse> {
    return this.buildingService.getAreaSensors(id);
  }

  @Get('sensors/:id')
  async getSensor(@Param('id') id: string): Promise<SensorDetail> {
    return this.buildingService.getSensor(id);
  }
}
