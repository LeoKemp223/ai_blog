## 为什么中断如此重要

试想这样一个场景：你的单片机正在执行主循环中的复杂计算，突然外部按键被按下了。如果没有中断机制，你就得在主循环中**不断轮询**按键状态，既浪费时间又可能错过事件。

中断就是为了解决这个问题而生的：

- **实时响应** — 事件发生时立即处理，不需要轮询
- **高效利用CPU** — 没有中断时CPU可以处理其他任务
- **优先级管理** — 重要事件可以打断不重要的事件

> 可以说，理解中断是理解整个嵌入式系统的关键钥匙。

## 中断的工作原理

### 硬件层面

```
外部事件 → 中断控制器(NVIC) → CPU暂停当前任务
         → 保存现场(入栈) → 跳转到中断服务函数
         → 执行完毕 → 恢复现场(出栈) → 继续原任务
```

### 中断向量表

STM32的中断向量表定义了每个中断对应的处理函数地址：

```c
// 启动文件中的向量表（简化版）
__Vectors:
    .word  __initial_sp        // 初始栈指针
    .word  Reset_Handler       // 复位
    .word  NMI_Handler         // 不可屏蔽中断
    .word  HardFault_Handler   // 硬件错误
    .word  MemManage_Handler   // 内存管理错误
    .word  BusFault_Handler    // 总线错误
    .word  UsageFault_Handler  // 用法错误
    // ... 外设中断
    .word  EXTI0_IRQHandler    // 外部中断0
    .word  EXTI1_IRQHandler    // 外部中断1
    // ...
```

## STM32中断配置实战

### 外部按键中断

以PA0按键触发外部中断为例：

```c
// 在STM32CubeMX中配置：
// 1. PA0设为GPIO_EXTI0
// 2. 触发方式选择下降沿触发
// 3. 在NVIC中使能EXTI0中断

// 中断回调函数
void HAL_GPIO_EXTI_Callback(uint16_t GPIO_Pin)
{
    if (GPIO_Pin == GPIO_PIN_0) {
        // 按键按下，执行相应操作
        HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_5);  // 翻转LED
    }
}
```

### 定时器中断

```c
// 定时器中断回调 — 1ms周期
void HAL_TIM_PeriodElapsedCallback(TIM_HandleTypeDef *htim)
{
    static uint32_t tick = 0;

    if (htim->Instance == TIM2) {
        tick++;

        // 每500ms翻转一次LED
        if (tick % 500 == 0) {
            HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_5);
        }

        // 每100ms读取一次传感器
        if (tick % 100 == 0) {
            read_sensor();
        }
    }
}
```

### 串口接收中断

```c
// 开启串口接收中断
HAL_UART_Receive_IT(&huart1, &rx_byte, 1);

// 接收完成回调
void HAL_UART_RxCpltCallback(UART_HandleTypeDef *huart)
{
    if (huart->Instance == USART1) {
        rx_buffer[rx_index++] = rx_byte;

        if (rx_byte == '\n' || rx_index >= BUFFER_SIZE) {
            // 收到完整数据包，进行处理
            process_command(rx_buffer, rx_index);
            rx_index = 0;
        }

        // 重新开启接收中断
        HAL_UART_Receive_IT(&huart1, &rx_byte, 1);
    }
}
```

## NVIC与中断优先级

STM32通过NVIC（嵌套向量中断控制器）管理中断优先级：

### 抢占优先级与子优先级

- **抢占优先级（Preemption）** — 高抢占可以打断低抢占
- **子优先级（Sub Priority）** — 同等抢占下，低子优先级先执行

```c
// 配置中断优先级分组（通常在main开头设置一次）
HAL_NVIC_SetPriorityGrouping(NVIC_PRIORITYGROUP_2);
// 2位抢占 + 2位子优先级 → 0-3抢占，0-3子优先级

// 设置具体中断的优先级
HAL_NVIC_SetPriority(EXTI0_IRQn, 0, 0);   // 最高优先级
HAL_NVIC_SetPriority(USART1_IRQn, 1, 0);  // 次高优先级
HAL_NVIC_SetPriority(TIM2_IRQn, 2, 0);    // 较低优先级
```

### 优先级设计原则

> 越紧急、越短的任务，优先级越高。

- **最高优先级**：通信接收、硬件故障
- **中等优先级**：定时器、传感器采样
- **低优先级**：显示更新、日志输出

## 中断编程的黄金法则

### 1. 中断服务函数要短

```c
// 错误示范 — 在中断中做耗时操作
void HAL_GPIO_EXTI_Callback(uint16_t GPIO_Pin)
{
    HAL_Delay(100);         // 绝对不要在中断中延时！
    process_data();          // 不要在中断中做复杂计算
    send_to_cloud();         // 不要在中断中做网络通信
}

// 正确做法 — 中断中只设标志位
volatile uint8_t key_pressed = 0;

void HAL_GPIO_EXTI_Callback(uint16_t GPIO_Pin)
{
    key_pressed = 1;  // 只设置标志
}

// 在主循环中处理
while (1) {
    if (key_pressed) {
        key_pressed = 0;
        process_key_event();
    }
}
```

### 2. 共享变量要加 volatile

```c
volatile uint8_t flag = 0;  // 必须加volatile！
```

### 3. 注意中断嵌套的深度

嵌套太深会导致栈溢出，一般不超过2-3层。

---

*中断是嵌入式的灵魂，掌握了中断，你就掌握了实时系统的核心。*
