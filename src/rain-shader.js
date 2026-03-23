/**
 * 基于 WebGL2 的原生 Shadertoy Wrapper
 * 原封不动地执行 Heartfelt Shader，并将 bg-canvas 作为背景贴图 (iChannel0)
 */

const vsSource = `#version 300 es
in vec2 a_position;
void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const fsSource = `#version 300 es
precision highp float;
out vec4 outColor;

uniform vec3 iResolution;
uniform float iTime;
uniform vec4 iMouse;
uniform sampler2D iChannel0;

uniform float u_RainIntensity;
uniform float u_GlassWetness;
uniform vec3 u_AtmosphereTint;
uniform float u_BgClarity;

// ============== 原版 Heartfelt Shader 源码开始 ==============
// Heartfelt - by Martijn Steinrucken aka BigWings - 2017
// Email:countfrolic@gmail.com Twitter:@The_ArtOfCode
// License Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported License.

#define S(a, b, t) smoothstep(a, b, t)
//#define CHEAP_NORMALS
//#define HAS_HEART
#define USE_POST_PROCESSING

vec3 N13(float p) {
    //  from DAVE HOSKINS
   vec3 p3 = fract(vec3(p) * vec3(.1031,.11369,.13787));
   p3 += dot(p3, p3.yzx + 19.19);
   return fract(vec3((p3.x + p3.y)*p3.z, (p3.x+p3.z)*p3.y, (p3.y+p3.z)*p3.x));
}

vec4 N14(float t) {
	return fract(sin(t*vec4(123., 1024., 1456., 264.))*vec4(6547., 345., 8799., 1564.));
}
float N(float t) {
    return fract(sin(t*12345.564)*7658.76);
}

float Saw(float b, float t) {
	return S(0., b, t)*S(1., b, t);
}


vec2 DropLayer2(vec2 uv, float t) {
    vec2 UV = uv;
    
    uv.y += t*0.75;
    vec2 a = vec2(6., 1.);
    vec2 grid = a*2.;
    vec2 id = floor(uv*grid);
    
    float colShift = N(id.x); 
    uv.y += colShift;
    
    id = floor(uv*grid);
    vec3 n = N13(id.x*35.2+id.y*2376.1);
    vec2 st = fract(uv*grid)-vec2(.5, 0);
    
    float x = n.x-.5;
    
    float y = UV.y*20.;
    float wiggle = sin(y+sin(y));
    x += wiggle*(.5-abs(x))*(n.z-.5);
    x *= .7;
    float ti = fract(t+n.z);
    y = (Saw(.85, ti)-.5)*.9+.5;
    vec2 p = vec2(x, y);
    
    float d = length((st-p)*a.yx);
    
    float mainDrop = S(.4, .0, d);
    
    float r = sqrt(S(1., y, st.y));
    float cd = abs(st.x-x);
    float trail = S(.23*r, .15*r*r, cd);
    float trailFront = S(-.02, .02, st.y-y);
    trail *= trailFront*r*r;
    
    y = UV.y;
    float trail2 = S(.2*r, .0, cd);
    float droplets = max(0., (sin(y*(1.-y)*120.)-st.y))*trail2*trailFront*n.z;
    y = fract(y*10.)+(st.y-.5);
    float dd = length(st-vec2(x, y));
    droplets = S(.3, 0., dd);
    float m = mainDrop+droplets*r*trailFront;
    
    //m += st.x>a.y*.45 || st.y>a.x*.165 ? 1.2 : 0.;
    return vec2(m, trail);
}

float StaticDrops(vec2 uv, float t) {
	uv *= 40.;
    
    vec2 id = floor(uv);
    uv = fract(uv)-.5;
    vec3 n = N13(id.x*107.45+id.y*3543.654);
    vec2 p = (n.xy-.5)*.7;
    float d = length(uv-p);
    
    float fade = Saw(.025, fract(t+n.z));
    float c = S(.3, 0., d)*fract(n.z*10.)*fade;
    return c;
}

vec2 Drops(vec2 uv, float t, float l0, float l1, float l2) {
    float s = StaticDrops(uv, t)*l0; 
    vec2 m1 = DropLayer2(uv, t)*l1;
    vec2 m2 = DropLayer2(uv*1.85, t)*l2;
    
    float c = s+m1.x+m2.x;
    c = S(.3, 1., c);
    
    return vec2(c, max(m1.y*l0, m2.y*l1));
}

