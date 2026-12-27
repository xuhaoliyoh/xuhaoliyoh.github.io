# Liyoh 的博客

[博客首页](https://xuhaoliyoh.github.io/) · [新建文章](https://github.com/xuhaoliyoh/xuhaoliyoh.github.io/new/main/posts) · [上传 Markdown](https://github.com/xuhaoliyoh/xuhaoliyoh.github.io/upload/main/posts) · [上传图片](https://github.com/xuhaoliyoh/xuhaoliyoh.github.io/upload/main/images) · [查看发布进度](https://github.com/xuhaoliyoh/xuhaoliyoh.github.io/actions)

## 写第一篇文章

在 `posts/` 下新建 `weekend.md`，也可以直接上传自己写好的 Markdown 文件。文件名决定文章的网址，中文也可以。最简单的一篇只要这样写。

```markdown
# 周末散步

路口新开了一家花店，门前放着两桶向日葵。
```

提交到 `main` 后，GitHub Actions 会重新生成静态 HTML 和 RSS，更新首页、分类、归档及搜索，再发布到 GitHub Pages。首页默认使用第一个一级标题、第一段文字和第一张图片。纯文字也能发布。

## 加入图片

先把 `sunflower.jpg` 上传到仓库的 `images/` 目录。然后在文章里另起一段，写上下面这一行。

```markdown
![门口的两桶向日葵](../images/sunflower.jpg)
```

文件名要和图片大小写一致。文件名有空格时可以写成 `![花店](<../images/flower shop.jpg>)`。支持 JPG、PNG、WebP、GIF、AVIF 和 SVG。

文章和图片会公开显示。私密内容请留在电脑上，不要提交到公开仓库。`drafts/` 已加入本地忽略列表。即便标记 `draft: true`，已提交的原文件在仓库中仍然公开。

## 自己指定分类、日期和封面

需要时可以在 Markdown 最上面加一段 YAML，下面各项都能省略。

```markdown
---
date: 2026-12-26
category: 随笔
description: 一段想在首页显示的文字。
cover: ../images/notebook.webp
---

# 给自己留一块写字的地方

这里写正文。
```

- `title` 可以直接指定标题。没有一级标题时，默认使用文件名。
- `date` 接受 `YYYY-MM-DD`。未填写时先找文件名开头的日期，再取文件首次提交的北京时间。新文件本地预览按修改时间显示。
- `category` 默认为随笔。写技术文章可以填 `category: 技术`。首页和归档固定显示「全部」「随笔」「技术」，其他分类会随文章自动添加。点击阅读页标题下的分类可以查看同类文章。
- `cover: false` 可以隐藏封面。正文里没有出现过的封面图也会显示在阅读页标题旁。
- `draft: true` 让文章暂时不出现在博客里。
- 修改 [about.md](about.md) 可以更新关于页。编辑或删除 `posts/` 中对应的 Markdown 文件就能修改或移除文章。`images/coast-smile.webp` 是首页背景，请保留它。

## 本地预览

使用 Node.js 24 或更新版本。在项目根目录运行下列命令。

```sh
npm ci
npm start
```

打开 [本地预览](http://127.0.0.1:4321/)。保存文章后刷新浏览器即可。按 `Ctrl+C` 停止服务。`npm run build` 生成 `_site/`，之后可以运行 `npm test` 检查图片和链接。只提交源文件。

## 首次部署与排错

发布目标是 `xuhaoliyoh/xuhaoliyoh.github.io`。在仓库的 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。推送到 `main` 或手动运行“发布博客”工作流，成功后访问 [博客首页](https://xuhaoliyoh.github.io/)。

如果发布失败，打开仓库的 Actions，找到失败的步骤。提示“找不到”时检查文件路径和字母大小写，日期报错时检查年、月、日。修正后再次提交即可。
