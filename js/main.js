// ============================================
// GLOBAL CANVAS (Particle System — Full Page)
// ============================================
class GlobalCanvas {
    constructor() {
        this.canvas = document.getElementById('globalCanvas');
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.mouseX = -500;
        this.mouseY = -500;
        this.particleCount = window.innerWidth < 768 ? 50 : 100;
        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
        window.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        });
        this.createParticles();
        this.animate();
    }

    resize() {
        const dpr = Math.min(window.devicePixelRatio, 2);
        this.canvas.width = window.innerWidth * dpr;
        this.canvas.height = window.innerHeight * dpr;
        this.canvas.style.width = window.innerWidth + 'px';
        this.canvas.style.height = window.innerHeight + 'px';
        this.ctx.scale(dpr, dpr);
    }

    createParticles() {
        this.particles = [];
        const w = window.innerWidth;
        const h = window.innerHeight;
        for (let i = 0; i < this.particleCount; i++) {
            this.particles.push({
                x: Math.random() * w,
                y: Math.random() * h,
                baseX: Math.random() * w,
                baseY: Math.random() * h,
                vx: (Math.random() - 0.5) * 0.3,
                vy: (Math.random() - 0.5) * 0.3,
                size: Math.random() * 2 + 0.5,
                opacity: Math.random() * 0.4 + 0.1,
                pulseSpeed: Math.random() * 0.02 + 0.005,
                pulseOffset: Math.random() * Math.PI * 2,
                color: Math.random() > 0.75 ? 'accent' : 'white'
            });
        }
    }

    drawParticles(time) {
        const w = window.innerWidth;
        const h = window.innerHeight;
        this.ctx.clearRect(0, 0, w, h);

        // Get scroll position for parallax offset
        const scrollEl = document.getElementById('scrollContent');
        let scrollOffset = 0;
        if (scrollEl) {
            const transform = scrollEl.style.transform;
            const match = transform.match(/translate3d\(0px,\s*(-?[\d.]+)px/);
            if (match) scrollOffset = Math.abs(parseFloat(match[1]));
        }

        this.particles.forEach((p, i) => {
            p.x += p.vx;
            p.y += p.vy;

            // Mouse interaction
            const dx = this.mouseX - p.x;
            const dy = this.mouseY - p.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 200) {
                const force = (200 - dist) / 200;
                p.x -= dx * force * 0.01;
                p.y -= dy * force * 0.01;

                // Glow boost near cursor
                p.glowBoost = force;
            } else {
                p.glowBoost = (p.glowBoost || 0) * 0.95;
            }

            // Wrap around
            if (p.x < -10) p.x = w + 10;
            if (p.x > w + 10) p.x = -10;
            if (p.y < -10) p.y = h + 10;
            if (p.y > h + 10) p.y = -10;

            // Pulse
            const pulse = Math.sin(time * p.pulseSpeed + p.pulseOffset) * 0.5 + 0.5;
            const currentOpacity = p.opacity * (0.5 + pulse * 0.5);
            const glowBoost = p.glowBoost || 0;

            // Draw particle
            const finalOpacity = Math.min(currentOpacity + glowBoost * 0.5, 1);
            const finalSize = p.size + glowBoost * 3;

            if (p.color === 'accent') {
                // Green glow particle
                if (glowBoost > 0.1) {
                    this.ctx.beginPath();
                    this.ctx.arc(p.x, p.y, finalSize + 8, 0, Math.PI * 2);
                    this.ctx.fillStyle = `rgba(77, 255, 136, ${glowBoost * 0.15})`;
                    this.ctx.fill();
                }
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, finalSize, 0, Math.PI * 2);
                this.ctx.fillStyle = `rgba(77, 255, 136, ${finalOpacity})`;
                this.ctx.fill();
            } else {
                if (glowBoost > 0.1) {
                    this.ctx.beginPath();
                    this.ctx.arc(p.x, p.y, finalSize + 5, 0, Math.PI * 2);
                    this.ctx.fillStyle = `rgba(77, 255, 136, ${glowBoost * 0.1})`;
                    this.ctx.fill();
                }
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, finalSize, 0, Math.PI * 2);
                this.ctx.fillStyle = `rgba(255, 255, 255, ${finalOpacity * 0.5})`;
                this.ctx.fill();
            }

            // Connections
            for (let j = i + 1; j < this.particles.length; j++) {
                const p2 = this.particles[j];
                const cdx = p.x - p2.x;
                const cdy = p.y - p2.y;
                const cdist = Math.sqrt(cdx * cdx + cdy * cdy);
                if (cdist < 120) {
                    const connOpacity = (1 - cdist / 120) * 0.08;
                    const connGlow = Math.max(p.glowBoost || 0, p2.glowBoost || 0);
                    const glowColor = connGlow > 0.1
                        ? `rgba(77, 255, 136, ${connOpacity + connGlow * 0.15})`
                        : `rgba(77, 255, 136, ${connOpacity})`;

                    this.ctx.beginPath();
                    this.ctx.moveTo(p.x, p.y);
                    this.ctx.lineTo(p2.x, p2.y);
                    this.ctx.strokeStyle = glowColor;
                    this.ctx.lineWidth = 0.5 + connGlow * 1.5;
                    this.ctx.stroke();
                }
            }
        });
    }

    animate() {
        const time = performance.now();
        this.drawParticles(time);
        requestAnimationFrame(() => this.animate());
    }
}

