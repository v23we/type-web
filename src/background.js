import { presets } from './presets.js';
import { RainShader } from './rain-shader.js';

/**
 * 全屏 Canvas 背景渲染器
 */
export class BackgroundRenderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.currentPreset = null;
        this.targetPreset = null;
        this.transitionProgress = 1; // 1 = no transition in progress
        this.transitionDuration = 800;
        this.transitionStartTime = 0;
        this.animationId = null;
        this.lastTime = 0;

        // WebGL Rain Shader Integration
        this.webglCanvas = document.getElementById('bg-webgl-canvas');
        if (this.webglCanvas) {
            this.rainShader = new RainShader(this.webglCanvas, this.canvas);
            this.webglCanvas.style.opacity = '0';
        }

        this._resize();
        window.addEventListener('resize', () => this._resize());
    }

    _resize() {
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = window.innerWidth * dpr;
        this.canvas.height = window.innerHeight * dpr;
        this.canvas.style.width = window.innerWidth + 'px';
        this.canvas.style.height = window.innerHeight + 'px';
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        this.width = window.innerWidth;
        this.height = window.innerHeight;
    }

    _applyCssVariables(preset) {
        const root = document.documentElement;
        root.style.setProperty('--text-color', preset.textColor);
        root.style.setProperty(
            '--secondary-text-color',
            preset.secondaryTextColor,
        );
        root.style.setProperty('--border-color', preset.borderColor);
        root.style.setProperty('--glass-bg', preset.glassBg);
        root.style.setProperty('--glass-blur', preset.glassBlur);
    }

    setPreset(presetName) {
        const preset = presets[presetName];
        if (!preset) return;
        this.currentPreset = { ...preset };
        this.targetPreset = null;
        this.transitionProgress = 1;
        this._initParticles(preset);
        this._applyCssVariables(preset);

        if (this.rainShader && this.webglCanvas) {
            if (presetName === 'rainy_city') {
                this.webglCanvas.style.display = 'block';
                this.webglCanvas.style.opacity = '1';
                this.rainShader.start();
            } else {
                this.webglCanvas.style.display = 'none';
                this.webglCanvas.style.opacity = '0';
                this.rainShader.stop();
            }
        }
    }

    switchPreset(presetName, duration = 800) {
        const preset = presets[presetName];
        if (!preset) return;

        if (this.transitionProgress < 1 && this.targetPreset) {
            this.currentPreset = this._interpolatePreset(
                this.transitionProgress,
            );
        }

        this.targetPreset = { ...preset };
        this.transitionDuration = duration;
        this.transitionProgress = 0;
        this.transitionStartTime = performance.now();

        this._initParticlesForTransition(preset);
        this._applyCssVariables(preset);

        if (this.rainShader && this.webglCanvas) {
            if (presetName === 'rainy_city') {
                this.webglCanvas.style.display = 'block';
                this.rainShader.start();
                this.rainShader.setMood('default'); // 重置情绪
            }
        }
    }

    modulateRainMood(mood) {
        if (
            this.currentPreset &&
            this.currentPreset.name === '雨夜' &&
            this.rainShader
        ) {
            this.rainShader.setMood(mood);
        }
    }

    _initParticles(preset) {
        this.particles = [];
        for (let i = 0; i < preset.particleCount; i++) {
            this.particles.push(this._createParticle(preset, true));
        }
    }

    _initParticlesForTransition(preset) {
        const targetCount = preset.particleCount;
        const currentCount = this.particles.length;

        if (targetCount > currentCount) {
            for (let i = 0; i < targetCount - currentCount; i++) {
                this.particles.push(this._createParticle(preset, true));
            }
        } else if (targetCount < currentCount) {
            for (let i = targetCount; i < currentCount; i++) {
                this.particles[i].fading = true;
            }
        }
        // Update active particles to match new direction/shape constraints if necessary
        for (let i = 0; i < Math.min(targetCount, currentCount); i++) {
            this.particles[i].shape = preset.particleShape;
            this.particles[i].direction = preset.particleDirection;
            this.particles[i].speed =
                preset.particleSpeed * (0.5 + Math.random());
        }
    }

    _createParticle(preset, randomY = false) {
        const size =
            preset.particleMinSize +
            Math.random() * (preset.particleMaxSize - preset.particleMinSize);
        return {
            x: Math.random() * this.width,
            y: randomY ? Math.random() * this.height : -size,
            size,
            speed: preset.particleSpeed * (0.5 + Math.random()),
            opacity: 0.3 + Math.random() * 0.7,
            drift: (Math.random() - 0.5) * 0.5,
            wobblePhase: Math.random() * Math.PI * 2,
            wobbleSpeed: 0.005 + Math.random() * 0.02,
            fading: false,
            shape: preset.particleShape,
            direction: preset.particleDirection,
        };
    }

    _interpolateColor(color1, color2, t) {
        const parse = (hex) => {
            const r = parseInt(hex.slice(1, 3), 16);
            const g = parseInt(hex.slice(3, 5), 16);
            const b = parseInt(hex.slice(5, 7), 16);
            return [r, g, b];
        };
        const [r1, g1, b1] = parse(color1);
        const [r2, g2, b2] = parse(color2);
        const r = Math.round(r1 + (r2 - r1) * t);
        const g = Math.round(g1 + (g2 - g1) * t);
        const b = Math.round(b1 + (b2 - b1) * t);
        return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    }

    _interpolatePreset(t) {
        if (!this.currentPreset || !this.targetPreset)
            return this.currentPreset;
        const c = this.currentPreset;
        const tgt = this.targetPreset;
        const eased = this._easeInOutCubic(t);

        return {
            ...c, // 保持原有的不可插值属性
            gradientColors: c.gradientColors.map((color, i) =>
                this._interpolateColor(color, tgt.gradientColors[i], eased),
            ),
            particleColor: tgt.particleColor,
            particleCount: Math.round(
                c.particleCount + (tgt.particleCount - c.particleCount) * eased,
            ),
            fogOpacity: c.fogOpacity + (tgt.fogOpacity - c.fogOpacity) * eased,
            fogColor: tgt.fogColor,
            brightness: c.brightness + (tgt.brightness - c.brightness) * eased,
            ambientGlow: tgt.ambientGlow,
            name: tgt.name,
            particleShape: tgt.particleShape,
            particleDirection: tgt.particleDirection,
        };
    }

    _easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    start() {
        this.lastTime = performance.now();
        const loop = (time) => {
            const dt = (time - this.lastTime) / 1000;
            this.lastTime = time;
            this._update(dt, time);
            this._draw(time);
            this.animationId = requestAnimationFrame(loop);
        };
        this.animationId = requestAnimationFrame(loop);
    }

    stop() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    _update(dt, time) {
        if (this.transitionProgress < 1 && this.targetPreset) {
            const elapsed = time - this.transitionStartTime;
            this.transitionProgress = Math.min(
                1,
                elapsed / this.transitionDuration,
            );

            if (this.rainShader && this.webglCanvas) {
                const eased = this._easeInOutCubic(this.transitionProgress);
                if (this.targetPreset.name === presets.rainy_city.name) {
                    this.webglCanvas.style.opacity = eased.toString();
                } else if (
                    this.currentPreset &&
                    this.currentPreset.name === presets.rainy_city.name
                ) {
                    this.webglCanvas.style.opacity = (1 - eased).toString();
                    if (this.transitionProgress >= 1) {
                        this.rainShader.stop();
                        this.webglCanvas.style.display = 'none';
                    }
                }
            }

            if (this.transitionProgress >= 1) {
                this.currentPreset = { ...this.targetPreset };
                this.targetPreset = null;
                this.particles = this.particles.filter((p) => !p.fading);
            }
        }

        for (const p of this.particles) {
            if (p.fading) {
                p.opacity -= dt * 0.5;
            }

            const dir = p.direction;
            const baseSpeed = p.speed * 60 * dt;

            if (dir === 'down-left') {
                p.y += baseSpeed * 2.5;
                p.x -= baseSpeed * 0.5;
            } else if (dir === 'snow') {
                p.y += baseSpeed;
                p.x += Math.sin(p.wobblePhase) * 1.5;
                p.wobblePhase += p.wobbleSpeed;
            } else if (dir === 'float-right') {
                p.y -= baseSpeed * 0.2;
                p.x += baseSpeed * 1.5 + p.drift;
            } else if (dir === 'float-up') {
                p.y -= baseSpeed;
                p.x += p.drift + Math.sin(p.wobblePhase) * 0.5;
                p.wobblePhase += p.wobbleSpeed;
            } else if (dir === 'still') {
                p.y -= baseSpeed * 0.1;
                p.x += Math.sin(p.wobblePhase) * 0.2;
                p.wobblePhase += p.wobbleSpeed * 0.5;
            } else {
                // float or wobble
                p.y -= baseSpeed;
                p.x += p.drift + Math.sin(p.wobblePhase) * 0.5;
                p.wobblePhase += p.wobbleSpeed;
            }

            // Reset out of bounds
            if (
                p.opacity <= 0 ||
                p.y > this.height + p.size ||
                p.y < -p.size ||
                p.x > this.width + p.size ||
                p.x < -p.size
            ) {
                if (p.fading) {
                    p.opacity = 0;
                } else {
                    p.opacity = 0.3 + Math.random() * 0.7;
                    if (dir === 'down-left' || dir === 'snow') {
                        p.y = -p.size;
                        p.x = Math.random() * this.width * 1.2; // 稍微变宽防止下雨边界空白
                    } else if (dir === 'float-right') {
                        p.x = -p.size;
                        p.y = Math.random() * this.height;
                    } else {
                        p.y = this.height + p.size;
                        p.x = Math.random() * this.width;
                    }
                }
            }
        }
    }

    _draw(time) {
        const ctx = this.ctx;
        const w = this.width;
        const h = this.height;

        const activePreset =
            this.transitionProgress < 1
                ? this._interpolatePreset(this.transitionProgress)
                : this.currentPreset;

        if (!activePreset) return;

        // 1. 绘制渐变背景
        const gradient = ctx.createLinearGradient(0, 0, w * 0.3, h);
        const colors = activePreset.gradientColors;
        colors.forEach((color, i) => {
            gradient.addColorStop(i / (colors.length - 1), color);
        });
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);

        // 2. 绘制环境光辉
        if (activePreset.ambientGlow) {
            const glowX = w * 0.5 + Math.sin(time * 0.0003) * w * 0.1;
            const glowY = h * 0.4 + Math.cos(time * 0.0004) * h * 0.05;
            const glowRadius = Math.min(w, h) * 0.5;
            const glow = ctx.createRadialGradient(
                glowX,
                glowY,
                0,
                glowX,
                glowY,
                glowRadius,
            );
            glow.addColorStop(0, activePreset.ambientGlow);
            glow.addColorStop(1, 'transparent');
            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, w, h);
        }

        // 3. 绘制雾气层
        if (activePreset.fogOpacity > 0) {
            for (let i = 0; i < 3; i++) {
                const fogX =
                    w * 0.5 + Math.sin(time * 0.0001 * (i + 1)) * w * 0.3;
                const fogY =
                    h * (0.3 + i * 0.2) +
                    Math.cos(time * 0.00015 * (i + 1)) * h * 0.05;
                const fogR = Math.min(w, h) * (0.4 + i * 0.15);
                const fog = ctx.createRadialGradient(
                    fogX,
                    fogY,
                    0,
                    fogX,
                    fogY,
                    fogR,
                );
                fog.addColorStop(
                    0,
                    activePreset.fogColor || 'rgba(255,255,255,0.1)',
                );
                fog.addColorStop(1, 'transparent');
                ctx.fillStyle = fog;
                ctx.fillRect(0, 0, w, h);
            }
        }

        // 4. 绘制粒子
        ctx.lineWidth = 1.5;
        for (const p of this.particles) {
            if (p.opacity <= 0) continue;

            const particleColorStr = activePreset.particleColor.replace(
                /[\d.]+\)$/,
                `${p.opacity * parseFloat(activePreset.particleColor.match(/[\d.]+\)$/)[0])})`,
            );

            ctx.beginPath();
            if (p.shape === 'line') {
                const length = p.speed * 8;
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p.x - length * 0.2, p.y + length);
                ctx.strokeStyle = particleColorStr;
                ctx.stroke();
            } else {
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = particleColorStr;
                ctx.fill();
            }
        }

        // 5. 亮度遮罩
        if (activePreset.brightness < 1) {
            ctx.fillStyle = `rgba(0, 0, 0, ${1 - activePreset.brightness})`;
            ctx.fillRect(0, 0, w, h);
        }

        // 6. 轻微暗角
        const vignette = ctx.createRadialGradient(
            w / 2,
            h / 2,
            w * 0.3,
            w / 2,
            h / 2,
            w * 0.8,
        );
        vignette.addColorStop(0, 'transparent');
        vignette.addColorStop(1, 'rgba(0, 0, 0, 0.3)');
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, w, h);
    }
}
