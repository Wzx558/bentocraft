# BentoCraft · 拼图主页

> **零代码、免 AI、像搭积木一样，拖拖拽拽 1 分钟做出属于你的个人网站。**

**BentoCraft** 是一个面向普通人的开源模块化个人主页搭建器。不需要懂 HTML/CSS，不需要会写 Prompt，打开网页或直接安装成 App，通过拖拽一张张精美卡片，即可拼出像 Bento.me 一样好看的个人主页，并支持**一键导出独立 HTML 网页**或**免费部署到 Cloudflare 云端公开访问**。

---

## 核心特性

- **独立三栏全屏工作台（`/studio`）**：左侧为按类别分组、支持搜索的卡片积木库（支持点击加入与跨栏直接拖入画布），中间为电脑 4 列 / 手机 2 列双视口点阵画布，右侧为常驻不遮挡的属性检查器，支持 `⌘Z` 撤销、`⇧⌘Z` 重做与 `⌘K` 快捷命令面板。
- **开箱即用的核心卡片模块**：
  - **个人名片卡片**：支持上传本地照片（客户端自动居中裁剪压缩）或自定义字母 Monogram 徽标、在线状态气泡、城市定位与兴趣标签，提供 `2×2` / `2×1` / `4×1` 多种比例。
  - **社交 / 常用网址卡片**：内置 **14+ 常见平台一键预设**（小红书、微信、B站、抖音、微博、知乎、GitHub、X、Instagram、YouTube、邮箱、博客、小店等）；粘贴任意网址点「自动识别」即可自动抓取网站标题、简介与图标；支持**点击打开链接**或**一键复制微信号/邮箱**两种模式。
  - **分组标题条**：把「联系我」「作品与常用入口」清晰分隔。
- **一键换肤，建筑级审美兜底**：内置 5 套精选主题（瑞士纯白、炭黑极客、冷灰工坊、暖调刊物、青苔森屿）与 3 档建筑圆角（`8px` / `12px` / `16px`），每张卡片也可独立改底色与徽标色（自动计算深浅文字对比度）。
- **可安装的 PWA App**：支持 Chrome / Edge 一键安装到桌面，以及 iOS / macOS Safari 添加到主屏幕 / 程序坞；离线也能继续编辑与保存，后续可直接复用同一套 React + Vite 代码通过 Tauri 打包为 macOS `.dmg` / Windows `.exe` 客户端。
- **双发布模式，零门槛上线**：
  1. **一键导出单文件 HTML**：把头像、样式、卡片和点击复制功能打包成 1 个独立的 `.html` 文件，双击即可浏览，也可直接拖入 Cloudflare Pages / Netlify Drop / GitHub Pages 免费上线。
  2. **可选 Cloudflare Workers + KV 云端发布**：部署后访客打开域名直接看到精美的**公开只读个人主页**；站长输入 `ADMIN_PASSWORD` 解锁即可在线拖拽修改并一键同步全球。

---

## 技术栈

- **前端**：React 19 + TypeScript + Vite 6 + Tailwind CSS v4
- **拖拽引擎**：`@dnd-kit/core` + `@dnd-kit/sortable`（兼容桌面端鼠标、键盘与移动端触摸）
- **图标**：`lucide-react`
- **应用形态**：PWA（Web App Manifest + Service Worker 离线缓存）
- **可选云端后端**：Cloudflare Workers + KV（静态资源托管 + 公开主页读取 + 签名 Cookie 鉴权发布 + SSRF 防护的网址元数据抓取）

---

## 快速开始（本地开发）

```bash
# 1. 安装依赖
npm install

# 2. 启动前端开发预览（自动支持本地免登录拖拽搭建与导出）
npm run dev
```

打开浏览器访问终端提示的 `http://localhost:5173` 即可开始体验！

如需在本地同时联调 Cloudflare Workers 后端（云端发布与服务端抓取图标）：

```bash
cp .dev.vars.example .dev.vars
# 编辑 .dev.vars，设置 ADMIN_PASSWORD=你的强密码

npm run cf:dev
```

---

## 多用户建站平台与免费部署（Cloudflare Workers + D1）

BentoCraft 内置完整的多用户建站后端：
- **邮箱 + 密码注册登录**：PBKDF2-SHA256 密码哈希 + HMAC-SHA256 HttpOnly Cookie，数据存储在 Cloudflare D1（免费额度 5GB / 每天 500 万次读取）。
- **自动创建子域名 + 随机数字域名兜底**：用户可自定义想要的子域名（如 `jack.你的域名.com`）；如果未填写或已被他人占领，自动生成唯一 6 位随机数字域名（如 `739204.你的域名.com`）。
- **顾客自有域名绑定 + 子域名自动 301 指向**：顾客可通过 CNAME 绑定自己的独立域名，系统实时检测 DNS 解析，并支持将默认子域名自动 301 重定向至顾客域名。

### 本地联调（包含 D1 数据库与子域名测试）

