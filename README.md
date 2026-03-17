# Scholar Index Helper

一款功能完善的谷歌浏览器插件，在学术网站上自动显示文献的期刊影响因子、分区信息、SCI/SSCI/EI收录状态等学术评价指标。

## 功能特点

- **多平台支持**：支持 Google Scholar、PubMed、Web of Science、CNKI 知网、万方数据等主流学术网站
- **实时显示**：在浏览文献时自动识别并显示期刊索引信息
- **丰富的指标**：显示影响因子(IF)、JCR分区、中科院分区、SCI/SSCI/EI收录状态
- **美观的界面**：采用现代化的UI设计，非侵入式展示方式
- **可自定义**：支持自定义显示选项和网站启用状态

## 安装方法

### 从源码安装（开发者模式）

1. 下载或克隆本项目到本地
2. 打开 Chrome 浏览器，访问 `chrome://extensions/`
3. 开启右上角的"开发者模式"
4. 点击"加载已解压的扩展程序"
5. 选择项目文件夹
6. 插件安装完成，图标会显示在浏览器工具栏

### 生成图标文件

1. 打开 `icons/generate-icons.html` 文件（在浏览器中）
2. 点击"下载所有图标"按钮
3. 将下载的 PNG 文件放入 `icons` 文件夹
4. 重命名为 `icon16.png`、`icon48.png`、`icon128.png`

## 使用说明

### 基本使用

1. 安装插件后，访问支持的学术网站
2. 在搜索结果或文章详情页，插件会自动显示期刊索引信息
3. 鼠标悬停在迷你徽章上可查看详细信息

### 设置选项

点击插件图标打开弹出窗口，可以：

- 开启/关闭各项指标的显示
- 开启/关闭各网站的插件功能
- 使用期刊查询功能

### 高级设置

点击"更多设置"进入选项页面，可以进行更详细的配置。

## 项目结构

```
scholar-index-helper/
├── manifest.json           # 插件配置文件
├── background.js           # 后台服务脚本
├── content/                # 内容脚本
│   ├── google-scholar.js   # Google Scholar 适配
│   ├── pubmed.js           # PubMed 适配
│   ├── wos.js              # Web of Science 适配
│   ├── cnki.js             # CNKI 知网适配
│   └── wanfang.js          # 万方数据适配
├── utils/                  # 工具模块
│   ├── journal-data.js     # 期刊数据库
│   └── content-utils.js    # 内容脚本工具
├── css/                    # 样式文件
│   └── index-badge.css     # 索引徽章样式
├── popup/                  # 弹出窗口
│   ├── popup.html
│   ├── popup.css
│   └── popup.js
├── options/                # 选项页面
│   ├── options.html
│   ├── options.css
│   └── options.js
└── icons/                  # 图标资源
    ├── icon16.svg
    ├── icon48.svg
    ├── icon128.svg
    └── generate-icons.html # 图标生成工具
```

## 技术架构

### Manifest V3

本插件采用 Chrome 扩展的最新 Manifest V3 规范开发，确保与最新版 Chrome 浏览器的兼容性。

### 核心模块

1. **Background Service Worker**
   - 管理期刊数据库
   - 处理期刊信息查询请求
   - 管理用户设置

2. **Content Scripts**
   - 适配不同学术网站的页面结构
   - 提取文献信息（标题、期刊名、年份等）
   - 在页面中插入索引信息徽章

3. **Popup & Options**
   - 提供用户界面
   - 管理插件设置
   - 提供期刊查询功能

### 数据来源

- 内置期刊数据库：包含常用期刊的基本信息
- CrossRef API：用于查询期刊ISSN信息
- 估算数据：对于未收录期刊，提供估算的索引信息（会标注"估算"）

## 开发指南

### 环境要求

- Chrome 浏览器 88+（支持 Manifest V3）
- 文本编辑器（推荐 VS Code）

### 本地开发

1. 克隆项目到本地
2. 在 Chrome 中加载未打包的扩展
3. 修改代码后，在扩展管理页面点击刷新按钮

### 添加新的网站支持

1. 在 `content/` 目录下创建新的内容脚本文件
2. 实现 `extractJournalInfo` 和 `insertBadge` 函数
3. 在 `manifest.json` 中注册新的 content script
4. 在设置页面添加对应的开关选项

### 期刊数据库扩展

编辑 `utils/journal-data.js` 文件，在 `JOURNAL_DATABASE` 对象中添加新的期刊信息：

```javascript
"journal-key": {
  title: "Journal Title",
  issn: "XXXX-XXXX",
  eissn: "XXXX-XXXX",
  impactFactor: 0.0,
  jcrQuartile: "Q1",
  casQuartile: "1区",
  casSubZone: "TOP",
  isSCI: true,
  isSSCI: false,
  isEI: true,
  category: "Category Name"
}
```

## 性能优化

- 使用 MutationObserver 监听页面变化，避免频繁轮询
- 实现期刊信息缓存，减少重复查询
- 使用防抖函数优化页面处理
- 异步加载，不阻塞页面渲染

## 隐私与安全

- 不收集用户浏览数据
- 不向第三方服务器发送请求（除 CrossRef API 外）
- 所有设置数据存储在本地 Chrome Storage
- 遵循 Chrome 扩展开发最佳实践

## 已知问题

- 部分期刊可能无法准确识别（期刊名称变体较多）
- 动态加载的内容可能需要手动刷新页面
- 估算数据仅供参考，建议通过官方渠道核实

## 更新日志

### v1.0.0 (2024-01)

- 初始版本发布
- 支持 Google Scholar、PubMed、Web of Science、CNKI、万方数据
- 实现基本的期刊索引信息展示功能
- 支持自定义显示设置

## 许可证

MIT License

## 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 联系方式

如有问题或建议，请通过以下方式联系：

- 提交 GitHub Issue
- 发送邮件至：support@example.com
