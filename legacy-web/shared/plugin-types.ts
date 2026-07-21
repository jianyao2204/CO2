// ---- plugin:alarm_feishu_notify_1 ----
// ============================================================
// 插件 alarm_feishu_notify_1 (报警飞书消息推送) 的类型定义
// 由 get_plugin_ai_json 自动生成
// ============================================================

export interface AlarmFeishuNotifyOneInput {
  /** 报警指标名称 */
  alarm_indicator: string;
  /** 报警指标实测值 */
  alarm_actual_value: string;
  /** 报警触发时间 */
  alarm_trigger_time: string;
  /** 接收人用户ID列表 */
  receiver_user_ids: string[];
  /** 报警详情页跳转链接 */
  alarm_detail_url: string;
  /** 报警楼栋名称 */
  alarm_building: string;
  /** 报警监测点位置 */
  alarm_monitoring_point: string;
}

/**
 * capabilityClient.load('alarm_feishu_notify_1').call<AlarmFeishuNotifyOneOutput>('send_feishu_message', input)
 * 直接返回此类型，无 .data 包装，直接解构使用：
 * const { success } = result;
 */
export interface AlarmFeishuNotifyOneOutput {
  /** [object Object] */
  success: boolean;
}
// ---- end:alarm_feishu_notify_1 ----