```bash
cp .dev.vars.example .dev.vars
npm run cf:dev
```

启动后访问 `http://localhost:8787` 注册账号并发布网站，即可直接通过 `http://<你的子域名>.localhost:8787` 或 `http://localhost:8787/s/<你的子域名>` 访问已发布的个人主页。

### 线上部署到 Cloudflare

1. 创建 D1 数据库并将返回的 `database_id` 填入 `wrangler.toml`：
   ```bash
   npm run db:create
   npm run db:migrate:remote
   ```
2. 修改 `wrangler.toml` 中的 `ROOT_DOMAIN` 为你的主域名（例如 `yourdomain.com`），并设置登录密钥：
   ```bash
   npx wrangler secret put AUTH_SECRET
   ```
3. 执行部署：
   ```bash
   npm run deploy
   ```
4. 在 Cloudflare DNS 中为你的主域名配置泛解析路由：`yourdomain.com`、`www.yourdomain.com` 和 `*.yourdomain.com` 均绑定到本 Worker。
5. （可选）如需自动为顾客自有域名签发 HTTPS 证书，开启 Cloudflare for SaaS（免费额度支持 100 个 Custom Hostnames），再配置 `CF_API_TOKEN` 与 `CF_ZONE_ID` 两个 Secret 即可。

---

## 桌面客户端打包与 GitHub Releases（Tauri v2）

BentoCraft 默认打开即为**桌面客户端风格的交互式流程图引导界面**（01 账号身份 → 02 自定义网页 → 03 域名分配与 301 路由 → 04 自动建站上线），支持直接打包为 macOS `.dmg` 与 Windows `.exe` 安装包发在 GitHub Releases：

### 方式一：GitHub Actions 云端自动构建安装包（推荐，本机无需安装 Rust）

1. 将仓库推送到 GitHub。
2. （可选）在仓库 **Settings → Secrets and variables → Actions → Variables** 中新增 `VITE_API_BASE`（填入你部署好的 Cloudflare Workers 域名，如 `https://bentocraft.yourdomain.com`），打包后的客户端将默认直连你的云端建站服务（用户也可在客户端右上角随时切换服务器地址）。
3. 推送版本标签即可自动构建 macOS（Apple Silicon + Intel）`.dmg` 与 Windows `.exe` 并生成 Draft Release：
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```

### 方式二：本机直接构建安装包

安装 Rust 工具链后直接运行：

```bash
# 本地以桌面客户端窗口启动调试
npm run desktop:dev

# 打包当前系统的 .dmg / .exe 安装包（输出位于 src-tauri/target/release/bundle/）
npm run desktop:build
```

---

## 开源扩展指南：如何开发一个新卡片模块？

BentoCraft 采用**模块化卡片注册表（Card Registry）架构**，非常欢迎社区一起贡献更多好玩的生活与创作卡片（如：图文相册、音乐播放器、文字便签、地图定位、倒计时、作品集等）！

目录结构一览：

```text
src/
├── cards/
│   ├── registry.ts              # 卡片模块注册中心（在这里注册新卡片）
│   ├── profile/                 # 个人名片卡片（渲染组件 + 编辑面板）
│   ├── link/                    # 社交 / 网址卡片（渲染组件 + 编辑面板）
│   └── section/                 # 分组标题条
├── components/                  # 拖拽画布、顶部栏、属性抽屉与各类弹窗
├── data/                        # 主题预设、社交平台预设、示范模板
├── utils/                       # 本地存储、图片压缩、图标抓取、单文件 HTML 导出器
└── worker.js                    # Cloudflare Workers 入口
```

新增一张卡片只需 3 步：
1. 在 `src/types/page.ts` 中定义新的卡片数据结构类型。
2. 在 `src/cards/<你的卡片名>/` 下创建卡片展示组件和可视化编辑组件。
3. 在 `src/cards/registry.ts` 中注册卡片元信息与默认工厂函数，并在 `SortableCardShell.tsx`、`CardInspector.tsx`、`htmlExporter.ts` 中接入渲染即可。

---

## 后续路线图（Roadmap）

- [x] 拖拽网格画布与多尺寸自由切换
- [x] 个人名片卡片（本地头像裁剪压缩 / 表情头像 / 状态 / 标签）
- [x] 社交链接 / 常用网址卡片（14+ 平台一键预设 / 自动抓图标 / 一键复制微信号）
- [x] 5 套一键换肤主题 + 单文件独立 HTML 导出
- [x] PWA 一键安装到手机与电脑桌面
- [x] Cloudflare Workers + KV 可选云端公开主页同步
- [ ] 图文相册 / 作品展示卡片
- [ ] 文字便签 / 公告 / 个人履历卡片
- [ ] Tauri 一键打包 macOS (`.dmg`) / Windows (`.exe`) 桌面客户端
- [ ] 社区卡片插件市场

---

## License

[MIT](./LICENSE) © BentoCraft Contributors