// ============================================
// GLOW EFFECT (Cursor background glow)
// ============================================
class GlowEffect {
    constructor() {
        this.glow = document.getElementById('glowEffect');
        if (!this.glow || 'ontouchstart' in window) return;
        this.mouseX = -500;
        this.mouseY = -500;
        this.glowX = -500;
        this.glowY = -500;
        this.init();
    }

    init() {
        window.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
            this.glow.classList.add('active');
        });

        window.addEventListener('mouseleave', () => {
            this.glow.classList.remove('active');
        });

        this.animate();
    }

    animate() {
        this.glowX += (this.mouseX - this.glowX) * 0.08;
        this.glowY += (this.mouseY - this.glowY) * 0.08;
        this.glow.style.left = this.glowX + 'px';
        this.glow.style.top = this.glowY + 'px';
        requestAnimationFrame(() => this.animate());
    }
}

// ============================================
// SMOOTH SCROLL
// ============================================
class SmoothScroll {
    constructor() {
        this.scrollContent = document.getElementById('scrollContent');
        this.currentScroll = 0;
        this.targetScroll = 0;
        this.ease = 0.075;
        this.scrollHeight = 0;
        this.init();
    }

    init() {
        this.updateHeight();
        window.addEventListener('resize', () => this.updateHeight());
        window.addEventListener('wheel', (e) => this.onWheel(e), { passive: false });

        let touchStart = 0, touchStartScroll = 0;
        window.addEventListener('touchstart', (e) => { touchStart = e.touches[0].clientY; touchStartScroll = this.targetScroll; });
        window.addEventListener('touchmove', (e) => {
            const delta = touchStart - e.touches[0].clientY;
            this.targetScroll = touchStartScroll + delta * 1.5;
            this.clampScroll();
        }, { passive: true });

        this.animate();
    }

    updateHeight() {
        this.scrollHeight = this.scrollContent.scrollHeight - window.innerHeight;
    }

    onWheel(e) {
        e.preventDefault();
        this.targetScroll += e.deltaY * 0.8;
        this.clampScroll();
    }

    clampScroll() {
        this.targetScroll = Math.max(0, Math.min(this.targetScroll, this.scrollHeight));
    }

    animate() {
        this.currentScroll += (this.targetScroll - this.currentScroll) * this.ease;
        if (Math.abs(this.targetScroll - this.currentScroll) < 0.5) this.currentScroll = this.targetScroll;
        this.scrollContent.style.transform = `translate3d(0, ${-this.currentScroll}px, 0)`;
        requestAnimationFrame(() => this.animate());
    }

