# 🐍 贪吃蛇小游戏

一个使用纯 HTML + CSS + JavaScript 编写的经典贪吃蛇游戏,无需任何依赖,打开浏览器即可游玩。

## 运行方式

直接用浏览器打开 `index.html` 即可:

```bash
# macOS
open snake/index.html

# Linux
xdg-open snake/index.html

# Windows
start snake/index.html
```

或者在仓库根目录启动一个本地静态服务器:

```bash
python3 -m http.server 8000
# 然后访问 http://localhost:8000/snake/
```

## 操作说明

| 操作 | 按键 |
| --- | --- |
| 控制方向 | 方向键 `↑ ↓ ← →` 或 `W A S D` |
| 开始 / 暂停 / 继续 | `空格` |
| 移动端 | 屏幕上的方向按钮 |

## 功能特性

- 🎯 经典贪吃蛇玩法:吃食物变长,撞墙或撞自己即结束
- 🏆 最高分记录(保存在浏览器 localStorage 中)
- ⚡ 可调节速度(1–10 档)
- 🚫 防止 180° 掉头的死亡操作
- 📱 响应式布局,支持移动端触屏方向键
- 🎨 圆角格子、网格线等视觉细节

## 文件结构

```
snake/
├── index.html   # 页面结构
├── style.css    # 样式
├── snake.js     # 游戏逻辑
└── README.md    # 说明文档
```

## 游戏规则

- 每吃到一个食物得 **10 分**,蛇身增长一节
- 撞到墙壁或自己的身体,游戏结束
- 超过历史最高分会有「新纪录」提示
