import { Injectable, Inject, Logger } from '@nestjs/common';
import { CapabilityService } from '@lark-apaas/fullstack-nestjs-core';
import type {
  AlarmFeishuNotifyOneInput,
  AlarmFeishuNotifyOneOutput,
} from '@shared/plugin-types';

const PLUGIN_INSTANCE_ID = 'alarm_feishu_notify_1';
const ACTION_KEY = 'send_feishu_message';

export interface AlarmNotifyParams {
  building: string;
  monitoringPoint: string;
  indicator: string;
  actualValue: string;
  triggerTime: string;
  receiverUserIds: string[];
  detailUrl: string;
}

@Injectable()
export class AlarmNotifyService {
  private readonly logger = new Logger(AlarmNotifyService.name);

  constructor(
    @Inject() private readonly capabilityService: CapabilityService,
  ) {}

  async notify(params: AlarmNotifyParams): Promise<boolean> {
    if (params.receiverUserIds.length === 0) {
      this.logger.log('No recipients for alarm notify, skip');
      return false;
    }

    const input: AlarmFeishuNotifyOneInput = {
      alarm_building: params.building,
      alarm_monitoring_point: params.monitoringPoint,
      alarm_indicator: params.indicator,
      alarm_actual_value: params.actualValue,
      alarm_trigger_time: params.triggerTime,
      receiver_user_ids: params.receiverUserIds,
      alarm_detail_url: params.detailUrl,
    };

    try {
      const output = (await this.capabilityService
        .load(PLUGIN_INSTANCE_ID)
        .call(ACTION_KEY, input)) as AlarmFeishuNotifyOneOutput;
      return Boolean(output?.success);
    } catch (error) {
      this.logger.error(
        `alarm feishu notify failed ${JSON.stringify({
          pluginInstanceId: PLUGIN_INSTANCE_ID,
          actionKey: ACTION_KEY,
          outputMode: 'unary',
          inputKeys: Object.keys(input),
          error: error instanceof Error ? error.message : 'Unknown error',
        })}`,
      );
      return false;
    }
  }
}
