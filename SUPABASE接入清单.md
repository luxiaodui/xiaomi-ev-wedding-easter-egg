# Supabase 新实例启用 · 执行清单

> 用途：把 `galaxy-christmas-tree` 的分享后端，从上游作者的 Supabase 实例切换到你自己的免费实例。
> **保持上游 900MB 配额上限不变**，不做任何逻辑改动。

---

## 阶段一：创建项目（你在 Dashboard 操作）

### 1.1 开通选项核对表

打开 <https://supabase.com/dashboard> → New project，逐项确认：

| # | 选项 | 选什么 | 说明 |
|---|---|---|---|
| 1 | Plan | **Free** | $0，1GB Storage / 500MB DB / 5GB egress |
| 2 | **Region 地区** | **Northeast Asia (Tokyo)** 或 **Singapore** | ⚠️ **最重要，且创建后不可更改**。选美西/欧洲区国内延迟 200-300ms；东京/新加坡约 50-80ms。选错只能删库重建 |
| 3 | Organization | 你已有的 org（`hzefbymddyarwrjjubzu`） | 免费版限 **2 个活跃项目**，注意名额 |
| 4 | Project name | 随意，如 `my-christmas-tree` | 决定 Project Ref |
| 5 | Database password | 强密码，**自己保存** | 后续 `supabase link` 要用，忘了需重置 |
| 6 | 连接字符串 | 勾选生成 | 部署函数时可用 |

### 1.2 免费版两个已知限制（官方文档确认）

- **1 周无活动自动暂停**：项目会变成 paused，需在 dashboard 手动恢复。圣诞节期间天天玩不会触发。
- **限 2 个活跃项目**：Free plan 每个 org 最多 2 个。

---

## 阶段二：取三个值（你发我）

项目创建后，打开 **Settings → API**：

| 值 | 在哪找 | 长什么样 | 我用它做什么 |
|---|---|---|---|
| **Project URL** | Settings → API 顶部 | `https://xxxxx.supabase.co` | 填进 `src/config/supabase.js` |
| **Publishable Key** | Settings → API → Project API keys | `sb_publishable_...`（新格式） | 填进 `src/config/supabase.js` |
| **Project Ref** | 同上，或从 URL 里取 | 20 位小写字母数字 | 部署 Edge Function、link 项目 |

> ⚠️ 要 **publishable key**（`sb_publishable_` 前缀），不是老的 `anon` key。

---

## 阶段三：我接手执行

### 3.1 执行数据库 SQL

**你也可以自己在 SQL Editor 跑**，我准备好文件了：
`D:\workbuddy-work\xmas\galaxy-christmas-tree\supabase\tree-share.sql`（21KB）

在 Dashboard → **SQL Editor → New query** → 粘贴全文 → **Run**。

这一步会**一次性完成**：

| 对象 | 数量 | 说明 |
|---|---|---|
| 数据表 | 8 张 | `tree_shares` / `tree_share_capacity` / `tree_share_quota` / `tree_share_sessions` / `tree_share_objects` / `tree_share_object_refs` / `tree_share_cleanup` / `tree_share_revoked_targets` |
| 事务 RPC | 1 个 | `tree_share_transaction(p_action text, p_input jsonb)`，统一处理 begin/upload/finish/read/revoke/clear |
| 私有存储桶 | 1 个 | `tree-share-photos`（`public=false`，仅 `image/jpeg`，单文件 ≤300KB）—— **SQL 里自带，无需手动建桶** |
| RLS 策略 | 8 张表全部 | 全部 `enable row level security`，仅 `service_role` 直通 |

### 3.2 部署 Edge Function

```bash
npx supabase login                              # 浏览器授权
npx supabase link --project-ref <YOUR_REF>      # 关联项目
npx supabase functions deploy tree-share
```

**然后必须关闭 JWT 校验**（上游 README 第 4 步明确要求）：
Dashboard → Edge Functions → `tree-share` → 详情 → **Verify JWT with legacy secret → 关闭**

> 原因：前端用 publishable key + 匿名浏览器凭证调用，函数内部自行按 `tree_shares` 表权限校验，不走标准 JWT。

### 3.3 切换前端配置

改 `src/config/supabase.js` 两行：
```js
export const SUPABASE_URL = 'https://<YOUR_REF>.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_<...>';
```

### 3.4 验证 + 上线

- 本地起服务，跑完整链路：生成二维码 → 扫码参数 → 读取照片
- `npm run build` → 部署静态站点

---

## 阶段四：核对清单（全部保持上游原样，不改）

| 常量 | 位置 | 值 | 状态 |
|---|---|---|---|
| 全站照片配额 | `supabase/tree-share.sql` | 900,000,000（900MB） | ✅ 保持原样 |
| 全站照片配额 | `supabase/functions/tree-share/validation.mjs` `GLOBAL_LIMIT` | 900_000_000 | ✅ 保持原样（与 SQL 同步） |
| 单浏览器配额 | SQL + `BROWSER_LIMIT` | 20,000,000（20MB） | ✅ 保持原样 |
| 单文件上限 | SQL 桶配置 + `FILE_LIMIT` | 307,200（300KB） | ✅ 保持原样 |
| 单次分享照片数 | `MAX_SHARE_PHOTOS` | 25 | ✅ 保持原样 |
| 照片长边 | 前端压缩 + `validation.mjs` | 900px | ✅ 保持原样 |
| 主题 ID | 前端 `themes.js` ↔ `validation.mjs` `ALLOWED_THEMES` | weddingRed / roseGold / champagne / violetDream | ✅ 已核对一致 |

---

## 风险与回滚

| 项 | 说明 |
|---|---|
| 900MB vs 免费版 1GB | 用户照片累计到 900MB 时新分享会被拒（提示「全站分享空间达到 900MB 上限」）。个人体验场景够用 |
| SQL 执行失败 | 全是 `create table if not exists` / `insert ... on conflict`，可重复执行，不会破坏已有数据 |
| 回滚方式 | 前端 `src/config/supabase.js` 改回上游 URL + key 即可切回作者实例，无需重新部署后端 |
| 数据隔离 | 照片存你的桶，元数据存你的表，作者实例的数据完全不受影响 |

---

## 附：工具链已验证

| 项 | 状态 |
|---|---|
| `npx supabase@latest` | ✅ 3.6.0 可用（免全局安装） |
| Edge Function 依赖 | ✅ `index.ts` 用 `npm:@supabase/supabase-js@2.49.8` specifier，无需 import_map / deno.json |
| 函数文件 | ✅ `index.ts` + `handler.mjs` + `validation.mjs` 三件套完整 |
| 项目测试 | ✅ `npm test` 72/72 通过 |
| 生产构建 | ✅ `npm run build` 成功，产物 41MB |
