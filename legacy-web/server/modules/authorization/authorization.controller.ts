import {
  Controller,
  Get,
  Post,
  Delete,
  Patch,
  Body,
  Param,
} from '@nestjs/common';
import { NeedLogin, CanRole } from '@lark-apaas/fullstack-nestjs-core';

import type {
  AuthorizationItem,
  AuthorizationListResponse,
  CreateAuthorizationRequest,
  DeleteAuthorizationResponse,
  UpdatePushRequest,
  UpdatePushResponse,
} from '@shared/api.interface';

import { AuthorizationService } from './authorization.service';

@Controller('api/authorizations')
export class AuthorizationController {
  constructor(private readonly authorizationService: AuthorizationService) {}

  @Get()
  async listAuthorizations(): Promise<AuthorizationListResponse> {
    return this.authorizationService.listAuthorizations();
  }

  @NeedLogin()
  @CanRole(['admin'])
  @Post()
  async createAuthorization(
    @Body() dto: CreateAuthorizationRequest,
  ): Promise<AuthorizationItem> {
    return this.authorizationService.createAuthorization(dto);
  }

  @NeedLogin()
  @CanRole(['admin'])
  @Delete(':id')
  async deleteAuthorization(
    @Param('id') id: string,
  ): Promise<DeleteAuthorizationResponse> {
    return this.authorizationService.deleteAuthorization(id);
  }

  @NeedLogin()
  @CanRole(['admin'])
  @Patch(':id/push')
  async updatePush(
    @Param('id') id: string,
    @Body() dto: UpdatePushRequest,
  ): Promise<UpdatePushResponse> {
    return this.authorizationService.updatePush(id, dto);
  }
}
