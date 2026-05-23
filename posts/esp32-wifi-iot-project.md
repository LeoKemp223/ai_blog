## ESP32：物联网时代的明星芯片

ESP32是乐鑫（Espressif）推出的双核WiFi+蓝牙MCU，凭借以下优势成为物联网项目的首选：

- **双核240MHz** — 性能远超传统单片机
- **WiFi + BLE** — 内置无线通信，无需外接模块
- **丰富的外设** — ADC、DAC、SPI、I2C、CAN、触摸传感器
- **超低成本** — 模组十几元，性价比极高
- **ESP-IDF** — 官方专业级开发框架

## 开发环境搭建

### ESP-IDF安装

ESP-IDF是官方推荐的开发框架，功能最完整：

```bash
# 克隆ESP-IDF
git clone --recursive https://github.com/espressif/esp-idf.git

# 安装工具链
cd esp-idf
./install.sh

# 设置环境变量
. ./export.sh
```

也可以使用VS Code的ESP-IDF插件，图形化操作更方便。

## 项目：WiFi温湿度监控系统

### 硬件清单

- ESP32开发板
- DHT11温湿度传感器
- 杜邦线若干

### 接线

```
DHT11 VCC → ESP32 3.3V
DHT11 GND → ESP32 GND
DHT11 DATA → ESP32 GPIO4
```

### 代码实现

```c
#include <stdio.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "esp_wifi.h"
#include "esp_event.h"
#include "nvs_flash.h"
#include "esp_log.h"
#include "dht.h"

#define WIFI_SSID "YourWiFi"
#define WIFI_PASS "YourPassword"
#define DHT_PIN   GPIO_NUM_4

static const char *TAG = "TEMP_MONITOR";

// WiFi事件处理
static void wifi_event_handler(void *arg, esp_event_base_t event_base,
                                int32_t event_id, void *event_data)
{
    if (event_id == WIFI_EVENT_STA_START) {
        esp_wifi_connect();
    } else if (event_id == WIFI_EVENT_STA_CONNECTED) {
        ESP_LOGI(TAG, "WiFi connected");
    } else if (event_id == WIFI_EVENT_STA_DISCONNECTED) {
        ESP_LOGI(TAG, "WiFi disconnected, reconnecting...");
        esp_wifi_connect();
    }
}

void wifi_init(void)
{
    esp_err_t ret = nvs_flash_init();
    if (ret == ESP_ERR_NVS_NO_FREE_PAGES) {
        nvs_flash_erase();
        nvs_flash_init();
    }

    tcpip_adapter_init();
    ESP_ERROR_CHECK(esp_event_loop_create_default());

    wifi_init_config_t cfg = WIFI_INIT_CONFIG_DEFAULT();
    ESP_ERROR_CHECK(esp_wifi_init(&cfg));

    esp_event_handler_register(WIFI_EVENT, ESP_EVENT_ANY_ID,
                               &wifi_event_handler, NULL);

    wifi_config_t wifi_config = {
        .sta = {
            .ssid = WIFI_SSID,
            .password = WIFI_PASS,
        },
    };

    ESP_ERROR_CHECK(esp_wifi_set_mode(WIFI_MODE_STA));
    ESP_ERROR_CHECK(esp_wifi_set_config(ESP_IF_WIFI_STA, &wifi_config));
    ESP_ERROR_CHECK(esp_wifi_start());
}

// 温湿度采集任务
void dht_task(void *arg)
{
    float temperature, humidity;

    while(1) {
        if (dht_read_float_data(DHT_TYPE_DHT11, DHT_PIN,
                                &humidity, &temperature) == ESP_OK) {
            ESP_LOGI(TAG, "Temp: %.1f°C, Humidity: %.1f%%",
                     temperature, humidity);

            // TODO: 通过MQTT发送到云平台
            // mqtt_publish(temperature, humidity);
        } else {
            ESP_LOGE(TAG, "DHT11 read failed");
        }

        vTaskDelay(pdMS_TO_TICKS(5000));  // 5秒采集一次
    }
}

void app_main(void)
{
    ESP_LOGI(TAG, "Starting Temperature Monitor");
    wifi_init();

    xTaskCreate(dht_task, "dht_task", 4096, NULL, 5, NULL);
}
```

## MQTT协议对接云平台

MQTT是物联网领域最常用的通信协议，轻量且可靠：

```c
#include "mqtt_client.h"

static esp_mqtt_client_handle_t mqtt_client = NULL;

static void mqtt_event_handler(void *handler_args, esp_event_base_t base,
                                int32_t event_id, void *event_data)
{
    esp_mqtt_event_handle_t event = event_data;

    switch (event_id) {
        case MQTT_EVENT_CONNECTED:
            ESP_LOGI(TAG, "MQTT Connected");
            esp_mqtt_client_subscribe(mqtt_client, "/cmd/device1", 0);
            break;
        case MQTT_EVENT_DATA:
            ESP_LOGI(TAG, "Received: %.*s", event->data_len, event->data);
            break;
        default:
            break;
    }
}

void mqtt_init(void)
{
    esp_mqtt_client_config_t cfg = {
        .broker.uri = "mqtt://broker.example.com:1883",
        .credentials = {
            .username = "device1",
            .authentication.password = "secret",
        },
    };

    mqtt_client = esp_mqtt_client_init(&cfg);
    esp_mqtt_client_register_event(mqtt_client, ESP_EVENT_ANY_ID,
                                    mqtt_event_handler, NULL);
    esp_mqtt_client_start(mqtt_client);
}

// 发布温湿度数据
void publish_sensor_data(float temp, float humi)
{
    char payload[128];
    snprintf(payload, sizeof(payload),
             "{\"temperature\":%.1f,\"humidity\":%.1f}", temp, humi);
    esp_mqtt_client_publish(mqtt_client, "/sensor/device1", payload, 0, 1, 0);
}
```

## 项目扩展方向

这个基础项目可以不断扩展：

1. **数据可视化** — 对接ThingsBoard或Grafana，实时显示温湿度曲线
2. **报警通知** — 温度超阈值时推送微信/邮件通知
3. **多节点组网** — 多个ESP32通过ESP-NOW协议组网
4. **OTA升级** — 通过WiFi远程更新固件
5. **低功耗优化** — Deep Sleep模式，电池供电运行数月

## ESP-IDF vs Arduino

| 对比项 | ESP-IDF | Arduino |
|--------|---------|---------|
| 上手难度 | 较高 | 很低 |
| 功能完整度 | 完整 | 受限 |
| 代码质量 | 工程级 | 爱好者级 |
| 调试能力 | 完善 | 有限 |
| 适用场景 | 产品开发 | 快速原型 |

> 我的建议：先用Arduino快速验证想法，再用ESP-IDF做产品级开发。

---

*物联网的世界充满想象，一个ESP32就能打开这扇门。*
