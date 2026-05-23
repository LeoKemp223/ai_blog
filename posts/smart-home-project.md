## 项目背景

学了很多理论知识，是时候做一个完整的项目了。本文将带你从零开始，用STM32搭建一个智能家居控制系统。这个项目涵盖了嵌入式开发的核心技能点：

- GPIO、USART、I2C、SPI、ADC、定时器
- 传感器数据采集与处理
- WiFi通信与远程控制
- FreeRTOS多任务管理
- 通信协议设计

## 需求分析

### 功能需求

1. **环境监测** — 温湿度、光照强度实时采集
2. **设备控制** — 继电器控制灯光、风扇等设备
3. **远程控制** — 通过WiFi实现手机APP远程操控
4. **定时任务** — 定时开关设备
5. **数据显示** — OLED屏幕显示传感器数据

### 系统架构

```
传感器层             控制层              通信层           应用层
┌─────────┐     ┌───────────┐     ┌──────────┐    ┌──────────┐
│ DHT11   │────→│           │     │          │    │          │
│ BH1750  │────→│  STM32    │────→│  ESP8266 │───→│  手机APP │
│ 人体传感器│────→│  (主控)   │     │  (WiFi)  │    │  Web页面  │
└─────────┘     │           │←────│          │←───│          │
                │           │     └──────────┘    └──────────┘
                │           │
┌─────────┐     │           │
│ 继电器x4│←────│           │
│ OLED    │←────│           │
│ 蜂鸣器  │←────└───────────┘
```

## 硬件选型

| 模块 | 型号 | 接口 | 功能 |
|------|------|------|------|
| 主控 | STM32F103C8T6 | — | 系统核心 |
| 温湿度 | DHT11 | GPIO | 温湿度采集 |
| 光照 | BH1750 | I2C | 环境光照检测 |
| WiFi | ESP-01S | UART | 网络通信 |
| 显示 | SSD1306 OLED | I2C | 0.96寸显示屏 |
| 控制 | 4路继电器模块 | GPIO | 控制外部设备 |
| 人体 | HC-SR501 | GPIO | 人体存在检测 |

## 软件架构

### FreeRTOS任务划分

```c
// 任务1：传感器数据采集（优先级3）
void vSensorTask(void *p)
{
    SensorData data;
    while(1) {
        data.temperature = dht11_read_temp();
        data.humidity = dht11_read_humi();
        data.light = bh1750_read();
        data.presence = hc_sr501_read();

        // 发送到消息队列
        xQueueSend(xSensorQueue, &data, pdMS_TO_TICKS(100));

        vTaskDelay(pdMS_TO_TICKS(2000));  // 2秒采集一次
    }
}

// 任务2：显示更新（优先级1）
void vDisplayTask(void *p)
{
    SensorData data;
    char line[32];

    while(1) {
        if (xQueueReceive(xSensorQueue, &data, pdMS_TO_TICKS(1000))) {
            oled_clear();

            snprintf(line, sizeof(line), "Temp: %.1f C", data.temperature);
            oled_show_string(0, 0, line);

            snprintf(line, sizeof(line), "Humi: %.1f %%", data.humidity);
            oled_show_string(0, 16, line);

            snprintf(line, sizeof(line), "Light: %d lux", data.light);
            oled_show_string(0, 32, line);

            oled_refresh();
        }
    }
}

// 任务3：WiFi通信（优先级4）
void vWifiTask(void *p)
{
    SensorData data;
    char cmd[64];

    wifi_init();
    wifi_connect("SmartHome", "12345678");
    mqtt_connect();

    while(1) {
        // 上报传感器数据
        if (xQueueReceive(xSensorQueue, &data, 0)) {
            publish_sensor_data(&data);
        }

        // 接收控制命令
        if (mqtt_receive(cmd, sizeof(cmd), 100)) {
            process_command(cmd);
        }
    }
}

// 任务4：定时控制（优先级2）
void vTimerTask(void *p)
{
    while(1) {
        check_scheduled_tasks();  // 检查定时任务
        vTaskDelay(pdMS_TO_TICKS(1000));
    }
}
```

## 通信协议设计

### 下发控制命令（APP → STM32）

```json
{
    "cmd": "ctrl",
    "device": "light",
    "action": "on",
    "value": 1
}
```

### 上报传感器数据（STM32 → APP）

```json
{
    "cmd": "report",
    "temp": 25.6,
    "humi": 65.3,
    "light": 320,
    "presence": true,
    "devices": {
        "light": true,
        "fan": false,
        "curtain": true
    },
    "timestamp": 1716566400
}
```

### 协议解析实现

```c
#include "cJSON.h"  // 轻量级JSON解析库

void process_command(const char *json_str)
{
    cJSON *root = cJSON_Parse(json_str);
    if (!root) return;

    cJSON *cmd = cJSON_GetObjectItem(root, "cmd");

    if (strcmp(cmd->valuestring, "ctrl") == 0) {
        cJSON *device = cJSON_GetObjectItem(root, "device");
        cJSON *action = cJSON_GetObjectItem(root, "action");
        cJSON *value = cJSON_GetObjectItem(root, "value");

        if (strcmp(device->valuestring, "light") == 0) {
            relay_set(RELAY_LIGHT, value->valueint);
        } else if (strcmp(device->valuestring, "fan") == 0) {
            relay_set(RELAY_FAN, value->valueint);
        }
    }

    cJSON_Delete(root);
}
```

## 智能联动逻辑

```c
void auto_control(SensorData *data)
{
    // 光照低于阈值且有人 → 开灯
    if (data->light < 50 && data->presence) {
        relay_set(RELAY_LIGHT, 1);
    }
    // 无人 → 关灯
    else if (!data->presence) {
        relay_set(RELAY_LIGHT, 0);
    }

    // 温度高于28度且有人 → 开风扇
    if (data->temperature > 28.0 && data->presence) {
        relay_set(RELAY_FAN, 1);
    }
    // 温度低于25度 → 关风扇
    else if (data->temperature < 25.0) {
        relay_set(RELAY_FAN, 0);
    }
}
```

## 项目总结

### 技能覆盖

通过这个项目，你实践了：

| 技能 | 具体内容 |
|------|---------|
| 外设驱动 | DHT11、BH1750、OLED、继电器 |
| 通信协议 | UART（WiFi）、I2C（传感器/OLED） |
| RTOS | FreeRTOS多任务、队列、信号量 |
| 网络通信 | ESP8266 AT指令、MQTT协议 |
| 数据处理 | JSON解析、传感器滤波 |
| 系统设计 | 模块化设计、协议设计、状态机 |

### 可扩展方向

- 加入语音控制模块（SU-03T）
- 加入红外遥控功能
- 接入天猫精灵/小爱同学
- 添加安防功能（门窗传感器、摄像头）
- 实现OTA远程固件升级

> 一个完整的项目经验，胜过100篇教程。这个项目足够你写进简历，也是面试时的谈资。

---

*希望这个项目能帮你把学到的知识点串起来。做项目的过程中遇到问题很正常，解决问题的过程才是真正的成长。*