    scrollTo(target) {
        this.targetScroll = Math.max(0, Math.min(target, this.scrollHeight));
    }

    get scroll() { return this.currentScroll; }
}

// ============================================
// CUSTOM CURSOR
// ============================================
class CustomCursor {
    constructor() {
        this.cursor = document.getElementById('cursor');
        if (!this.cursor) return;
        this.dot = this.cursor.querySelector('.cursor-dot');
        this.outline = this.cursor.querySelector('.cursor-outline');
        this.cursorText = this.cursor.querySelector('.cursor-text');
        this.mouseX = -100; this.mouseY = -100;
        this.dotX = -100; this.dotY = -100;
        this.outlineX = -100; this.outlineY = -100;
        if (!('ontouchstart' in window)) this.init();
    }

    init() {
        window.addEventListener('mousemove', (e) => { this.mouseX = e.clientX; this.mouseY = e.clientY; });
        this.bindElements();
        this.animate();
    }

    bindElements() {
        document.querySelectorAll('[data-cursor]').forEach(el => {
            el.addEventListener('mouseenter', () => {
                const type = el.getAttribute('data-cursor');
                this.cursor.className = `cursor ${type}`;
                if (type === 'view') this.cursorText.textContent = 'View';
            });
            el.addEventListener('mouseleave', () => {
                this.cursor.className = 'cursor';
                this.cursorText.textContent = '';
            });
        });
    }

    animate() {
        this.dotX += (this.mouseX - this.dotX) * 0.3;
        this.dotY += (this.mouseY - this.dotY) * 0.3;
        this.outlineX += (this.mouseX - this.outlineX) * 0.12;
        this.outlineY += (this.mouseY - this.outlineY) * 0.12;
        this.dot.style.transform = `translate(${this.dotX - 4}px, ${this.dotY - 4}px)`;
        this.outline.style.transform = `translate(${this.outlineX - 20}px, ${this.outlineY - 20}px)`;
        this.cursorText.style.transform = `translate(${this.outlineX}px, ${this.outlineY}px) translate(-50%, -50%)`;
        requestAnimationFrame(() => this.animate());
    }
}

// ============================================
// LOADER
// ============================================
class Loader {
    constructor(onComplete) {
        this.loader = document.getElementById('loader');
        if (!this.loader) { if (onComplete) onComplete(); return; }
        this.counter = document.getElementById('loader-number');
        this.greetingText = document.getElementById('greetingText');
        this.onComplete = onComplete;
        this.count = 0;
        this.greetings = ['Hello', 'Kumusta', 'Bonjour', 'こんにちは', '你好', 'Hola'];
        this.greetingIndex = 0;
        this.init();
    }

    init() {
        this.loader.classList.add('loading');
        this.cycleGreetings();
        this.countUp();
    }

    cycleGreetings() {
        this.greetingInterval = setInterval(() => {
            this.greetingIndex = (this.greetingIndex + 1) % this.greetings.length;
            if (this.greetingText) {
                this.greetingText.style.opacity = '0';
                this.greetingText.style.transform = 'translateY(-10px)';
                setTimeout(() => {
                    this.greetingText.textContent = this.greetings[this.greetingIndex];
                    this.greetingText.style.opacity = '1';
                    this.greetingText.style.transform = 'translateY(0)';
                }, 200);
            }
        }, 500);
    }

    countUp() {
        const interval = setInterval(() => {
            this.count += Math.floor(Math.random() * 4) + 1;
            if (this.count >= 100) {
                this.count = 100;
                clearInterval(interval);
                clearInterval(this.greetingInterval);
                setTimeout(() => this.complete(), 600);
            }
            this.counter.textContent = this.count;
        }, 45);
    }

    complete() {
        this.loader.classList.add('loaded');
        setTimeout(() => { this.loader.style.display = 'none'; if (this.onComplete) this.onComplete(); }, 1200);
    }
}

// ============================================
// SCROLL ANIMATIONS
// ============================================
class ScrollAnimations {
    constructor(smoothScroll) {
        this.smoothScroll = smoothScroll;
        this.init();
    }

