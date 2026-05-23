## 为什么学嵌入式Linux

当你的项目需要这些能力时，裸机或RTOS已经不够用了：

- 运行复杂的网络协议栈（HTTP、TLS、WebSocket）
- 需要文件系统支持（存储大量数据）
- 需要多进程隔离（提高系统稳定性）
- 需要运行第三方库（OpenCV、SQLite、Python）
- 需要图形界面（LVGL在Linux上运行更流畅）

嵌入式Linux的学习曲线确实陡峭，但它的能力边界也远超MCU。

## 学习路线

```
交叉编译 → U-Boot → Linux内核 → 根文件系统 → 驱动开发 → 应用开发
```

## 1. 交叉编译环境

嵌入式Linux运行在ARM/MIPS等架构上，而你的电脑是x86架构，所以需要**交叉编译工具链**：

```bash
# 安装ARM交叉编译工具链（Ubuntu）
sudo apt install gcc-arm-linux-gnueabihf

# 验证安装
arm-linux-gnueabihf-gcc --version

# 编译一个简单的程序
arm-linux-gnueabihf-gcc -o hello hello.c

# 查看生成的二进制文件架构
file hello
# 输出: hello: ELF 32-bit LSB executable, ARM, EABI5 version 1 ...
```

## 2. U-Boot：引导加载程序

U-Boot是嵌入式Linux最常用的Bootloader，负责：

- 初始化硬件（DDR、时钟、串口）
- 加载Linux内核到内存
- 传递启动参数给内核
- 提供命令行交互界面

```bash
# 编译U-Boot（以STM32MP1为例）
make stm32mp15_trusted_defconfig
make CROSS_COMPILE=arm-linux-gnueabihf- DEVICE_TREE=stm32mp157c-ev1

# 常用U-Boot命令
=> printenv           # 查看环境变量
=> setenv bootargs 'console=ttySTM0,115200 root=/dev/mmcblk0p5'
=> bootm 0xc0008000   # 从指定地址启动内核
```

## 3. Linux内核编译与裁剪

```bash
# 下载内核源码
git clone https://github.com/torvalds/linux.git
cd linux

# 配置内核（使用预设配置）
make ARCH=arm CROSS_COMPILE=arm-linux-gnueabihf- stm32_defconfig

# 自定义配置（菜单界面）
make ARCH=arm CROSS_COMPILE=arm-linux-gnueabihf- menuconfig

# 编译内核
make ARCH=arm CROSS_COMPILE=arm-linux-gnueabihf- -j$(nproc)

# 编译设备树
make ARCH=arm CROSS_COMPILE=arm-linux-gnueabihf- dtbs
```

### 内核裁剪原则

> 只启用需要的功能，减小内核体积和启动时间。

- 移除不需要的文件系统支持
- 移除不需要的驱动
- 移除不需要的网络协议
- 使用模块化编译（不常用的驱动编译为模块）

## 4. 根文件系统

根文件系统包含用户空间的所有程序和库：

```bash
# 使用Buildroot构建根文件系统
git clone https://github.com/buildroot/buildroot.git
cd buildroot

make stm32mp157_dk_defconfig
make

# 生成的输出:
# output/images/rootfs.ext4  — 根文件系统镜像
# output/images/sdcard.img   — 完整SD卡镜像（可直接烧录）
```

### 最小根文件系统结构

```
/bin     — 基本命令（ls, cp, cat等）
/sbin    — 系统管理命令（init, mount等）
/etc     — 配置文件
/dev     — 设备节点
/lib     — 共享库
/proc    — 内核信息（虚拟文件系统）
/sys     — 设备信息（虚拟文件系统）
/tmp     — 临时文件
/usr     — 用户程序和库
/var     — 可变数据（日志等）
```

## 5. 设备驱动开发入门

### 最简字符设备驱动

```c
#include <linux/module.h>
#include <linux/fs.h>
#include <linux/uaccess.h>

#define DEVICE_NAME "mydev"

static int major_num;

// 用户空间read()时调用
static ssize_t dev_read(struct file *filp, char __user *buf,
                         size_t count, loff_t *offset)
{
    char msg[] = "Hello from kernel!\n";
    int len = sizeof(msg);

    if (copy_to_user(buf, msg, len)) {
        return -EFAULT;
    }
    return len;
}

static struct file_operations fops = {
    .owner = THIS_MODULE,
    .read  = dev_read,
};

static int __init mydev_init(void)
{
    major_num = register_chrdev(0, DEVICE_NAME, &fops);
    pr_info("mydev: registered with major %d\n", major_num);
    return 0;
}

static void __exit mydev_exit(void)
{
    unregister_chrdev(major_num, DEVICE_NAME);
    pr_info("mydev: unregistered\n");
}

module_init(mydev_init);
module_exit(mydev_exit);
MODULE_LICENSE("GPL");
```

### 用户空间测试

```c
// 用户程序读取驱动数据
#include <stdio.h>
#include <fcntl.h>

int main()
{
    int fd = open("/dev/mydev", O_RDONLY);
    char buf[64];
    read(fd, buf, sizeof(buf));
    printf("From kernel: %s", buf);
    close(fd);
    return 0;
}
```

## 6. 常用调试手段

```bash
# 查看内核日志
dmesg | tail -20

# 查看设备树信息
ls /proc/device-tree/

# 查看GPIO状态
cat /sys/kernel/debug/gpio

# 查看占用资源
cat /proc/iomem
cat /proc/interrupts

# 网络调试
tcpdump -i eth0 -nn
```

## 学习建议

嵌入式Linux的学习周期较长（3-6个月入门），建议：

1. **先买一块开发板** — 推荐树莓派4B或STM32MP157
2. **先学会用，再学原理** — 先跑起来，再深入理解启动流程
3. **驱动开发是核心** — 这是嵌入式Linux最有价值的技能
4. **不要一次学完** — 按需学习，用到什么学什么

---

*嵌入式Linux是一个广阔的领域，每深入一层都会发现新的天地。保持好奇心，一步一步来。*
