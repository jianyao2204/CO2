import { Module } from '@nestjs/common';

import { AlarmNotifyService } from './alarm-notify.service';
import { AlarmService } from './alarm.service';
import { AlarmController } from './alarm.controller';

@Module({
  providers: [AlarmNotifyService, AlarmService],
  controllers: [AlarmController],
  exports: [AlarmNotifyService, AlarmService],
})
export class AlarmModule {}
