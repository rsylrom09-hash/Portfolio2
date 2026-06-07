// ============================================
// PROJECTS PAGE — Reuses shared components
// ============================================

// --- GLOBAL CANVAS ---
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
        window.addEventListener('mousemove', (e) => { this.mouseX = e.clientX; this.mouseY = e.clientY; });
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
        const w = window.innerWidth, h = window.innerHeight;
        for (let i = 0; i < this.particleCount; i++) {
            this.particles.push({
                x: Math.random() * w, y: Math.random() * h,
                vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
                size: Math.random() * 2 + 0.5, opacity: Math.random() * 0.4 + 0.1,
                pulseSpeed: Math.random() * 0.02 + 0.005, pulseOffset: Math.random() * Math.PI * 2,
                color: Math.random() > 0.75 ? 'accent' : 'white', glowBoost: 0
            });
        }
    }

    drawParticles(time) {
        const w = window.innerWidth, h = window.innerHeight;
        this.ctx.clearRect(0, 0, w, h);

        this.particles.forEach((p, i) => {
            p.x += p.vx; p.y += p.vy;
            const dx = this.mouseX - p.x, dy = this.mouseY - p.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 200) {
                const force = (200 - dist) / 200;
                p.x -= dx * force * 0.01; p.y -= dy * force * 0.01;
                p.glowBoost = force;
            } else { p.glowBoost *= 0.95; }

            if (p.x < -10) p.x = w + 10; if (p.x > w + 10) p.x = -10;
            if (p.y < -10) p.y = h + 10; if (p.y > h + 10) p.y = -10;

            const pulse = Math.sin(time * p.pulseSpeed + p.pulseOffset) * 0.5 + 0.5;
            const opacity = Math.min(p.opacity * (0.5 + pulse * 0.5) + p.glowBoost * 0.5, 1);
            const size = p.size + p.glowBoost * 3;

            if (p.glowBoost > 0.1) {
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, size + 8, 0, Math.PI * 2);
                this.ctx.fillStyle = `rgba(77, 255, 136, ${p.glowBoost * 0.15})`;
                this.ctx.fill();
            }

            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
            this.ctx.fillStyle = p.color === 'accent'
                ? `rgba(77, 255, 136, ${opacity})`
                : `rgba(255, 255, 255, ${opacity * 0.5})`;
            this.ctx.fill();

            for (let j = i + 1; j < this.particles.length; j++) {
                const p2 = this.particles[j];
                const cdist = Math.sqrt((p.x - p2.x) ** 2 + (p.y - p2.y) ** 2);
                if (cdist < 120) {
                    const connOpacity = (1 - cdist / 120) * 0.08;
                    const glow = Math.max(p.glowBoost, p2.glowBoost);
                    this.ctx.beginPath();
                    this.ctx.moveTo(p.x, p.y); this.ctx.lineTo(p2.x, p2.y);
                    this.ctx.strokeStyle = `rgba(77, 255, 136, ${connOpacity + glow * 0.15})`;
                    this.ctx.lineWidth = 0.5 + glow * 1.5;
                    this.ctx.stroke();
                }
            }
        });
    }

    animate() {
        this.drawParticles(performance.now());
        requestAnimationFrame(() => this.animate());
    }
}

