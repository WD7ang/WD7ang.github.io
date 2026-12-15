# Weidong Tang · Academic homepage

Jekyll / GitHub Pages 个人主页。首页恢复原有 AcademicPages `single` 布局和左侧个人资料栏，使用蓝色与蓝灰色配色；Blog 使用 `academic` 布局。CV 使用独立的 `cv-reference` 布局，整体按用户提供的《Yue Su - Curriculum Vitae.pdf》排版。无需前端打包，旧的 AcademicPages 页面继续可用。

主页导航和个人介绍中的 **CV** 均打开 `/cv/` 英文网页，顶部可切换至 `/cv/zh/` 中文版。两种语言共享 `_includes/cv-content.html` 和同一组内容数据，中文译文保存在数据的 `_zh` 字段，界面文案在 `_data/cv_i18n.json`。在线 CV 是主要入口，各语言另有对应的 PDF 下载／打印选项；PDF 在修改内容后重新导出。

主页将教育与工作、研究经历合并为 **Experience** 时间线。西电学业为主节点，在校期间的 Cardinal AI Lab / InfRec、Alibaba、TeleAI 和 NUS 经历按时间倒序显示在学业节点下；日期使用 `YYYY.MM`。导航仅保留 Experience，旧 `/#education` 链接仍可定位到西电条目。

时间线单独使用自托管 Roboto 字体，避免继承主页圆体。字体来自 Google Fonts，文件与 SIL Open Font License 位于 `assets/fonts/roboto-latin-variable.woff2` 和 `assets/fonts/Roboto-OFL.txt`；主轨为与主页强调色一致的渐隐 3px 蓝线，研究分支为无圆点的 2px 蓝灰虚线。日期与说明使用较深的蓝灰色，角色及说明使用常规字重以提高云层背景上的可读性。

主页正文、导航和页脚共享居中的 1280px 最大宽度，桌面正文约 984px，参考 ziyuguo99.github.io 的阅读宽度；基础字号保持 15px，宽屏保留两侧留白。窗口变窄时容器随可用宽度收缩，侧栏在 925px 以下移至顶部，音乐播放器同步收起。论文卡片根据正文容器宽度在 740px 切换为单列，Blog 封面与时间线在各自可用宽度不足 600px 时切换为窄屏布局。

CV 网页顶部提供 `English / 中文` 切换，其下纵向放置打印和 PDF 下载入口，页脚仅显示版权。顶部操作区和页脚均不出现在打印版中。中英文 CV 的论文标题均只使用英文原题，作者列表保留原文，便于检索。主页 Services 保留 Reviewer，并列出 2026 年西电升学经验分享群负责人经历。CV 的 Services 不显示 Reviewer。

音乐播放器默认音量为 20%；脚本中的初始音量和模板中的滑块、百分比显示保持一致，静音后恢复用户最近设置的非零音量。

