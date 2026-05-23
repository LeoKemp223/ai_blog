## 为什么从51单片机开始

很多同学问："现在都是STM32的天下了，还要学51吗？"我的建议是：**如果你是零基础，51单片机是最好的起点。**

原因很简单：

- 51的架构简单，寄存器少，容易理解硬件的工作原理
- 资源丰富，教程和开发板价格低廉
- 学完51再学STM32，你会觉得轻松很多

## 开发环境搭建

### 硬件准备

- STC89C52开发板（某宝20-30元即可买到）
- USB转串口线（CH340或PL2303）
- 杜邦线若干

### 软件准备

1. **Keil C51** — 编译和编写代码
2. **STC-ISP** — 烧录程序到单片机

## 第一个程序：点亮LED

```c
#include <reg52.h>

sbit LED = P1^0;  // 定义P1.0引脚为LED

void main(void)
{
    LED = 0;  // 51开发板上LED通常是低电平点亮
    while(1) {
        // 主循环
    }
}
```

就这么简单！烧录后，你的第一个嵌入式程序就跑起来了。

## LED闪烁：引入延时

```c
#include <reg52.h>

sbit LED = P1^0;

void delay_ms(unsigned int ms)
{
    unsigned int i, j;
    for (i = 0; i < ms; i++)
        for (j = 0; j < 114; j++);  // 12MHz晶振下约1ms
}

void main(void)
{
    while(1) {
        LED = 0;       // 点亮
        delay_ms(500); // 延时500ms
        LED = 1;       // 熄灭
        delay_ms(500); // 延时500ms
    }
}
```

> 软件延时不精确，但作为入门理解"时间控制"的概念足够了。后续学定时器就能实现精确延时。

## 流水灯：GPIO批量操作

```c
#include <reg52.h>
#include <intrins.h>  // 包含_crol_函数

void delay_ms(unsigned int ms)
{
    unsigned int i, j;
    for (i = 0; i < ms; i++)
        for (j = 0; j < 114; j++);
}

void main(void)
{
    unsigned char led = 0xFE;  // 11111110，最低位亮

    while(1) {
        P1 = led;
        delay_ms(300);
        led = _crol_(led, 1);  // 循环左移一位
    }
}
```

## 定时器中断：精确控制时间

这是从"玩具代码"走向"工程代码"的关键一步：

```c
#include <reg52.h>

sbit LED = P1^0;
unsigned char count = 0;

void Timer0_Init(void)
{
    TMOD = 0x01;       // 定时器0，模式1（16位）
    TH0 = 0x3C;        // 50ms定时初值（12MHz）
    TL0 = 0xB0;
    ET0 = 1;           // 使能定时器0中断
    EA = 1;            // 开总中断
    TR0 = 1;           // 启动定时器0
}

void Timer0_ISR(void) interrupt 1
{
    TH0 = 0x3C;        // 重装初值
    TL0 = 0xB0;
    count++;
    if (count >= 20) {  // 20 × 50ms = 1s
        count = 0;
        LED = ~LED;     // 翻转LED
    }
}

void main(void)
{
    Timer0_Init();
    while(1) {
        // 主循环可以处理其他任务
    }
}
```

## 串口通信：与PC对话

```c
#include <reg52.h>

void UART_Init(void)
{
    TMOD = 0x20;       // 定时器1，模式2（8位自动重装）
    TH1 = 0xFD;        // 9600波特率（12MHz）
    TL1 = 0xFD;
    SCON = 0x50;       // 串口模式1，允许接收
    TR1 = 1;           // 启动定时器1
    ES = 1;            // 使能串口中断
    EA = 1;            // 开总中断
}

void UART_SendByte(unsigned char dat)
{
    SBUF = dat;
    while(!TI);        // 等待发送完成
    TI = 0;            // 清除发送标志
}

void UART_SendString(char *str)
{
    while(*str) {
        UART_SendByte(*str++);
    }
}

void UART_ISR(void) interrupt 4
{
    if (RI) {
        RI = 0;
        unsigned char recv = SBUF;
        UART_SendByte(recv);  // 回显
    }
}

void main(void)
{
    UART_Init();
    UART_SendString("Hello from 51!\r\n");
    while(1);
}
```

## 学完51之后的路

51单片机帮你建立了这些基础概念：

- **GPIO** — 输入输出的基本操作
- **中断** — 硬件事件响应机制
- **定时器** — 精确时间控制
- **串口** — 串行通信协议
- **寄存器操作** — 理解硬件编程的本质

这些概念在STM32、ESP32、甚至是嵌入式Linux中都同样适用。51是起点，不是终点。

---

*下一篇文章，我们将进入STM32的世界，开始工业级MCU的开发之旅。*
