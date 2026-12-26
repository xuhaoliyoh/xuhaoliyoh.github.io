---
date: 2026-12-26
category: 技术
cover: ../images/computer.webp
description: 一篇文章、两张图片，从本地预览到 GitHub Pages，图片路径怎么写才能一直有效？
---

# 用 Markdown 写博客，图片应该放在哪？

有一种挺扫兴的情况。写文章时，每张图都好好的，发出去以后，别人只能看见图片说明。

先看看括号里那串地址。如果它以 `file:///` 开头，阅读器就会到当前这台电脑里找文件。读者的电脑里当然没有你的那张照片。

## 让文章和图片一起走

这个博客里，文章都放进 `posts`，图片放进旁边的 `images`。比如下面这两个文件夹。

```text
posts/
  markdown.md
images/
  computer.webp
  notebook.webp
```

从文章出发，先回到上一级目录，再进入图片文件夹。写成 Markdown 就是这样。

```markdown
![傍晚书桌上的电脑](../images/computer.webp)
![窗边的笔记本](../images/notebook.webp)
```

第一行渲染出来是这张图。

![傍晚亮起的电脑屏幕，旁边是一盏暖黄色台灯](../images/computer.webp)

## 为什么发布后也能用

构建时，`posts/markdown.md` 变成了 `posts/markdown.html`。后缀换了，目录层级没动。对这两个文件而言，`../images/` 都指向同一个地方。

还有一个容易漏掉的细节。如果照片实际叫 `Desk.JPG`，引用时就不要写成 `desk.jpg`。本地文件系统有时会宽容地放过这个差别，线上却会找不到文件。