首页、中英文 CV 和 PDF 中的论文媒体链接只显示可点击的 Logo。`_data/cv_publications.json` 中的 `media_links` 分别用 `logo`、`url` 和 `label` 指定图片、报道链接和无障碍名称，鼠标悬停时显示名称。论文和讲座均使用紫底的 `images/modelscope-wechat.png`。机智流与智猩猩使用对应公众号的头像原图，保存为 `images/jizhiliu-logo.png`、`images/zhixingxing-logo.png`。机器之心使用[官网品牌图](https://cdn.jiqizhixin.com/assets/global/logo-ec761a87e9b6e17f8a2cb653be0f9a8d252b9cd7ac31a0064f81b433732da019.png)，保存为 `images/jiqizhixin-logo.png`。

首页 Reports、Awards、Services 使用统一的左侧图标列，标题与说明起点对齐；日期位于正文说明后，窄屏自然换行。Awards 的 BYD Logo 使用[比亚迪集团官网原图](https://www.bydglobal.com/material/group-official-website/common/logo.png)，保存为 `images/byd-logo.png`；学业奖学金使用西电校徽 `images/XDU.png`。Services 使用群头像 `images/xidian-admissions-group.png`、用户提供的浪潮俱乐部图标 `images/xidian-inspur-club.png`，以及内置图像生成工具制作的 `images/reviewer-accept-cloud.png`。Reviewer 云图以 ACCEPT 为中心，点击缩略图可查看原图；审稿记录由其下方正文单独维护。

## 本地运行

安装 Ruby 和 Bundler 后：

```sh
bundle install
bundle exec jekyll serve
```

浏览器打开终端显示的地址（默认 `http://127.0.0.1:4000`）。正式构建使用 `bundle exec jekyll build`。`_site/` 是生成目录，不提交。

本次工作区已经配置便携 Ruby，可以在 PowerShell 中执行：

```powershell
& '.\local\rubyinstaller-3.1.7-1-x64\bin\ruby.exe' local/build.rb
```

`local/` 仅供本机预览和检查，已从 Git 和 Jekyll 发布中排除。

## 内容维护

| 内容 | 文件 |
| --- | --- |
| 首页简介、论文卡片、项目、奖项、服务 | `_pages/about.md` |
| 首页 Experience 时间线（教育、工作与研究经历） | `_includes/experience-timeline.html` |
| 导航 | `_data/navigation.yml` |
| 新闻，按新到旧排列 | `_data/news.json` |
| 重设计版经历备份 | `_data/experience.json` |
| 重设计版论文备份 | `_data/publications.json` |
| 在线 CV（英文 / 中文） | `_pages/cv.html` / `_pages/cv-zh.html` |
| 双语 CV 共用内容模板、字段选择与界面文案 | `_includes/cv-content.html` / `_includes/cv-field.html` / `_data/cv_i18n.json` |
| CV 经历、工作要点与导师（原始详细描述留存为数据） | `_data/cv_experience.json` |
| CV 教育信息 | `_data/cv_education.json` |
| CV 论文（完整作者、会议信息与链接） | `_data/cv_publications.json` |
| CV 年月格式显示 | `_includes/cv-date.html` |
| 独立 CV 页面框架 | `_layouts/cv-reference.html` |
| 下载版 CV（英文 / 中文） | `images/cv.pdf` / `images/cv-zh.pdf` |
| 头像 | `images/wx.jpg` |
| 首页全屏星空、地球、人物与外星消息 | `_includes/home-orbit.html` / `assets/js/orbit/` |
| InfRec 经历卡片 Logo（仅鸟形图案） | `images/InfRec.png` |
| GitHub stars 缓存、Scholar citations | `_data/profile_stats.json` |
| 独立统计徽章的指定显示值（CV 不显示徽章） | `_data/cv_stats.json` |
| 纳入 GitHub stars 的论文项目 | `_data/github_projects.json` |
| 原版首页主题补充 / Blog 排版 / CV 与打印排版 | `assets/css/classic-home.css` / `assets/css/academic.css` / `assets/css/cv.css` |

首页论文卡片与完整列表在 `_pages/about.md` 中维护，保留原版切换按钮和图片轮播。两种视图均以 The Trinity、Route Anything 开头；两张卡片的题名、作者与资源链接，以及完整列表的顺序，读取 `_data/cv_publications.json`。Route Anything 概览图保存为 `images/route-anything-overview.png`，来自[官方项目页](https://mikeeeeeeeeeeeeee.github.io/RouteAnything/og-image.png)。`_data/publications.json` 是重设计版本的数据备份，当前首页不读取它。

照片在首页使用圆角头像框。CV 网页和下载版不显示个人照片。原始图片没有被裁剪或修改。

首页的 Canvas 星空固定在整个视口，滚动页面或展开详细介绍时保持原位。导航栏可以暂停动画或单独欣赏星空，按 Esc 或点击右上角关闭按钮返回。宽屏下可点击方块版汤维栋切换活动，点击右侧星系召唤访客。交谈时点击飞船或星系，当前访客会先飞走，下一位再飞来。暂停时可以直接切换到下一位访客的静态对话。窄屏下请先打开独立星空视图，以免误触正文链接。

`assets/js/orbit/traveler.js` 参考首页照片绘制人物和六种活动。飞船接近时，人物会停下当前动作，望向驾驶舱并挥手。`dialogue.js` 为画画、徒步、做饭、弹琴、读书和观星各提供三组对话。双方轮流说四句或六句，人物会配合回复做动作，偶尔也会模仿访客的外星文字。访客离开后，人物从停下的位置继续活动。`scene.js` 分开计时，让交谈期间的炉火、蒸汽和星空保持运动。

`sky.js` 控制行星自转、公转、卫星轨道和远处的旋涡星系。`visitors.js` 绘制八种外星访客，`starship.js` 绘制三款飞船。`journey.js` 规划从行星背后或画面边缘飞入、悬停和飞离的路线。`signal.js` 负责访客顺序、悬停位置和对话节奏。每轮八位访客各出现一次，相邻两轮交界处也会避免重复。访客悬停交谈约 7 至 11 秒，飞离后随机等待 2.5 至 10.5 秒再安排下一次来访。

在独立星空视图中左右拖动地球可以查看不同地区。单击地球旋转 45°，聚焦地球后按左右方向键可微调 15°。暂停时也能转动。地形和居民的位置由 `assets/js/orbit/earth.js` 中的 `makeTerrain` 和 `sites` 定义，人物、动物和交通工具分别由 `people.js`、`animals.js` 和 `transport.js` 绘制。

在 `assets/css/classic-home.css` 中调整 `--home-background-opacity` 和 `--orbit-mask`，可以分别控制动画的整体不透明度和正文区域的淡化程度。独立视图显示原色。系统启用减少动态效果时默认暂停，打印时隐藏背景和控件。

CV 顶部主页链接显示 `wd7ang.github.io`，GitHub 和 Google Scholar 均使用图标与文字链接，不显示 stars、citations 徽章或手机号。CV 不输出自动统计配置，也不请求统计接口。`_data/cv_stats.json` 保留历史指定值；其中 GitHub stars 52 仍供独立 `/images/github-stars.svg` 使用，CV 不显示该数值。

后台统计仍独立运行。GitHub stars 统计 **WD7ang 名下公开仓库 + 已核实的论文项目**，按仓库去重。项目列表在 `_data/github_projects.json` 中维护。

后台 Scholar citations 使用 Google Scholar 的 **Citations / All** 总数，通过定时抓取更新，保存到 `profile-metrics` 分支的 `profile-stats.json`。修改手动统计配置不会恢复 CV 中已移除的徽章。

`.github/workflows/update-profile-stats.yml` 每小时运行一次，也支持在 Actions 页面手动运行；GitHub 调度可能有延迟。工作流、脚本、项目列表或快照推送到 `master` 时也会触发更新。脚本仅使用 Python 标准库，正常访问公开的 GitHub API 和 Scholar 页面；如 Scholar 限流、要求验证码或页面格式变化，会保留上次成功的 citations 与检查日期，不会写成 0，也不会绕过验证。GitHub 只有在所有纳入仓库都成功获取后才更新总数，避免部分接口失败导致总数突然减少。历史缓存必须与当前账号、统计范围和项目列表一致，旧的 owner-only 数值不会覆盖新总数。数据发布到独立的 `profile-metrics` 分支，不修改网站源代码分支；网页直接读取该 JSON，因此统计更新不依赖重新触发 GitHub Pages 构建。

本地只读取统计、不发布到 GitHub：

```sh
python scripts/update-profile-stats.py --output local/profile-stats.json
```

工作流仅使用仓库自带的 `GITHUB_TOKEN`，权限为 `contents: write`；无需在代码中保存密钥。`--publish` 才会创建／更新数据分支中的 JSON，数据未变化时不会提交。

## 发布博客

创建 `_posts/YYYY-MM-DD-title.md`，例如：

```markdown
---
title: "文章标题"
title_en: "Article title"
date: YYYY-MM-DD
category: tech
cover: /images/blog/article-cover.png
---

摘要段落。

正文。
```

博客默认使用 `academic-post` 布局；双语随笔可指定 `layout: essay`。分类使用 `category: tech` 或 `category: essays`，可设置 `cover` 为该文章的封面路径，省略时使用分类封面。

主页只展示“技术博客”和“散文随笔”两张封面入口，分别进入 `/blog/tech/` 和 `/blog/essays/`。`/blog/` 汇总全部文章；列表按日期倒序纵向排列，显示封面、月份、中文标题与英文副标题，点击整张卡片进入正文。未添加文章的分类展示空状态，不生成示例文章。分类入口和文章列表样式位于 `assets/css/books.css`。

## 更新 PDF

1. 修改 `_pages/cv.html` 及 `_data/cv_experience.json` / `_data/cv_education.json` / `_data/cv_publications.json` 中对应的内容与日期。
2. 构建后打开 `/cv/`，点击 **Print / Save as PDF**，选择 A4、100% 缩放、关闭浏览器自动页眉页脚。
3. 将导出的文件保存为 `images/cv.pdf`，再次构建，检查下载按钮。

CV 内容依据用户提供的《汤维栋CV.pdf》及后续补充更新，包含 5 篇 Core Publications、7 篇 Collaborative Publications 和 4 段研究经历。新增的 IndustryBench-MIPU（arXiv:2606.14383）和 EarthVerse（arXiv:2608.23525）由用户提供编号，题名、完整作者顺序及资源链接已由 arXiv 官方页面核对；Scholar 验证码页无法读取，因此未将同名作者检索结果自动导入。IEBench 的正式出版年按 DOI `10.1109/TNSE.2026.3692182` 的注册元数据更正为 2026。网页和两页 A4 下载版均为精简版：教育、经历及工作要点、12 篇论文、项目、奖项与服务；按用户要求移除 Research Details、Biography 和 News。Alibaba 日期为 `05/2026 - 07/2026`；NUS 日期继续采用用户明确确认的主页日期 `10/2024 - 10/2025`（提供的 PDF 中为 `12/2024 - 12/2025`）。

CV 采用参考 PDF 的 Segoe UI 字体、灰黑正文、浅蓝栏目线、页顶蓝粉渐变条和无照片布局。Education、Experience 使用小 logo 与同行右对齐日期，日期统一以 MM.YYYY 显示，区间使用 – 分隔，底层已确认的日期不变。论文按 01–12 连续编号，保留 Core 和 Collaborative 的数据归类，但不再分段显示；前两篇为 Tech Report（The Trinity、Route Anything），随后为其余 4 篇 Core Publications；第 07 篇起按会议、期刊、arXiv 排列，同类按本人作者位次升序；作者姓名用暗红色强调，资源链接以中点分隔。Selected Projects 每个项目仅两行：项目名称（链接到仓库）和接近整行长度的简单介绍。Projects 之后将 Awards、Services 并列，年份与任职日期均放在各条目右侧；奖项包含 2026 年比亚迪奖学金（BYD Scholarship），以及按 2026、2025 分开显示的学业奖学金。页面内容自然展开，不使用内嵌滚动区域。打印使用 A4、15mm 页边距，页码在右下角。NUS 校徽使用 [NUS Computing 官网](https://www.comp.nus.edu.sg/)提供的[透明 PNG](https://www.comp.nus.edu.sg/wp-content/uploads/2023/09/cropped-favicon-192x192.png)，保存为 `images/NUS-crest.png`；主页和 CV 均完整居中显示。NUS 经历下的 `Advised by` 单独由 `_data/cv_experience.json` 的 `advisors_html` 字段维护。每段经历固定 2 条简短工作要点，桌面和打印版每点按实际行宽扩写至接近完整一行，手机端自然换行，由同一文件的 `highlights` 字段维护，网页与两页 PDF 均显示。CV 不加载 `academic.css`，样式和脚本链接携带构建时间，发布后自动获取新版文件。


## 部署

保留现有 GitHub Pages 的发布设置，将改动提交到该仓库配置的发布分支即可。无需切换主机或添加 `.nojekyll`。

本项目基于 AcademicPages / Minimal Mistakes，保留原 MIT License；原主页模板改进由 Weidong Tang 与 Yue Su 合作完成。