// --- GLOW EFFECT ---
class GlowEffect {
    constructor() {
        this.glow = document.getElementById('glowEffect');
        if (!this.glow || 'ontouchstart' in window) return;
        this.mouseX = -500; this.mouseY = -500;
        this.glowX = -500; this.glowY = -500;
        window.addEventListener('mousemove', (e) => { this.mouseX = e.clientX; this.mouseY = e.clientY; this.glow.classList.add('active'); });
        window.addEventListener('mouseleave', () => { this.glow.classList.remove('active'); });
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

// --- SMOOTH SCROLL ---
class SmoothScroll {
    constructor() {
        this.scrollContent = document.getElementById('scrollContent');
        this.currentScroll = 0; this.targetScroll = 0; this.ease = 0.075; this.scrollHeight = 0;
        this.init();
    }
    init() {
        this.updateHeight();
        window.addEventListener('resize', () => this.updateHeight());
        window.addEventListener('wheel', (e) => { e.preventDefault(); this.targetScroll += e.deltaY * 0.8; this.clampScroll(); }, { passive: false });
        let ts = 0, tss = 0;
        window.addEventListener('touchstart', (e) => { ts = e.touches[0].clientY; tss = this.targetScroll; });
        window.addEventListener('touchmove', (e) => { this.targetScroll = tss + (ts - e.touches[0].clientY) * 1.5; this.clampScroll(); }, { passive: true });
        this.animate();
    }
    updateHeight() { this.scrollHeight = this.scrollContent.scrollHeight - window.innerHeight; }
    clampScroll() { this.targetScroll = Math.max(0, Math.min(this.targetScroll, this.scrollHeight)); }
    animate() {
        this.currentScroll += (this.targetScroll - this.currentScroll) * this.ease;
        if (Math.abs(this.targetScroll - this.currentScroll) < 0.5) this.currentScroll = this.targetScroll;
        this.scrollContent.style.transform = `translate3d(0, ${-this.currentScroll}px, 0)`;
        requestAnimationFrame(() => this.animate());
    }
    scrollTo(t) { this.targetScroll = Math.max(0, Math.min(t, this.scrollHeight)); }
    get scroll() { return this.currentScroll; }
}

// --- CURSOR ---
class CustomCursor {
    constructor() {
        this.cursor = document.getElementById('cursor');
        if (!this.cursor || 'ontouchstart' in window) return;
        this.dot = this.cursor.querySelector('.cursor-dot');
        this.outline = this.cursor.querySelector('.cursor-outline');
        this.cursorText = this.cursor.querySelector('.cursor-text');
        this.mouseX = -100; this.mouseY = -100;
        this.dotX = -100; this.dotY = -100;
        this.outlineX = -100; this.outlineY = -100;
        window.addEventListener('mousemove', (e) => { this.mouseX = e.clientX; this.mouseY = e.clientY; });
        this.bindElements();
        this.animate();
    }
    bindElements() {
        document.querySelectorAll('[data-cursor]').forEach(el => {
            el.addEventListener('mouseenter', () => {
                const t = el.getAttribute('data-cursor');
                this.cursor.className = `cursor ${t}`;
                if (t === 'view') this.cursorText.textContent = 'View';
            });
            el.addEventListener('mouseleave', () => { this.cursor.className = 'cursor'; this.cursorText.textContent = ''; });
        });
    }
    animate() {
        this.dotX += (this.mouseX - this.dotX) * 0.3; this.dotY += (this.mouseY - this.dotY) * 0.3;
        this.outlineX += (this.mouseX - this.outlineX) * 0.12; this.outlineY += (this.mouseY - this.outlineY) * 0.12;
        this.dot.style.transform = `translate(${this.dotX - 4}px, ${this.dotY - 4}px)`;
        this.outline.style.transform = `translate(${this.outlineX - 20}px, ${this.outlineY - 20}px)`;
        this.cursorText.style.transform = `translate(${this.outlineX}px, ${this.outlineY}px) translate(-50%, -50%)`;
        requestAnimationFrame(() => this.animate());
    }
}

// --- SCROLL ANIMATIONS ---
class ScrollAnimations {
    constructor(ss) {
        this.ss = ss;
        ['.reveal-text', '.gallery-item', '.project-category'].forEach(sel => {
            const cls = sel === '.reveal-text' ? 'revealed' : 'in-view';
            this.manualCheck(document.querySelectorAll(sel), cls);
        });
    }
    manualCheck(elements, className) {
        const check = () => {
            const scrollY = this.ss.scroll, wh = window.innerHeight;
            elements.forEach(el => {
                const rect = el.getBoundingClientRect();
                if (rect.top + scrollY < scrollY + wh * 0.9) el.classList.add(className);
            });
            requestAnimationFrame(check);
        };
        check();
    }
}

// --- NAVIGATION ---
class Navigation {
    constructor(ss) {
        this.ss = ss;
        this.menuBtn = document.getElementById('menuBtn');
        this.mobileMenu = document.getElementById('mobileMenu');
        this.isOpen = false;
        if (this.menuBtn) this.menuBtn.addEventListener('click', () => {
            this.isOpen = !this.isOpen;
            this.menuBtn.classList.toggle('active');
            this.mobileMenu.classList.toggle('active');
        });
    }
}

// --- GALLERY ITEM TILT ---
class GalleryTilt {
    constructor() {
        if ('ontouchstart' in window) return;
        document.querySelectorAll('.gallery-item').forEach(item => {
            const img = item.querySelector('.gallery-image');
            if (!img) return;
            item.addEventListener('mousemove', (e) => {
                const rect = item.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width;
                const y = (e.clientY - rect.top) / rect.height;
                img.style.transform = `perspective(600px) rotateX(${(y - 0.5) * 6}deg) rotateY(${(x - 0.5) * -6}deg) scale(1.02)`;
                img.style.transition = 'transform 0.1s ease-out';
            });
            item.addEventListener('mouseleave', () => {
                img.style.transform = '';
                img.style.transition = 'transform 0.6s cubic-bezier(0.19, 1, 0.22, 1)';
            });
        });
    }
}

// --- FILTER SYSTEM ---
class FilterSystem {
    constructor() {
        this.buttons = document.querySelectorAll('.filter-btn');
        this.categories = document.querySelectorAll('.project-category');
        this.init();
    }

    init() {
        this.buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                const filter = btn.getAttribute('data-filter');

                // Update active button
                this.buttons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                // Filter categories
                this.categories.forEach(cat => {
                    const catType = cat.getAttribute('data-category');
                    if (filter === 'all' || catType === filter) {
                        cat.classList.remove('hidden');
                        cat.style.display = '';
                    } else {
                        cat.classList.add('hidden');
                        setTimeout(() => {
                            if (cat.classList.contains('hidden')) {
                                cat.style.display = 'none';
                            }
                        }, 600);
                    }
                });

                // Recalculate scroll height
                setTimeout(() => {
                    if (window._smoothScroll) window._smoothScroll.updateHeight();
                }, 700);
            });
        });

        // Hash navigation
        const hash = window.location.hash;
        if (hash) {
            const section = document.querySelector(hash);
            if (section) {
                setTimeout(() => {
                    if (window._smoothScroll) {
                        window._smoothScroll.scrollTo(section.offsetTop - 100);
                    }
                }, 500);
            }
        }
    }
}

