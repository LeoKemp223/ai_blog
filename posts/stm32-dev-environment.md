## 从51到STM32

如果你已经掌握了51单片机的基础，那么恭喜你，接下来学习STM32会顺畅很多。STM32和51的核心概念是一致的（GPIO、中断、定时器、串口），只是功能更强大、外设更丰富、开发方式更规范。

## STM32选型

STM32家族庞大，初学者建议从以下型号开始：

| 系列 | 型号推荐 | 特点 | 适用场景 |
|------|---------|------|---------|
| F1 | STM32F103C8T6 | 经典入门款，资源丰富 | 学习、简单项目 |
| F4 | STM32F407 | 性能强劲，带浮点运算 | 复杂控制、音频处理 |
| G4 | STM32G431 | 新一代高性价比 | 电机控制、混合信号 |

> 最常见的入门板是"蓝丸"（STM32F103C8T6最小系统板），十几块钱就能上手。

## 开发环境搭建

### 方案一：Keil MDK（推荐入门使用）

1. 下载安装 [Keil MDK](https://www.keil.com/)
2. 安装STM32F1系列的DFP（Device Family Pack）
3. 安装STM32CubeMX（用于图形化配置芯片）
4. 准备ST-Link或J-Link调试器

### 方案二：STM32CubeIDE（免费，ST官方）

基于Eclipse的集成开发环境，内置CubeMX，开箱即用。适合不想折腾Keil授权的同学。

## 使用STM32CubeMX创建工程

CubeMX是ST官方的图形化配置工具，极大地简化了初始化代码的编写：

### 步骤：

1. **新建工程** — 选择你的芯片型号（如STM32F103C8）
2. **配置时钟** — 在Clock Configuration中将HCLK设为72MHz
3. **配置GPIO** — 在Pinout中点击引脚，设置为GPIO_Output
4. **配置外设** — 根据需要启用USART、SPI、I2C等
5. **生成代码** — Project → Generate Code

生成的工程已经包含了完整的初始化代码，你只需要在 `main.c` 中编写应用逻辑。

## 第一个工程：点亮LED

```c
/* USER CODE BEGIN WHILE */
while (1)
{
    HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_5);  // 翻转PA5
    HAL_Delay(500);                          // 500ms延时
    /* USER CODE END WHILE */
}
```

注意：所有用户代码必须写在 `USER CODE BEGIN` 和 `USER CODE END` 之间，否则重新生成代码时会被覆盖。

## HAL库 vs 寄存器开发

### HAL库方式（推荐初学者）

```c
// 点亮LED
HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, GPIO_PIN_SET);

// 读取按键
if (HAL_GPIO_ReadPin(GPIOB, GPIO_PIN_0) == GPIO_PIN_RESET) {
    // 按键按下
}

// 串口发送
HAL_UART_Transmit(&huart1, (uint8_t *)"Hello\r\n", 7, 100);
```

### 寄存器方式（深入理解硬件）

```c
// 点亮PA5
GPIOA->BSRR = GPIO_PIN_5;

// 熄灭PA5
GPIOA->BRR = GPIO_PIN_5;

// 配置PA5为推挽输出
GPIOA->CRL &= ~(0x0F << (5 * 4));      // 清除配置
GPIOA->CRL |= (0x03 << (5 * 4));       // 推挽输出，50MHz
```

> 我的建议：**先用HAL库快速上手，再逐步学习寄存器操作理解底层原理。**

## 调试技巧

### 1. printf 重定向

将 `printf` 输出重定向到串口，这是最常用的调试手段：

```c
#include <stdio.h>

// 重写fputc函数
int fputc(int ch, FILE *f)
{
    HAL_UART_Transmit(&huart1, (uint8_t *)&ch, 1, 100);
    return ch;
}
```

然后在代码中直接使用：

```c
printf("Sensor value: %d\r\n", sensor_value);
```

### 2. SWO调试输出

如果使用ST-Link，可以通过SWO（Serial Wire Output）输出调试信息，不占用串口资源。

### 3. HardFault分析

程序跑飞是最让人头疼的问题。一个简单的HardFault Handler可以帮助你定位：

```c
void HardFault_Handler(void)
{
    printf("HardFault! SCB->HFSR = 0x%08lx\r\n", SCB->HFSR);
    while(1);
}
```

## 常用外设快速上手

掌握以下外设，就能应对大部分项目需求：

- **GPIO** — 数字输入输出
- **USART** — 串口通信
- **TIM** — 定时器、PWM输出、输入捕获
- **ADC** — 模拟信号采集
- **SPI** — 高速串行通信（显示屏、Flash）
- **I2C** — 低速串行通信（传感器、EEPROM）
- **DMA** — 数据搬运，解放CPU

## 下一步

环境搭好了，LED点亮了，接下来就是深入各个外设的学习。后面我会逐个讲解这些外设的使用方法和实战技巧。

---

*工欲善其事，必先利其器。把开发环境搞熟练，后面的学习效率会高很多。*
