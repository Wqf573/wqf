/* ==========================================================================
   七七美甲 — 交互脚本
   功能：导航、筛选、Lightbox、微信弹窗、滚动动画
   所有代码均有中文注释，方便修改
   ========================================================================== */

(function () {
    'use strict';

    /* ======================================================================
       1. DOM 元素引用（集中管理，修改时只需改这里）
       ====================================================================== */

    // 导航栏
    const navbar = document.getElementById('navbar');
    const navbarToggle = document.getElementById('navbarToggle');
    const navbarMenu = document.getElementById('navbarMenu');
    const navbarLinks = document.querySelectorAll('.navbar__link[data-section]');

    // 画廊筛选
    const galleryFilters = document.getElementById('galleryFilters');
    const galleryItems = document.querySelectorAll('.gallery__item');

    // Lightbox
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');

    // 微信弹窗
    const wechatModal = document.getElementById('wechatModal');
    const bookingBtn = document.getElementById('bookingBtn');
    const modalClose = document.getElementById('modalClose');
    const copyWechatBtn = document.getElementById('copyWechatBtn');
    const wechatId = document.getElementById('wechatId');
    const copyTip = document.getElementById('copyTip');

    // 滚动动画元素
    const animatedElements = document.querySelectorAll('.animate-on-scroll');


    /* ======================================================================
       2. 导航栏交互
       ====================================================================== */

    /**
     * 移动端汉堡菜单 — 展开/收起
     */
    navbarToggle.addEventListener('click', function () {
        const isOpen = navbarMenu.classList.toggle('navbar__menu--open');
        navbarToggle.classList.toggle('navbar__toggle--open', isOpen);

        // 更新无障碍属性
        navbarToggle.setAttribute('aria-label', isOpen ? '关闭菜单' : '打开菜单');
        navbarToggle.setAttribute('aria-expanded', isOpen);
    });

    /**
     * 点击导航链接后自动关闭移动端菜单
     */
    navbarLinks.forEach(function (link) {
        link.addEventListener('click', function () {
            navbarMenu.classList.remove('navbar__menu--open');
            navbarToggle.classList.remove('navbar__toggle--open');
        });
    });

    /**
     * 滚动监听：
     * 1. 导航栏背景加深
     * 2. 当前所在区块对应的导航项高亮
     */
    const sections = [];
    navbarLinks.forEach(function (link) {
        const sectionId = link.getAttribute('data-section');
        const section = document.getElementById(sectionId);
        if (section) {
            sections.push({ id: sectionId, el: section, link: link });
        }
    });

    function onScroll() {
        const scrollY = window.scrollY;

        // --- 导航栏背景切换 ---
        if (scrollY > 50) {
            navbar.classList.add('navbar--scrolled');
        } else {
            navbar.classList.remove('navbar--scrolled');
        }

        // --- 当前区块高亮 ---
        let currentSection = null;
        sections.forEach(function (sec) {
            const rect = sec.el.getBoundingClientRect();
            // 区块顶部接近视口顶部时激活
            if (rect.top <= 120) {
                currentSection = sec.id;
            }
        });

        navbarLinks.forEach(function (link) {
            const sectionId = link.getAttribute('data-section');
            if (sectionId === currentSection) {
                link.classList.add('navbar__link--active');
            } else {
                link.classList.remove('navbar__link--active');
            }
        });
    }

    window.addEventListener('scroll', onScroll, { passive: true });


    /* ======================================================================
       3. 导航链接平滑滚动（带偏移，避免被固定导航栏遮挡）
       ====================================================================== */
    navbarLinks.forEach(function (link) {
        link.addEventListener('click', function (e) {
            // 只处理指向本页面区块的链接
            const href = link.getAttribute('href');
            if (href && href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    const navbarHeight = navbar.offsetHeight;
                    const targetPosition = target.getBoundingClientRect().top + window.scrollY - navbarHeight - 10;
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });

    // 也处理 Hero 区按钮的平滑滚动
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        // 跳过已处理的导航链接
        if (anchor.classList.contains('navbar__link')) return;

        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(anchor.getAttribute('href'));
            if (target) {
                const navbarHeight = navbar.offsetHeight;
                const targetPosition = target.getBoundingClientRect().top + window.scrollY - navbarHeight - 10;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });


    /* ======================================================================
       4. 画廊分类筛选
       ====================================================================== */
    let currentFilter = 'all';

    galleryFilters.addEventListener('click', function (e) {
        const filterBtn = e.target.closest('.gallery__filter');
        if (!filterBtn) return;  // 点击的不是筛选按钮，忽略

        const filterValue = filterBtn.getAttribute('data-filter');

        // 更新按钮激活状态
        document.querySelectorAll('.gallery__filter').forEach(function (btn) {
            btn.classList.remove('gallery__filter--active');
        });
        filterBtn.classList.add('gallery__filter--active');

        // 记录当前筛选
        currentFilter = filterValue;

        // 过滤作品
        galleryItems.forEach(function (item) {
            const category = item.getAttribute('data-category');
            if (filterValue === 'all' || category === filterValue) {
                item.classList.remove('gallery__item--hidden');
                // 重新出现时的小动画
                item.style.animation = 'none';
                item.offsetHeight; // 触发回流
                item.style.animation = '';
            } else {
                item.classList.add('gallery__item--hidden');
            }
        });
    });


    /* ======================================================================
       5. Lightbox 大图预览
       ====================================================================== */
    let lightboxImages = [];    // 当前可预览的图片列表
    let lightboxIndex = 0;      // 当前预览的图片索引

    /**
     * 打开 Lightbox
     * @param {number} index - 当前图片在列表中的索引
     */
    function openLightbox(index) {
        const item = lightboxImages[index];
        if (!item) return;

        // 获取图片信息
        const imgEl = item.querySelector('.gallery__item-img');
        const nameEl = item.querySelector('.gallery__item-name');

        lightboxImg.src = imgEl.src;
        lightboxImg.alt = imgEl.alt;
        lightboxCaption.textContent = nameEl ? nameEl.textContent : '';
        lightboxIndex = index;

        lightbox.classList.add('lightbox--open');
        document.body.style.overflow = 'hidden';  // 禁止背景滚动
    }

    /**
     * 关闭 Lightbox
     */
    function closeLightbox() {
        lightbox.classList.remove('lightbox--open');
        document.body.style.overflow = '';
    }

    /**
     * 切换到上一张
     */
    function prevImage() {
        const newIndex = (lightboxIndex - 1 + lightboxImages.length) % lightboxImages.length;
        openLightbox(newIndex);
    }

    /**
     * 切换到下一张
     */
    function nextImage() {
        const newIndex = (lightboxIndex + 1) % lightboxImages.length;
        openLightbox(newIndex);
    }

    /**
     * 更新可预览图片列表（筛选后重新收集可见图片）
     */
    function updateLightboxImages() {
        lightboxImages = Array.from(galleryItems).filter(function (item) {
            return !item.classList.contains('gallery__item--hidden');
        });
    }

    // 初始化可预览列表
    updateLightboxImages();

    // 点击作品打开 Lightbox
    document.getElementById('galleryGrid').addEventListener('click', function (e) {
        const item = e.target.closest('.gallery__item');
        if (!item || item.classList.contains('gallery__item--hidden')) return;

        // 更新列表（确保筛选后列表正确）
        updateLightboxImages();
        const index = lightboxImages.indexOf(item);
        if (index !== -1) {
            openLightbox(index);
        }
    });

    // 关闭按钮
    lightboxClose.addEventListener('click', closeLightbox);

    // 点击遮罩区域关闭
    lightbox.querySelector('.lightbox__overlay').addEventListener('click', closeLightbox);

    // 上一张 / 下一张
    lightboxPrev.addEventListener('click', prevImage);
    lightboxNext.addEventListener('click', nextImage);

    // 键盘控制
    document.addEventListener('keydown', function (e) {
        if (!lightbox.classList.contains('lightbox--open')) return;

        switch (e.key) {
            case 'Escape':
                closeLightbox();
                break;
            case 'ArrowLeft':
                prevImage();
                break;
            case 'ArrowRight':
                nextImage();
                break;
        }
    });


    /* ======================================================================
       6. 微信预约弹窗
       ====================================================================== */

    /**
     * 打开微信弹窗
     */
    function openWechatModal() {
        wechatModal.classList.add('modal--open');
        document.body.style.overflow = 'hidden';
    }

    /**
     * 关闭微信弹窗
     */
    function closeWechatModal() {
        wechatModal.classList.remove('modal--open');
        document.body.style.overflow = '';
    }

    // 点击预约按钮打开弹窗
    bookingBtn.addEventListener('click', function (e) {
        e.preventDefault();
        openWechatModal();
    });

    // 关闭按钮
    modalClose.addEventListener('click', closeWechatModal);

    // 点击遮罩关闭
    wechatModal.querySelector('.modal__overlay').addEventListener('click', closeWechatModal);

    // ESC 关闭
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && wechatModal.classList.contains('modal--open')) {
            closeWechatModal();
        }
    });

    /**
     * ★★★ 复制微信号 ★★★
     * 修改微信号：找到 index.html 中 id="wechatId" 的元素，修改其文本内容
     */
    copyWechatBtn.addEventListener('click', function () {
        const wechatNumber = wechatId.textContent.trim();

        // 使用 Clipboard API 复制
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(wechatNumber).then(function () {
                copyTip.textContent = '✅ 已复制！去微信粘贴添加好友吧~';
                setTimeout(function () {
                    copyTip.textContent = '';
                }, 3000);
            }).catch(function () {
                // 降级方案：手动选择复制
                fallbackCopy(wechatNumber);
            });
        } else {
            // 兼容旧浏览器
            fallbackCopy(wechatNumber);
        }
    });

    /**
     * 降级复制方案（兼容不支持 Clipboard API 的浏览器）
     */
    function fallbackCopy(text) {
        var textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        try {
            document.execCommand('copy');
            copyTip.textContent = '✅ 已复制！去微信粘贴添加好友吧~';
        } catch (err) {
            copyTip.textContent = '⚠️ 复制失败，请手动搜索微信号';
        }
        document.body.removeChild(textarea);
        setTimeout(function () {
            copyTip.textContent = '';
        }, 3000);
    }


    /* ======================================================================
       7. 滚动动画（Intersection Observer）
       元素进入视口时添加 --visible class，触发 CSS 过渡
       ====================================================================== */

    // 如果需要给元素添加动画，在 HTML 中给元素加上 class="animate-on-scroll"
    // 这里给所有 section__header、service-card、pricing-card、review-card 等
    // 自动加上动画 class（避免手动在每个 HTML 元素上添加）

    const animatableSelectors = [
        '.section__header',
        '.service-card',
        '.pricing-card',
        '.review-card',
        '.about__photo-wrap',
        '.about__text',
        '.gallery__item'
    ];

    animatableSelectors.forEach(function (selector) {
        document.querySelectorAll(selector).forEach(function (el) {
            // 避免重复添加
            if (!el.classList.contains('animate-on-scroll')) {
                el.classList.add('animate-on-scroll');
            }
        });
    });

    // 重新获取动画元素列表
    const allAnimElements = document.querySelectorAll('.animate-on-scroll');

    if ('IntersectionObserver' in window) {
        const observerOptions = {
            root: null,           // 相对于视口
            rootMargin: '0px 0px -60px 0px',  // 元素进入视口 60px 后触发
            threshold: 0.1        // 10% 可见时触发
        };

        const observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-on-scroll--visible');
                    // 元素显示后停止观察（性能优化）
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        allAnimElements.forEach(function (el) {
            observer.observe(el);
        });
    } else {
        // 不支持 IntersectionObserver 的旧浏览器，直接显示所有元素
        allAnimElements.forEach(function (el) {
            el.classList.add('animate-on-scroll--visible');
        });
    }


    /* ======================================================================
       8. 导航栏 "预约" 按钮也触发弹窗
       ====================================================================== */
    const ctaNavLink = document.querySelector('.navbar__link--cta');
    if (ctaNavLink) {
        ctaNavLink.addEventListener('click', function (e) {
            e.preventDefault();
            // 先滚动到 CTA 区块
            const bookingSection = document.getElementById('booking');
            if (bookingSection) {
                const navbarHeight = navbar.offsetHeight;
                const targetPosition = bookingSection.getBoundingClientRect().top + window.scrollY - navbarHeight - 10;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
            // 延迟打开弹窗（等滚动完成）
            setTimeout(openWechatModal, 600);
        });
    }


    /* ======================================================================
       9. 页面加载完成后的初始化
       ====================================================================== */
    // 触发一次滚动检测，初始化导航栏状态
    onScroll();

})();
