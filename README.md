# Lumen · 个人音乐歌单管理系统

一个基于 **Vue 3 + Pinia + localStorage** 的个人音乐歌单管理项目，用于期末作业提交。

## 功能清单

| 序号 | 功能 | 说明 |
| --- | --- | --- |
| 1 | 歌曲展示 | 卡片 / 列表两种视图一键切换，展示歌名、歌手、专辑、时长、收藏状态、评分 |
| 2 | 修改歌曲信息 | 弹窗表单编辑歌名、歌手、专辑、时长（分:秒）、评分、收藏状态 |
| 3 | 添加歌曲 | 同一套表单组件复用于「新增」，带表单校验 |
| 4 | 单条删除 | 卡片 / 列表行上的删除按钮 + 二次确认弹窗 |
| 5 | 批量删除 | 「批量管理」模式勾选多首（支持全选 / 清空），一次性删除并带确认 |
| 6 | 收藏切换 | 爱心按钮即时切换「已收藏 / 未收藏」，可筛选「我的收藏」 |
| 7 | 评分 | 五星评分，点击即改，再次点同一星值取消评分 |
| 8 | 搜索 & 排序 | 按歌名 / 歌手 / 专辑模糊搜索；按添加时间、歌名、歌手、评分、时长排序 |
| 9 | 数据统计 | 曲目总数、已收藏数量、总时长、平均评分实时计算（Pinia getters） |
| 10 | 持久化 | Pinia 状态变更后写入 `localStorage`，刷新 / 重开浏览器数据不丢 |

## 技术栈

- **Vue 3**（`<script setup>` 组合式 API）
- **Pinia**（`defineStore`，state / getters / actions 完整分区）
- **Vite 8** 构建
- **localStorage** 持久化（`store.$subscribe` + 防抖写入）
- 纯 CSS 实现的封面渐变、过渡动画（`transition-group`）、毛玻璃面板，无第三方 UI 库

## 目录结构

```
src/
├── App.vue                    # 页面结构：顶栏、统计、工具栏、卡片/列表、弹窗挂载
├── main.js                    # 应用入口 + Pinia 注册 + 缓存订阅
├── style.css                  # 全局主题变量、背景、过渡动画
├── components/
│   ├── SongCard.vue           # 卡片视图
│   ├── SongRow.vue            # 列表视图行
│   ├── SongDialog.vue         # 新增 / 编辑弹窗
│   ├── ConfirmDialog.vue      # 删除确认弹窗
│   ├── RatingStars.vue        # 五星评分组件
│   └── ToastHost.vue          # 操作提示浮层
├── composables/
│   └── useToast.js            # 轻量提示状态
├── stores/
│   └── playlist.js            # Pinia 歌单 store（增删改查、收藏、评分、筛选排序）
├── data/
│   ├── songs.js               # 初始示例数据
│   └── covers.js              # CSS 封面渐变
└── utils/
    └── format.js              # 时长格式化工具
```

## 本地运行

```bash
npm install
npm run dev      # 开发预览
npm run build    # 生产构建，产物在 dist/
npm run preview  # 预览构建产物
```

## 部署

- Vercel：`main` 分支自动部署
- GitHub Pages：产物发布在 `gh-pages` 分支