    init() {
        const selectors = [
            { sel: '.reveal-text', cls: 'revealed' },
            { sel: '.project-item', cls: 'in-view' },
            { sel: '.service-card', cls: 'in-view' },
            { sel: '.skill-category', cls: 'in-view' },
            { sel: '.stat-item', cls: 'in-view' },
            { sel: '.gallery-item', cls: 'in-view' },
        ];
        selectors.forEach(({ sel, cls }) => {
            this.manualCheck(document.querySelectorAll(sel), cls);
        });
        this.setupParallax();
        this.setupCountUp();
    }

    manualCheck(elements, className) {
        const check = () => {
            const scrollY = this.smoothScroll.scroll;
            const wh = window.innerHeight;
            elements.forEach(el => {
                const rect = el.getBoundingClientRect();
                const elTop = rect.top + scrollY;
                if (elTop < scrollY + wh * 0.9) el.classList.add(className);
            });
            requestAnimationFrame(check);
        };
        check();
    }

    setupParallax() {
        const shapes = document.querySelectorAll('.project-3d-shape');
        const animate = () => {
            shapes.forEach(shape => {
                const parent = shape.closest('.project-item');
                if (!parent) return;
                const rect = parent.getBoundingClientRect();
                shape.style.transform = `translateY(${rect.top * 0.04}px)`;
            });
            requestAnimationFrame(animate);
        };
        animate();
    }

    setupCountUp() {
        const nums = document.querySelectorAll('.stat-number[data-count]');
        const check = () => {
            const scrollY = this.smoothScroll.scroll;
            const wh = window.innerHeight;
            nums.forEach(el => {
                const rect = el.getBoundingClientRect();
                if (rect.top + scrollY < scrollY + wh * 0.9 && !el.classList.contains('counted')) {
                    el.classList.add('counted');
                    this.animateCount(el);
                }
            });
            requestAnimationFrame(check);
        };
        check();
    }

    animateCount(el) {
        const target = parseInt(el.getAttribute('data-count'));
        const start = performance.now();
        const duration = 1500;
        const update = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(eased * target);
            if (progress < 1) requestAnimationFrame(update);
        };
        requestAnimationFrame(update);
    }
}

// ============================================
// NAVIGATION
// ============================================
class Navigation {
    constructor(smoothScroll) {
        this.smoothScroll = smoothScroll;
        this.menuBtn = document.getElementById('menuBtn');
        this.mobileMenu = document.getElementById('mobileMenu');
        this.nav = document.getElementById('nav');
        this.isMenuOpen = false;
        this.init();
    }

    init() {
        if (this.menuBtn) this.menuBtn.addEventListener('click', () => this.toggleMenu());
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const href = link.getAttribute('href');
                if (href === '#') { this.smoothScroll.scrollTo(0); }
                else {
                    const target = document.querySelector(href);
                    if (target) this.smoothScroll.scrollTo(target.offsetTop);
                }
                if (this.isMenuOpen) this.toggleMenu();
            });
        });
    }

    toggleMenu() {
        this.isMenuOpen = !this.isMenuOpen;
        this.menuBtn.classList.toggle('active');
        this.mobileMenu.classList.toggle('active');
    }

    showNav() { this.nav.classList.add('visible'); }
}

// ============================================
// MAGNETIC ELEMENTS
// ============================================
class MagneticElements {
    constructor() {
        if ('ontouchstart' in window) return;
        document.querySelectorAll('.nav-links a, .social-link, .back-to-top').forEach(el => {
            el.addEventListener('mousemove', (e) => {
                const rect = el.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                el.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
            });
            el.addEventListener('mouseleave', () => {
                el.style.transform = 'translate(0, 0)';
                el.style.transition = 'transform 0.5s cubic-bezier(0.19, 1, 0.22, 1)';
                setTimeout(() => { el.style.transition = ''; }, 500);
            });
        });
    }
}

