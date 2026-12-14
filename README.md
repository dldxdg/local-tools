# 工具导航 · 纯离线本地实用工具箱

[简体中文](./README.md) | [English](./README.en.md)

一套**纯静态、100% 离线运行、零数据上传、零本地持久化存储**的浏览器实用工具集合。无需构建工具与后端服务，直接双击 `index.html` 或部署到任意静态站点托管平台即可开箱即用。

---

## 核心特性

- **纯本地离线运行**：内置严格内容安全策略（`connect-src 'none'`），无任何外部 CDN、统计脚本或网络请求；断网环境下全部功能可用。
- **零持久化隐私保护**：全程不读写 `localStorage`、`sessionStorage`、`IndexedDB` 或 `Cookie`，所有密钥、文本、文件摘要与二维码图片仅驻留当前页面内存，关闭或清空即释放。
- **中英文双语体验**：自动识别浏览器系统语言（中文 / English），首页、工具顶栏与 `404.html` 均提供右上角下拉语言列表，切换语言实时保留当前输入与计算状态。
- **五套主题风格 × 昼夜模式**：内置 **清雅软蓝 / 极简工程 / 暖纸手账 / 松风薄荷 / 极光玻璃** 五套风格，自动按本机时段适配日间/夜间模式，也可随时手动切换。
- **四向自适应布局**：支持 **左输入 / 右输入 / 上输入 / 下输入** 四种工作区排版；全站采用相对单位（`% / vw / vh / em / rem / fr`），无固定 `px` 宽高与偏移，兼容桌面宽屏与移动端视口。
- **独立双语 404 页面**：提供不依赖外链资源的单文件 `404.html`，支持日间太阳/夜间深空双主题与语言下拉切换。

---

## 内置工具

| 工具 | 路由 | 主要能力 |
| --- | --- | --- |
| **哈希计算** | `#hash` | 支持 `MD5`、`SHA-1`、`SHA-256`、`SHA-384`、`SHA-512` 文本实时计算与 **4 MB 分块流式大文件摘要**；支持 **HMAC** 密钥模式、Hex 大小写 / Base64 输出与预期哈希比对校验。 |
| **2FA 动态验证码** | `#totp` | RFC 6238 TOTP 本地生成（`SHA-1 / SHA-256 / SHA-512`、`6 / 8` 位、自定义周期），支持多行粘贴自动拆分、单条/多条自适应布局、密钥遮罩、圆形倒计时环、`-30s / 实时 / +30s` 偏移；支持**全页面 `Ctrl+V` 粘贴/拖拽/选择二维码截图离线识图**，输出完整原文并自动提取账号名与纯 Base32 密钥；「清空全部」同步清理密钥与二维码预览。 |
| **时间戳转换** | `#timestamp` | 基于浏览器原生 `Intl.DateTimeFormat` IANA 时区引擎（自动处理夏令时），实时显示**北京时间**及 **UTC / 纽约 / 洛杉矶 / 伦敦 / 巴黎·柏林 / 东京 / 首尔 / 新加坡 / 悉尼** 共 10 个地区时间（支持暂停/恢复或跟随左侧时间戳）；支持 10 位秒 / 13 位毫秒 / 16 位微秒与多时区日期双向互转及相对时间展示。 |
| **Base64 编解码** | `#base64` | 完整支持 UTF-8（中文与 Emoji）、标准 Base64 与 **Base64URL** 变体、76 字符换行及一键反转；支持**文件 → Base64 / Data URI**（20 MB 上限，文本框 32 KB 流畅预览，复制与 `.txt` 下载均输出完整内容）及 **Base64 → 图片/二进制文件还原下载**（仅安全预览光栅图片）。 |

---

## 快速开始

### 1. 本地直接打开（零依赖）
克隆或下载本仓库后，直接用现代浏览器打开根目录的 [`index.html`](./index.html) 即可离线使用。

### 2. 本地静态服务预览（可选）
```bash
# Python 3
python -m http.server 8080

# 或使用 Node.js
npx serve .
```
随后访问 `http://localhost:8080`。

### 3. 部署到静态托管平台
直接将整个仓库目录发布到以下任意平台即可，无需编译步骤：
- **GitHub Pages / Gitee Pages**
- **Cloudflare Pages / Vercel / Netlify**
- **Nginx / Caddy / Apache 静态站点**（可将 `error_page 404` 指向 `404.html`）

> 提示：项目主页与四个工具均采用相对路径 `./` 与 Hash 路由 `#`，无论是部署在根域名、二级域名（如 `https://tools.example.com/`）还是子目录均开箱即用。

---

## 目录结构

```text
.
├── index.html                   # 入口页面（含严格离线 CSP 与内联 SVG 图标）
├── 404.html                     # 独立双语 404 页面（日/夜模式 + 语言下拉）
├── README.md                    # 中文说明文档
├── README.en.md                 # 英文说明文档
├── assets/
│   └── portal.png               # 首页视觉插画
├── css/
│   └── style.css                # 5 套主题 × 昼夜模式 × 响应式相对单位样式
└── js/
    ├── app.js                   # 路由调度、主题/布局控制、双语 i18n 核心
    ├── tools/
    │   ├── hash.js              # 哈希计算（文本/流式文件/HMAC/比对）
    │   ├── totp.js              # 2FA/TOTP 计算与离线二维码识别
    │   ├── timestamp.js         # 时间戳互转与 10 区世界时钟
    │   └── base64.js            # Base64 文本与文件/图片双向编解码
    └── vendor/                  # 本地打包的第三方离线依赖库（零外链）
        ├── jsQR.js
        ├── md5.min.js
        ├── otpauth.umd.min.js
        ├── sha1.min.js
        ├── sha256.min.js
        └── sha512.min.js
```

---

## 安全与隐私架构

1. **网络隔离**：`index.html` 与 `404.html` 均声明严格 `<meta http-equiv="Content-Security-Policy">`，明确禁止 `connect-src`、`object-src`、`form-action` 等外发通道，源码与依赖库内不含 `fetch`、`XMLHttpRequest`、`WebSocket` 或外链资源。
2. **无痕内存模式**：所有输入、密钥、解码结果与对象 URL（`blob:`）仅存在于当前标签页内存，切换工具、清空操作或关闭页面时主动释放，不落盘任何敏感数据。
3. **XSS 防护**：所有动态渲染文本统一经过 HTML 转义或 `textContent` 写入；Base64 还原预览仅允许安全光栅图片格式，不内联渲染 SVG 脚本。

---

## 致谢（内置离线依赖）

- [js-md5](https://github.com/emn178/js-md5) / [js-sha1](https://github.com/emn178/js-sha1) / [js-sha256](https://github.com/emn178/js-sha256) / [js-sha512](https://github.com/emn178/js-sha512)
- [otpauth](https://github.com/hectorm/otpauth)
- [jsQR](https://github.com/cozmo/jsQR)
