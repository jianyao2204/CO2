import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Req,
} from '@nestjs/common';
import { NeedLogin } from '@lark-apaas/fullstack-nestjs-core';
import type { Request } from 'express';
import type {
  AlarmListResponse,
  AlarmDetail,
  HandleAlarmRequest,
  HandleAlarmResponse,
  CreateAlarmRequest,
  CreateAlarmResponse,
} from '@shared/api.interface';

import { AlarmService } from './alarm.service';

@Controller('api/alarms')
export class AlarmController {
  constructor(private readonly alarmService: AlarmService) {}

  @Get()
  async listPending(): Promise<AlarmListResponse> {
    return this.alarmService.listPending();
  }

  @Get(':id')
  async getAlarm(@Param('id') id: string): Promise<AlarmDetail> {
    return this.alarmService.getAlarm(id);
  }

  @NeedLogin()
  @Post(':id/handle')
  async handleAlarm(
    @Param('id') id: string,
    @Body() dto: HandleAlarmRequest,
    @Req() req: Request,
  ): Promise<HandleAlarmResponse> {
    const { userId } = req.userContext;
    return this.alarmService.handleAlarm(id, userId, dto);
  }

  @NeedLogin()
  @Post()
  async createAlarm(
    @Body() dto: CreateAlarmRequest,
    @Req() req: Request,
  ): Promise<CreateAlarmResponse> {
    const baseUrl = `https://${req.hostname}${process.env.CLIENT_BASE_PATH ?? ''}`;
    return this.alarmService.createAlarm(dto, baseUrl);
  }
}
