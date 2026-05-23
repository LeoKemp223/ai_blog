## 为什么是C语言

在嵌入式开发领域，C语言至今仍然占据绝对主导地位。很多人问："现在不是有Rust了吗？为什么还要学C？"答案很简单：

- **90%以上的嵌入式固件仍然用C编写**
- **几乎所有MCU厂商的SDK和HAL库都是C语言**
- **RTOS内核（FreeRTOS、RT-Thread）都是C实现**
- **海量遗留代码和开源项目都是C**

学会C语言，你就掌握了阅读和修改这些资源的钥匙。

## 嵌入式C语言的核心知识点

### 1. 指针与内存管理

指针是C语言的灵魂，在嵌入式开发中更是无处不在：

```c
// 直接操作寄存器 — 嵌入式开发的日常
#define GPIOA_BASE   0x40020000
#define GPIOA_ODR    (*(volatile uint32_t *)(GPIOA_BASE + 0x14))

// 点亮PA5引脚的LED
GPIOA_ODR |= (1 << 5);

// 熄灭LED
GPIOA_ODR &= ~(1 << 5);
```

`volatile` 关键字在嵌入式开发中至关重要，它告诉编译器不要优化这个变量的访问，因为它的值可能在程序之外被改变（比如硬件寄存器）。

### 2. 位操作

嵌入式开发中，对单个bit的操作是家常便饭：

```c
// 置位第n位
reg |= (1 << n);

// 清除第n位
reg &= ~(1 << n);

// 翻转第n位
reg ^= (1 << n);

// 判断第n位是否为1
if (reg & (1 << n)) {
    // 第n位为1
}

// 提取第n到第m位（n < m）
value = (reg >> n) & ((1 << (m - n + 1)) - 1);
```

### 3. 结构体与内存对齐

在通信协议和数据包解析中，结构体是核心工具：

```c
#pragma pack(1)  // 1字节对齐，避免填充字节
typedef struct {
    uint8_t  header;
    uint16_t length;
    uint8_t  data[32];
    uint16_t checksum;
} Packet;
#pragma pack()

// 直接将接收缓冲区解析为数据包
Packet *pkt = (Packet *)rx_buffer;
uint16_t len = pkt->length;
```

### 4. 函数指针与回调

在嵌入式框架中，回调机制非常常见：

```c
// 定义中断回调函数类型
typedef void (*IRQCallback)(void);

// 注册回调
void register_callback(IRQCallback cb);

// 实际使用
void my_handler(void) {
    // 处理中断事件
}

register_callback(my_handler);
```

### 5. 预处理器宏

宏在嵌入式代码中大量使用，用于硬件抽象和条件编译：

```c
// 位带操作（STM32常用技巧）
#define BITBAND(addr, bitnum) \
    ((0x42000000 + ((uint32_t)(addr) - 0x40000000) * 32 + (bitnum) * 4))

#define LED_PIN  BITBAND(GPIOA_ODR_ADDR, 5)

// 直接读写单个bit，效率极高
LED_PIN = 1;  // 点亮
LED_PIN = 0;  // 熄灭
```

## 容易踩的坑

1. **忘记 `volatile`** — 变量被编译器优化掉，导致死循环或数据不一致
2. **整数溢出** — `uint8_t` 相加可能溢出，注意类型转换
3. **栈溢出** — 嵌入式MCU的栈空间有限，避免在函数内定义大数组
4. **野指针** — 访问未初始化的指针是未定义行为，可能导致HardFault

## 学习建议

> 不要只停留在语法层面，要理解C代码编译后在硬件上到底发生了什么。

推荐用GPIO点亮LED作为第一个实验，感受代码控制硬件的快感。这种成就感会支撑你走完整个学习过程。

---

*C语言的学习是一个持续的过程，在实际项目中你会不断遇到新的问题，解决它们就是成长。*
