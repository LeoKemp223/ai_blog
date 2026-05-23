var SITE_CONFIG = {
  title: '小智学长',
  description: '500强资深嵌入式开发工程师 | 嵌入式全栈教程 | C语言 / 51单片机 / STM32 / ESP32 / RTOS / 嵌入式Linux',
  author: '小智学长',
  bio: '500强资深嵌入式开发工程师，嵌入式全栈，AI硬件探索者。做过不少智能硬件产品，有卖上百万台的。',
  baseUrl: '/ai_blog/',
  socials: [
    { name: 'B站', url: 'https://space.bilibili.com/383943678/' },
    { name: 'CSDN', url: 'https://blog.csdn.net/u014615943' },
    { name: '知乎', url: 'https://www.zhihu.com/question/20086049/answer/1757827735' }
  ],
  globalTags: ['STM32', 'C语言', 'FreeRTOS', 'ESP32', '嵌入式Linux', '51单片机', '中断', 'PCB设计', '物联网', '驱动开发', 'HAL库', '项目实战'],
  posts: [
    {
      slug: 'embedded-learning-roadmap',
      title: '嵌入式学习路线指南：从零基础到项目实战',
      date: '2025-03-10',
      category: '入门指南',
      tags: ['学习路线', '入门指南'],
      excerpt: '系统梳理嵌入式开发的学习路线，从C语言基础到单片机实战，再到RTOS和嵌入式Linux，帮你少走弯路。',
      published: true
    },
    {
      slug: 'c-language-in-embedded',
      title: 'C语言在嵌入式开发中的核心地位',
      date: '2025-03-18',
      category: '编程基础',
      tags: ['C语言', '编程基础'],
      excerpt: '为什么嵌入式开发离不开C语言？从指针、内存管理到位操作，全面解析C语言在底层开发中的不可替代性。',
      published: true
    },
    {
      slug: '51-mcu-getting-started',
      title: '51单片机入门指南：点亮你的第一盏LED',
      date: '2025-04-02',
      category: '外设驱动',
      tags: ['51单片机', '入门教程'],
      excerpt: '从零开始学习51单片机，包括开发环境搭建、GPIO配置、定时器使用，手把手带你完成第一个项目。',
      published: true
    },
    {
      slug: 'stm32-dev-environment',
      title: 'STM32从零开始：开发环境搭建与第一个工程',
      date: '2025-04-10',
      category: '外设驱动',
      tags: ['STM32', '开发工具'],
      excerpt: '详细介绍STM32开发环境的搭建过程，涵盖Keil MDK安装、STM32CubeMX配置、HAL库工程创建与调试。',
      published: true
    },
    {
      slug: 'understanding-interrupts',
      title: '深入理解嵌入式中断机制',
      date: '2025-04-18',
      category: '底层原理',
      tags: ['中断', 'STM32', '底层原理'],
      excerpt: '中断是嵌入式系统的灵魂。本文从硬件原理到软件实现，深入剖析中断向量表、优先级配置和中断服务函数编写。',
      published: true
    },
    {
      slug: 'freertos-getting-started',
      title: 'FreeRTOS入门：实时操作系统实战指南',
      date: '2025-04-25',
      category: '操作系统',
      tags: ['FreeRTOS', 'RTOS', '操作系统'],
      excerpt: '从裸机开发到RTOS的跨越。详解FreeRTOS的任务管理、信号量、消息队列，带你在STM32上跑起来。',
      published: true
    },
    {
      slug: 'esp32-wifi-iot-project',
      title: 'ESP32开发实战：WiFi物联网温湿度监控',
      date: '2025-05-05',
      category: '项目实战',
      tags: ['ESP32', '物联网', '项目实战'],
      excerpt: '使用ESP32和DHT11传感器搭建一个WiFi温湿度监控系统，涉及ESP-IDF开发、MQTT协议和云平台对接。',
      published: true
    },
    {
      slug: 'embedded-linux-intro',
      title: '嵌入式Linux开发入门：从交叉编译到系统启动',
      date: '2025-05-10',
      category: '系统开发',
      tags: ['嵌入式Linux', 'Linux', '系统开发'],
      excerpt: '嵌入式Linux学习的起点：交叉编译工具链配置、U-Boot编译、Linux内核裁剪与根文件系统构建。',
      published: true
    },
    {
      slug: 'pcb-design-and-debug',
      title: 'PCB设计与硬件调试实用技巧',
      date: '2025-05-15',
      category: '硬件设计',
      tags: ['PCB设计', '硬件调试', '实战经验'],
      excerpt: '分享PCB设计中常见的坑和调试技巧，包括布线规则、电源完整性、信号完整性以及常用的硬件调试方法。',
      published: true
    },
    {
      slug: 'smart-home-project',
      title: '项目实战：基于STM32的智能家居控制系统',
      date: '2025-05-22',
      category: '项目实战',
      tags: ['项目实战', 'STM32', '智能家居'],
      excerpt: '完整的项目实战案例，从需求分析到硬件选型、软件开发、通信协议设计，打造一个可用的智能家居控制系统。',
      published: true
    }
  ]
};
