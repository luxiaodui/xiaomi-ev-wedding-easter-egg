# Galaxy Wedding · 星河粒子婚礼囍字

> 一个可在浏览器中直接运行的互动 3D 婚礼囍字：8 万+ 星河粒子、摄像头手势控制、照片粒子烟花、可编辑祝福文字、3D 圆形照片画廊，以及免登录二维码分享。

**在线体验：** <https://gift.guessv.com> · 备用：<https://galaxy-christmas-tree.pages.dev>

---

## 一、效果预览

| 星河圣诞树与绚丽烟花 | 定制粒子文字烟花祝福 |
| :---: | :---: |
| <img src="./docs/images/preview-tree-fireworks.jpg" alt="星河圣诞树与绚丽烟花" width="420" /> | <img src="./docs/images/preview-blessing-text.jpg" alt="定制粒子文字烟花祝福" width="420" /> |

| 纯粒子烟花秀 · 星河绽放 | 星云散开 · 漫天流萤 |
| :---: | :---: |
| <img src="./docs/images/preview-fireworks-particles.jpg" alt="纯粒子烟花秀" width="420" /> | <img src="./docs/images/preview-nebula-scatter.jpg" alt="星云散开" width="420" /> |

---

## 二、它能做什么

### 1. 视觉与动画

- **生长开场动画**：粒子自下而上聚合成双喜字，配合轻量 HDR Bloom（1/4 分辨率 3-Pass 泛光），兼顾观感与帧率。
- **8 万+ 分层粒子结构**：12 圈波纹底座、四旋臂星盘、双喜字描边流光、金色光环、花瓣飘落、流星与 SDF 顶星。
- **4 套婚庆主题**：中式红金、玫瑰粉金、香槟流光、紫霞梦境，支持平滑过渡。
- **点击画布撒星光**：鼠标点击或触屏轻点，产生 3D 星光粒子与脉冲波纹。

### 2. 摄像头手势交互

基于 MediaPipe HandLandmarker，模型与 wasm 均本地托管，不依赖境外 CDN。

| 手势 | 效果 |
| --- | --- |
| ✊ 握拳 | 粒子聚合成双喜字 |
| 🖐 张掌 | 散开为 3D 星云，浮现照片画廊 |
| 🤏 捏合 | 精准抓取 / 放回照片（无照片时撒落星光） |
| 3 → 2 → 1 手势 | 触发照片 / 文字烟花秀倒计时 |
| 移动手掌 | 平滑旋转视角，停手即停 |
| 手距远近 | 动态缩放场景 |

手势预览窗支持收起；未授权摄像头时，所有功能仍可通过鼠标与键盘完成。

### 3. 音乐与音效

- 内置 3 首可切换婚礼曲目：`Canon in C 星河卡农`、`Bridal Chorus 婚礼进行曲`、`Jasmine Flower 茉莉花`。
- 采用钟琴音色、Warm Pad 三和弦与沙锤铃音动态合成，支持一键切歌。
- 真实录制的烟花升空、空中炸响与噼啪尾音立体声样本，以及翻页、散开、聚合、切主题等交互音效。
- 统一默认开启按钮，等待粒子首帧渲染后同步起播；适配 iOS 静音键播放会话与微信内置浏览器解锁。

### 4. 祝福与烟花

- **可编辑婚礼祝福**：点击左上角艺术字标题直接修改，或通过工具栏「祝福」编辑逐字寄语、落款署名与烟花文字，自动保存到本地。
- **照片粒子烟花秀**：点击「烟花秀」或比出 3→2→1 手势后进入倒计时；上传的照片会依次采样为 3D 粒子烟花绽放（支持单张居中、双张并排与移动端多组联放）。
- **粒子文字烟花**：未上传照片时，可将定制的祝福者名字与寄语炸成文字烟花。

### 5. 3D 圆形照片画廊

- 最多上传 25 张个人照片，或生成示例贺卡。
- IndexedDB 本地持久化 + sRGB 色彩规范化，刷新后照片仍在。
- 囍字形态下保持隐藏；星云散开态以圆形流金光环徽章优雅浮现，点击、按 `G` 或捏合可放大观赏。

### 6. 二维码云端分享

- 从「照片」挂件点击「分享婚礼」，选择照片或纯文字祝福即可生成免登录分享二维码。
- 支持一键保存海报 / 移动端系统分享。
- 本浏览器可在「管理分享」中重新打开二维码或撤销链接。
- 分享链接形如 `https://gift.guessv.com/?s=<shareId>`，无需任何附加参数。

### 7. 移动端适配

- 支持一键切换横屏 / 全屏，点击画布可同步隐藏或展开控制按钮。
- 触摸旋转、双指缩放、单指轻点撒星光均已适配。

---

## 三、操作指南

### 鼠标 / 触摸

