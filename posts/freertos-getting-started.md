## 从裸机到RTOS

当你做过几个裸机项目后，一定会遇到这些问题：

- 主循环越来越臃肿，代码难以维护
- 多个任务需要"同时"执行，轮询方式效率低下
- 任务之间的同步和通信写起来很痛苦

这时候，你就需要一个**实时操作系统（RTOS）**来帮你管理这些任务。

## FreeRTOS是什么

FreeRTOS是目前最流行的嵌入式实时操作系统：

- **开源免费** — MIT许可证，商用也免费
- **轻量级** — 内核ROM仅需几KB，RAM仅需几百字节
- **支持广泛** — 几乎所有MCU架构都支持
- **社区活跃** — 文档丰富，问题容易找到答案

> FreeRTOS已被Amazon收购，现在是AWS IoT的重要组成部分，但核心仍然开源免费。

## 核心概念

### 任务（Task）

FreeRTOS的基本执行单元，每个任务有自己的栈空间和优先级：

```c
// 任务函数原型
void vTaskFunction(void *pvParameters)
{
    while(1) {
        // 任务逻辑
        vTaskDelay(pdMS_TO_TICKS(100));  // 延时100ms
    }
}

// 创建任务
xTaskCreate(
    vTaskFunction,       // 任务函数
    "TaskName",          // 任务名称
    128,                 // 栈大小（单位：字）
    NULL,                // 参数
    1,                   // 优先级
    NULL                 // 任务句柄
);
```

### 任务状态

```
                Running（运行中）
               ↗              ↘
    就绪最高优先级         时间片用完/被高优先级抢占
             ↑                  ↓
        Ready（就绪） ←── 等待事件完成
             ↑                  ↑
             │          Waiting（阻塞等待）
             │                  ↓
             └── 事件/超时 ──────┘
```

### 信号量（Semaphore）

用于任务间同步和资源保护：

```c
SemaphoreHandle_t xSemaphore;

// 创建二值信号量
xSemaphore = xSemaphoreCreateBinary();

// 任务A — 等待事件
void vTaskWait(void *p)
{
    while(1) {
        if (xSemaphoreTake(xSemaphore, portMAX_DELAY) == pdTRUE) {
            // 收到信号，执行操作
            handle_event();
        }
    }
}

// 中断中释放信号量
void HAL_GPIO_EXTI_Callback(uint16_t GPIO_Pin)
{
    BaseType_t xHigherPriorityTaskWoken = pdFALSE;
    xSemaphoreGiveFromISR(xSemaphore, &xHigherPriorityTaskWoken);
    portYIELD_FROM_ISR(xHigherPriorityTaskWoken);
}
```

### 消息队列（Queue）

任务间传递数据的最佳方式：

```c
QueueHandle_t xQueue;

// 创建队列 — 可容纳10个uint32_t
xQueue = xQueueCreate(10, sizeof(uint32_t));

// 发送端任务
void vSenderTask(void *p)
{
    uint32_t value = 0;
    while(1) {
        value++;
        xQueueSend(xQueue, &value, pdMS_TO_TICKS(100));
        vTaskDelay(pdMS_TO_TICKS(500));
    }
}

// 接收端任务
void vReceiverTask(void *p)
{
    uint32_t received;
    while(1) {
        if (xQueueReceive(xQueue, &received, portMAX_DELAY) == pdTRUE) {
            printf("Received: %lu\r\n", received);
        }
    }
}
```

### 互斥锁（Mutex）

保护共享资源，防止并发访问冲突：

```c
SemaphoreHandle_t xMutex;

// 创建互斥锁
xMutex = xSemaphoreCreateMutex();

// 两个任务安全地使用同一个串口
void vTask1(void *p)
{
    while(1) {
        xSemaphoreTake(xMutex, portMAX_DELAY);
        printf("Task1 is running\r\n");
        xSemaphoreGive(xMutex);
        vTaskDelay(pdMS_TO_TICKS(100));
    }
}

void vTask2(void *p)
{
    while(1) {
        xSemaphoreTake(xMutex, portMAX_DELAY);
        printf("Task2 is running\r\n");
        xSemaphoreGive(xMutex);
        vTaskDelay(pdMS_TO_TICKS(100));
    }
}
```

## 在STM32上运行FreeRTOS

使用STM32CubeMX，只需几步：

1. **Middleware → FREERTOS → Interface: CMSIS_V2**
2. **Configration → Tasks and Queues** — 添加你的任务
3. **生成代码** — FreeRTOS内核和初始化代码自动生成

```c
// main.c中自动生成的启动代码
int main(void)
{
    HAL_Init();
    SystemClock_Config();
    MX_GPIO_Init();
    MX_USART1_UART_Init();

    // 创建任务
    xTaskCreate(vLedTask, "LED", 128, NULL, 1, NULL);
    xTaskCreate(vSensorTask, "Sensor", 256, NULL, 2, NULL);

    // 启动调度器
    vTaskStartScheduler();

    while(1);  // 正常情况不会到这里
}
```

## 任务优先级设计

```
优先级 5（最高）— 通信任务：处理串口/网络数据
优先级 4       — 数据处理：传感器数据滤波、计算
优先级 3       — 控制任务：PID控制、PWM输出
优先级 2       — 显示任务：刷新屏幕
优先级 1（最低）— 空闲任务：系统统计、低功耗管理
```

> 原则：实时性要求高的任务优先级高，耗时任务优先级低。

## 常见问题

1. **栈溢出** — FreeRTOS的任务栈是独立的，注意分配足够空间
2. **优先级反转** — 使用互斥锁（带优先级继承）而不是二值信号量保护资源
3. **在中断中使用API** — 必须使用 `...FromISR()` 后缀的函数
4. **死锁** — 多个互斥锁的获取顺序必须一致

---

*RTOS让嵌入式软件架构变得清晰优雅，是从初级到中级开发者的必经之路。*