// ============================================
// MARQUEE SPEED
// ============================================
class MarqueeEffect {
    constructor(smoothScroll) {
        this.smoothScroll = smoothScroll;
        this.marqueeInner = document.querySelector('.marquee-inner');
        this.lastScroll = 0;
        this.currentSkew = 0;

        const animate = () => {
            const delta = this.smoothScroll.scroll - this.lastScroll;
            const targetSkew = Math.max(-3, Math.min(3, delta * 0.2));
            this.currentSkew += (targetSkew - this.currentSkew) * 0.1;
            if (this.marqueeInner) this.marqueeInner.style.transform = `skewX(${this.currentSkew}deg)`;
            this.lastScroll = this.smoothScroll.scroll;
            requestAnimationFrame(animate);
        };
        animate();
    }
}

// ============================================
// PROJECT HOVER TILT
// ============================================
class ProjectHoverEffect {
    constructor() {
        if ('ontouchstart' in window) return;
        document.querySelectorAll('.project-item').forEach(project => {
            const image = project.querySelector('.project-image');
            if (!image) return;
            project.addEventListener('mousemove', (e) => {
                const rect = project.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width;
                const y = (e.clientY - rect.top) / rect.height;
                image.style.transform = `perspective(800px) rotateX(${(y - 0.5) * 8}deg) rotateY(${(x - 0.5) * -8}deg) scale(1.03)`;
                image.style.transition = 'transform 0.1s ease-out';
            });
            project.addEventListener('mouseleave', () => {
                image.style.transform = 'perspective(800px) rotateX(0) rotateY(0) scale(1)';
                image.style.transition = 'transform 0.6s cubic-bezier(0.19, 1, 0.22, 1)';
            });
        });
    }
}

// ============================================
// PHOTO TILT
// ============================================
class PhotoTiltEffect {
    constructor() {
        if ('ontouchstart' in window) return;
        const frame = document.querySelector('.photo-frame');
        if (!frame) return;
        frame.addEventListener('mousemove', (e) => {
            const rect = frame.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width;
            const y = (e.clientY - rect.top) / rect.height;
            frame.style.transform = `perspective(600px) rotateX(${(y - 0.5) * 10}deg) rotateY(${(x - 0.5) * -10}deg)`;
            frame.style.transition = 'transform 0.1s ease-out';
        });
        frame.addEventListener('mouseleave', () => {
            frame.style.transform = 'perspective(600px) rotateX(0) rotateY(0)';
            frame.style.transition = 'transform 0.6s cubic-bezier(0.19, 1, 0.22, 1)';
        });
    }
}

// ============================================
// INIT
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    const globalCanvas = new GlobalCanvas();
    const glowEffect = new GlowEffect();
    const smoothScroll = new SmoothScroll();

    const loader = new Loader(() => {
        const nav = new Navigation(smoothScroll);
        nav.showNav();
        setTimeout(() => {
            document.querySelectorAll('.hero .reveal-text').forEach((el, i) => {
                setTimeout(() => el.classList.add('revealed'), i * 120);
            });
        }, 200);
    });

    const cursor = new CustomCursor();
    const scrollAnims = new ScrollAnimations(smoothScroll);
    const magnetic = new MagneticElements();
    const marquee = new MarqueeEffect(smoothScroll);
    const projectHover = new ProjectHoverEffect();
    const photoTilt = new PhotoTiltEffect();

    const backToTop = document.getElementById('backToTop');
    if (backToTop) backToTop.addEventListener('click', (e) => { e.preventDefault(); smoothScroll.scrollTo(0); });

    window.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); smoothScroll.targetScroll += 250; smoothScroll.clampScroll(); }
        if (e.key === 'ArrowUp') { e.preventDefault(); smoothScroll.targetScroll -= 250; smoothScroll.clampScroll(); }
        if (e.key === 'Home') { e.preventDefault(); smoothScroll.scrollTo(0); }
        if (e.key === 'End') { e.preventDefault(); smoothScroll.scrollTo(smoothScroll.scrollHeight); }
    });

    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => smoothScroll.updateHeight(), 150);
    });
});