void mainImage( out vec4 fragColor, in vec2 fragCoord )
{
	vec2 uv = (fragCoord.xy-.5*iResolution.xy) / iResolution.y;
    vec2 UV = fragCoord.xy/iResolution.xy;
    vec3 M = iMouse.xyz/iResolution.xyz;
    float T = iTime+M.x*2.;
    
    #ifdef HAS_HEART
    // 将原先 102 秒的完整周期缩短到 78 秒
    T = mod(iTime, 78.);
    // 取消点击绑定：不再让鼠标按下的动作（M.z）接管时间 T
    // T = mix(T, M.x*102., M.z>0.?1.:0.);
    #endif
    
    
    float t = T*.2;
    
    // 改为受外部参数控制雨量
    float rainAmount = max(0.0, u_RainIntensity);
    
    float maxBlur = mix(3., 6., rainAmount) - u_BgClarity;
    float minBlur = mix(2., 0., u_GlassWetness);
    
    float story = 0.;
    float heart = 0.;
    
    #ifdef HAS_HEART
    story = S(0., 70., T);
    
    t = min(1., T/70.);						// remap drop time so it goes slower when it freezes
    t = 1.-t;
    t = (1.-t*t)*70.;
    
    float zoom= 0.5; // 取消动画，停留在固定距离
    uv *=zoom;
    minBlur = 4.+S(.5, 1., story)*3.;		// more opaque glass towards the end
    maxBlur = 6.+S(.5, 1., story)*1.5;
    
    vec2 hv = uv-vec2(.0, -.1);				// build heart
    hv.x *= .5;
    // 将心形缩小时长加快，从原先的 70~110 缩短为 70~78
    float s = S(78., 70., T);				// heart gets smaller and fades towards the end
    hv.y-=sqrt(abs(hv.x))*.5*s;
    heart = length(hv);
    heart = S(.4*s, .2*s, heart)*s;
    rainAmount = heart;						// the rain is where the heart is
    
    maxBlur-=heart;							// inside the heart slighly less foggy
    uv *= 1.5;								// zoom out a bit more
    t *= .25;
    #else
    float zoom = 1.0; // 取消动画，停留在固定距离
    uv *= .7+zoom*.3;
    #endif
    UV = (UV-.5)*(.9+zoom*.1)+.5;
    // 反转Y轴避免画面上下颠倒(WebGL纹理坐标自下而上)
    UV.y = 1.0 - UV.y;
    
    float staticDrops = S(-.5, 1., rainAmount)*2.;
    float layer1 = S(.25, .75, rainAmount);
    float layer2 = S(.0, .5, rainAmount);
    
    
    vec2 c = Drops(uv, t, staticDrops, layer1, layer2);
   #ifdef CHEAP_NORMALS
    	vec2 n = vec2(dFdx(c.x), dFdy(c.x));// cheap normals (3x cheaper, but 2 times shittier ;))
    #else
    	vec2 e = vec2(.001, 0.);
    	float cx = Drops(uv+e, t, staticDrops, layer1, layer2).x;
    	float cy = Drops(uv+e.yx, t, staticDrops, layer1, layer2).x;
    	vec2 n = vec2(cx-c.x, cy-c.x);		// expensive normals
    #endif
    
    
    #ifdef HAS_HEART
    n *= 1.-S(60., 85., T);
    c.y *= 1.-S(80., 100., T)*.8;
    #endif
    
    float focus = mix(maxBlur-c.y, minBlur, S(.1, .2, c.x));
    vec3 col = textureLod(iChannel0, UV+n, focus).rgb;
    
    
    #ifdef USE_POST_PROCESSING
    t = (T+3.)*.5;										// make time sync with first lightnoing
    float colFade = sin(t*.2)*.5+.5+story;
    // 使用外部氛围冷暖色调插值代替硬编码
    col *= u_AtmosphereTint;
    float fade = S(0., 10., T);							// fade in at the start
    float lightning = 0.0;				// lightning flicker disabled
    // lightning *= pow(max(0., sin(t+sin(t))), 10.);		// lightning flash
    col *= 1.+lightning*fade*mix(1., .1, story*story);	// composite lightning
    col *= 1.-dot(UV-=.5, UV);							// vignette
    											
    #ifdef HAS_HEART
    	col = mix(pow(col, vec3(1.2)), col, heart);
        // 将渐黑退场的时间改为 74~78 秒（原为 97~102）
    	fade *= S(78., 74., T);
    #endif
    
    col *= fade;										// composite start and end fade
    #endif
    
    //col = vec3(heart);
    fragColor = vec4(col, 1.);
}
// ============== 原版 Heartfelt Shader 源码结束 ==============