| 操作 | 功能 |
| --- | --- |
| 鼠标拖拽 / 单指滑动 | 旋转 3D 视角 |
| 滚轮 / 双指捏合 | 缩放远近 |
| 点击画布 | 撒落 3D 星光粒子与脉冲波纹 |
| 移动端点击画布 | 同步切换控制按钮显隐 |

### 键盘快捷键

| 按键 | 功能 |
| --- | --- |
| `Space` | 暂停 / 继续自动旋转 |
| `I` | 重播开场动画 |
| `X` / `2` | 切换「囍字 ↔ 星云散开」 |
| `T` / `1` | 切回囍字形态 |
| `G` / `Esc` | 抓取最近照片（无照片时打开管理）/ 退出聚焦或停止烟花秀 |
| `M` | 开启 / 静音音乐与音效 |
| `N` | 切换内置婚礼曲目 |
| `R` / `F` / `H` | 重置视角 / 切换全屏 / 收起或展开工具栏 |

---

## 四、技术架构

```
galaxy-christmas-tree/
├── index.html                     入口页面与各类弹窗
├── src/
│   ├── main.js                    应用装配
│   ├── style.css                  全局样式
│   ├── config/
│   │   ├── themes.js              4 套星河主题配色
│   │   ├── tracks.js              3 首婚礼曲定义
│   │   └── supabase.js            分享后端连接配置
│   ├── scene/
│   │   ├── Experience.js          场景总控：渲染循环 / 形态切换 / 烟花调度
│   │   ├── TreeParticles.js       树体粒子系统（核心）
│   │   ├── PhotoFireworks.js      照片粒子烟花
│   │   ├── PhotoWall.js           圆形流金照片画廊
│   │   ├── RibbonMesh.js          螺旋绸带
│   │   ├── SparkBurst.js          点击撒星光
│   │   └── ShootingStar.js        流星
│   ├── interaction/
│   │   ├── HandController.js      手势状态机
│   │   └── MediaPipeAssetLoader.js 模型 / wasm 加载
│   ├── storage/
│   │   ├── PhotoStore.js          IndexedDB 照片持久化
│   │   └── TreeShare.js           分享客户端
│   ├── ui/
│   │   ├── Controls.js            工具栏 / 形态栏 / 设置面板
│   │   ├── BlessingFinale.js      祝福编辑与文字烟花
│   │   ├── TreeShareDialog.js     分享对话框
│   │   ├── TreeSharePoster.js     分享海报
│   │   └── MobileLandscape.js     移动端横屏
│   └── audio/SoundEngine.js       婚礼曲合成 + 烟花音效
├── public/
│   ├── audio/fireworks/           烟花音效样本
│   └── mediapipe/                 手部模型 + wasm（本地托管）
├── supabase/                      分享后端部署清单
│   ├── tree-share.sql             8 张表 + 事务 RPC + 私有存储桶
│   └── functions/tree-share/      Edge Function
├── scripts/e2e-share-test.mjs     分享链路端到端测试
├── tests/                         单元测试
└── docs/images/                   效果预览图
```

**技术栈**：Vite · Three.js（WebGL2 / GLSL ES 3.00）· MediaPipe Tasks Vision · Supabase（PostgreSQL + Storage + Edge Functions）· Cloudflare Pages。

---

## 五、本地开发

```bash
npm install
npm run dev      # 开发服务器 → http://127.0.0.1:5173
npm test         # 单元测试（74 项）
npm run build    # 生产构建 → dist/
npm run preview  # 预览生产构建
npm run test:e2e # 分享链路端到端验证（需配置后端）
```

生产构建约 41MB，包含 MediaPipe 模型与 wasm，全部本地托管。

---

## 六、分享后端与部署

分享数据存储在自建的 Supabase 免费实例中，照片进入私有桶 `tree-share-photos`，元数据进入 `tree_shares` 等 8 张表。前端仅持有 publishable key，无法直接读写数据；所有操作经由 `tree-share` Edge Function，并在函数内完成凭证与权限校验。

- 后端部署步骤见 [supabase/README.md](./supabase/README.md)
- 完整部署与验证记录见 [部署说明.md](./部署说明.md)
- 静态站点托管于 Cloudflare Pages，短域名 `gift.guessv.com` 通过 CNAME 绑定

**配额**：全站照片累计 900MB、单浏览器 20MB、单文件 300KB、单次分享最多 25 张。

---

## 七、支持作者

做这个真的花了不少心思～如果这份婚礼祝福，给你或者你在乎的人带去了一点浪漫和快乐，那我就太开心了。要是你觉得还不错，扫下面的码请我喝杯咖啡，就是对我最大的鼓励啦，谢谢你玩过它！

<img src="./docs/images/support-qr.jpg" alt="支持作者·支付宝收款码" width="220" />

---

粒子效果作者：GitHub 仓库 `github.com/zwxll` · 抖音号 `Vvxxx1223`