// ============================================
// INIT PROJECTS PAGE
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    const globalCanvas = new GlobalCanvas();
    const glowEffect = new GlowEffect();
    const smoothScroll = new SmoothScroll();
    window._smoothScroll = smoothScroll;

    const cursor = new CustomCursor();
    const nav = new Navigation(smoothScroll);
    const scrollAnims = new ScrollAnimations(smoothScroll);
    const galleryTilt = new GalleryTilt();
    const filterSystem = new FilterSystem();

    // Reveal hero text
    setTimeout(() => {
        document.querySelectorAll('.projects-hero .reveal-text').forEach((el, i) => {
            setTimeout(() => el.classList.add('revealed'), i * 120);
        });
    }, 300);

    // Back to top
    const btt = document.getElementById('backToTop');
    if (btt) btt.addEventListener('click', (e) => { e.preventDefault(); smoothScroll.scrollTo(0); });

    // Keyboard
    window.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); smoothScroll.targetScroll += 250; smoothScroll.clampScroll(); }
        if (e.key === 'ArrowUp') { e.preventDefault(); smoothScroll.targetScroll -= 250; smoothScroll.clampScroll(); }
        if (e.key === 'Home') { e.preventDefault(); smoothScroll.scrollTo(0); }
    });

    let rt;
    window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => smoothScroll.updateHeight(), 150); });
});