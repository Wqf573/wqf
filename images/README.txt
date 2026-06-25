========================================
  七七美甲 — 图片替换说明
========================================

📁 图片文件夹结构：
images/
├── placeholder/          ← 占位图（可删除）
│   ├── work-1.svg ~ work-6.svg
│   ├── about-photo.svg
│   └── wechat-qr.svg
├── (你的真实图片放在 images/ 根目录)
└── README.txt            ← 你正在看的这个文件

========================================
  📸 如何替换图片
========================================

1. 将你的真实图片放入 images/ 文件夹（不是 placeholder/）

2. 打开 index.html，找到对应的 <img> 标签，
   修改 src 属性：

   作品图片（6 张）：
   - 找到 src="images/placeholder/work-1.svg"
   - 改为 src="images/你的文件名.jpg"
   - 建议图片为正方形 (1:1)，至少 400x400 px

   关于我照片：
   - 找到 src="images/placeholder/about-photo.svg"
   - 改为 src="images/你的照片.jpg"
   - 建议 500x500 px 正方形

   微信二维码：
   - 找到 src="images/placeholder/wechat-qr.svg"
   - 改为 src="images/你的二维码.jpg"
   - 正方形即可

3. 全部替换后，可以删除 placeholder/ 文件夹

========================================
  🎨 建议的图片命名
========================================

work-1.jpg    ← 法式裸色
work-2.jpg    ← 樱花手绘
work-3.jpg    ← 花鸟渐变
work-4.jpg    ← 立体花朵
work-5.jpg    ← 珍珠纯白
work-6.jpg    ← 蝴蝶结雕花
about-photo.jpg  ← 美甲师照片
wechat-qr.jpg    ← 微信二维码

========================================
  💡 提示
========================================

- 图片格式支持 JPG、PNG、WebP
- 建议每张图片不超过 500KB，加载更快
- 可以用手机截图微信二维码保存为图片
- 修改 index.html 时搜索 "★★★" 可以快速找到所有需要改的地方