void main() {
    mainImage(outColor, gl_FragCoord.xy);
}
`;

function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error('Shader compile failed:', gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
    }
    return shader;
}

export class RainShader {
    constructor(canvas, sourceCanvas) {
        this.canvas = canvas;
        // 请求 WebGL2 ដើម្បីគាំទ្រ textureLod
        this.gl = canvas.getContext('webgl2', {
            preserveDrawingBuffer: false,
            alpha: false,
        });
        if (!this.gl) {
            console.warn('WebGL2 not supported');
            return;
        }

        this.program = null;
        this.timeLocation = null;
        this.resLocation = null;
        this.mouseLocation = null;
        this.channel0Location = null;

        // Mood Parameter Uniforms
        this.uRainIntensityLoc = null;
        this.uGlassWetnessLoc = null;
        this.uAtmosphereTintLoc = null;
        this.uBgClarityLoc = null;

        // Smooth Transition State
        const defaultParams = {
            rain: 0.7,
            wetness: 0.0,
            tint: [1.0, 1.0, 1.0],
            clarity: 0.0,
        };
        this.currentParams = {
            rain: 0.7,
            wetness: 0.0,
            tint: [1.0, 1.0, 1.0],
            clarity: 0.0,
        };
        this.targetParams = {
            rain: 0.7,
            wetness: 0.0,
            tint: [1.0, 1.0, 1.0],
            clarity: 0.0,
        };

        this.bgTexture = null;
        this.sourceCanvas = sourceCanvas;

        this.animationId = null;
        this.startTime = Date.now();
        this.mouseX = 0;
        this.mouseY = 0;
        this.isMouseDown = 0;

        this._init();
        this._resize();

        window.addEventListener('resize', () => this._resize());
        window.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = window.innerHeight - e.clientY;
        });
        // 取消注册 mousedown，防止拖拽影响 shader 时间
        // window.addEventListener('mousedown', () => this.isMouseDown = 1);
        // window.addEventListener('mouseup', () => this.isMouseDown = 0);
    }

    _init() {
        const gl = this.gl;
        const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource);
        const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);

        if (!vs || !fs) return;

        this.program = gl.createProgram();
        gl.attachShader(this.program, vs);
        gl.attachShader(this.program, fs);
        gl.linkProgram(this.program);

        if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) {
            console.error(
                'Program link failed:',
                gl.getProgramInfoLog(this.program),
            );
            return;
        }

        gl.useProgram(this.program);

        const positionBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
        gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
            gl.STATIC_DRAW,
        );

        const positionLoc = gl.getAttribLocation(this.program, 'a_position');
        gl.enableVertexAttribArray(positionLoc);
        gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

        this.timeLocation = gl.getUniformLocation(this.program, 'iTime');
        this.resLocation = gl.getUniformLocation(this.program, 'iResolution');
        this.mouseLocation = gl.getUniformLocation(this.program, 'iMouse');
        this.channel0Location = gl.getUniformLocation(
            this.program,
            'iChannel0',
        );

        this.uRainIntensityLoc = gl.getUniformLocation(
            this.program,
            'u_RainIntensity',
        );
        this.uGlassWetnessLoc = gl.getUniformLocation(
            this.program,
            'u_GlassWetness',
        );
        this.uAtmosphereTintLoc = gl.getUniformLocation(
            this.program,
            'u_AtmosphereTint',
        );
        this.uBgClarityLoc = gl.getUniformLocation(this.program, 'u_BgClarity');

        // Create bg texture
        this.bgTexture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, this.bgTexture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(
            gl.TEXTURE_2D,
            gl.TEXTURE_MIN_FILTER,
            gl.LINEAR_MIPMAP_LINEAR,
        );
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    }

    _resize() {
        if (!this.gl) return;
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = window.innerWidth * dpr;
        this.canvas.height = window.innerHeight * dpr;
        this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    }

    // 忽略 debug 接口，以便向前兼容我们在 index.html 埋的 checkbox
    setDebugFlags() {}

    setMood(mood) {
        const moods = {
            default: {
                rain: 1.0,
                wetness: 0.0,
                tint: [1.2, 1.2, 1.2],
                clarity: 1.0,
            },
            oppressive: {
                rain: 2.0,
                wetness: 1.0,
                tint: [0.85, 0.9, 0.95],
                clarity: -1.5,
            },
            touched: {
                rain: 0.7,
                wetness: 0.5,
                tint: [1.3, 1.2, 1.15],
                clarity: 1.0,
            },
            negative: {
                rain: 0.5,
                wetness: -0.5,
                tint: [1.0, 1.05, 1.15],
                clarity: 0.5,
            },
            positive: {
                rain: 0.3,
                wetness: -1.0,
                tint: [1.4, 1.4, 1.5],
                clarity: 2.0,
            },
        };
        this.targetParams = moods[mood] || moods.default;
    }

    start() {
        if (!this.gl) return;
        if (this.animationId) return;

        let lastTimeObj = performance.now();

        const render = (now) => {
            if (!now) now = performance.now();
            const time = (Date.now() - this.startTime) / 1000.0;
            const dt = Math.max(0, Math.min((now - lastTimeObj) / 1000.0, 0.1)); // cap dt to avoid huge jumps
            lastTimeObj = now;
            const gl = this.gl;

            // 平滑插值更新当前参数，接近 3-5 秒的缓动 (speed 影响)
            const lerp = (start, end, amt) => (1 - amt) * start + amt * end;
            const lerpSpeed = 0.5; // 控制渐变速度
            const c = this.currentParams;
            const t = this.targetParams;
            c.rain = lerp(c.rain, t.rain, lerpSpeed * dt);
            c.wetness = lerp(c.wetness, t.wetness, lerpSpeed * dt);
            c.clarity = lerp(c.clarity, t.clarity, lerpSpeed * dt);
            c.tint[0] = lerp(c.tint[0], t.tint[0], lerpSpeed * dt);
            c.tint[1] = lerp(c.tint[1], t.tint[1], lerpSpeed * dt);
            c.tint[2] = lerp(c.tint[2], t.tint[2], lerpSpeed * dt);

            gl.useProgram(this.program);
            gl.uniform1f(this.timeLocation, time);
            gl.uniform3f(
                this.resLocation,
                this.canvas.width,
                this.canvas.height,
                1.0,
            );
            gl.uniform4f(
                this.mouseLocation,
                this.mouseX,
                this.mouseY,
                this.isMouseDown,
                0.0,
            );

            // 上传 Mood Uniforms
            gl.uniform1f(this.uRainIntensityLoc, c.rain);
            gl.uniform1f(this.uGlassWetnessLoc, c.wetness);
            gl.uniform1f(this.uBgClarityLoc, c.clarity);
            gl.uniform3f(
                this.uAtmosphereTintLoc,
                c.tint[0],
                c.tint[1],
                c.tint[2],
            );

            // 上传 2D Canvas 画面并生成 mipmap，以支持 Heartfelt 中的 focus 模糊逻辑
            if (
                this.sourceCanvas &&
                this.sourceCanvas.width > 0 &&
                this.sourceCanvas.height > 0
            ) {
                gl.activeTexture(gl.TEXTURE0);
                gl.bindTexture(gl.TEXTURE_2D, this.bgTexture);
                gl.texImage2D(
                    gl.TEXTURE_2D,
                    0,
                    gl.RGBA,
                    gl.RGBA,
                    gl.UNSIGNED_BYTE,
                    this.sourceCanvas,
                );
                gl.generateMipmap(gl.TEXTURE_2D);
                gl.uniform1i(this.channel0Location, 0);
            }

            gl.drawArrays(gl.TRIANGLES, 0, 6);

            this.animationId = requestAnimationFrame(render);
        };

        render();
    }

    stop() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
}
