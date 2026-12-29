"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Site-wide background: slow fbm noise drawn as an ordered (Bayer) dither in
// two greens. Rendered at one fragment per dither cell and upscaled with
// `image-rendering: pixelated`, so it costs ~1/20th of a full-resolution shader.
// Intensity follows the section at the viewport centre via `data-dither`
// (e.g. <section data-dither="0.5">); the open phone menu turns it up.
// Rule: the field frames content, it never sits under reading text. The
// contact band runs at 0.8; sections with body copy stay at 0.15-0.3.
// It also owns the page tone: while a [data-tone="light"] block holds the
// viewport centre, html[data-tone] flips the colour tokens (CSS transitions
// them) and the field tweens to its light palette over the same 0.7s.
// Home opens on a planet's horizon with the sun behind it. It rises on arrival,
// sinks slowly with the scroll and mirrors in Arabic. It stays beside the hero's
// text on wide screens and below it on narrow ones. On wide screens it then rests,
// low and dimmer, beside the selected work and sets when that section leaves. On
// narrow ones it scrolls away with the hero, so no text ever crosses it.
// The stars stay for the whole page, except on the light band.
// Reduced motion: one still frame. No WebGL: the canvas stays empty and the
// page keeps its plain background.

// Height of the resting horizon beside the selected work, as a share of the screen.
const REST = 0.08;

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;uniform float uCell;uniform float uTime;uniform vec2 uT[5];
uniform float uScroll;uniform float uBoost;uniform float uSide;uniform float uRtl;uniform float uLight;uniform float uHero;uniform float uCrest;uniform float uCopy;uniform float uDim;uniform float uEdge;uniform float uLeft;uniform float uPad;uniform float uStars;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}
float b4(vec2 a){return b2(.5*a)*.25+b2(a);}
void main(){
  vec2 cell=floor(gl_FragCoord.xy);
  vec2 px=cell*uCell;
  vec2 uv=px/uRes.y;
  float t=uTime*.05;
  vec2 q=vec2(fbm(uv*1.4+vec2(t,-t*.6)),fbm(uv*1.4+vec2(-t*.7,t)+5.2));
  float f=fbm(uv*2.1+q*1.9+vec2(0.,uScroll/uRes.y*.6));
  float glow=0.;
  // a trail of five glows that chase the pointer, each a little behind and smaller than the last
  for(int i=0;i<5;i++){
    float k=float(i);
    vec2 w=vec2(sin(uTime*1.3+k*1.9),cos(uTime*1.1+k*2.3))*.012*k;
    float md=length(uv-uT[i]/uRes.y+w);
    glow+=(.17-k*.025)*exp(-md*md*(12.+k*16.)); // at rest they stack to about one glow
  }
  float x=mix(px.x/uRes.x,1.-px.x/uRes.x,uRtl);
  // wide screens: calm at the reading edge; narrow screens: evenly subdued
  float calm=mix(.62,mix(.3,1.,smoothstep(.05,.72,x)),uSide);
  f=(f+glow-.4)*1.9*calm*uBoost;
  f=mix(f,glow*1.5*min(1.,uBoost)-.06,uHero); // the hero's sky is clear apart from the pointer glow
  float d=b4(cell);
  vec3 col=mix(vec3(.039,.043,.059),vec3(.98),uLight);
  col=mix(col,mix(vec3(.085,.15,.09),vec3(.935,.945,.935),uLight),step(d,f-.06));
  // the bright tier drops text over it to ~2:1, so only full-intensity sections
  // (heroes, CTA: large type) get it; reading sections keep the dark tier only
  col=mix(col,mix(vec3(.30,.52,.28),vec3(.64,.75,.62),uLight),step(d,f-.6)*smoothstep(.85,1.,uBoost));
  // Stars drift at a tenth of the scroll and never sit behind text: only in the gap
  // under the hero's words, right of the headings while the horizon is up, and in the
  // page margins.
  vec2 sky=vec2(cell.x,cell.y-floor(uScroll*.1/uCell));
  float seed=hash(sky+3.7); // those by the horizon go out one by one as it leaves
  float side=min(px.x,uRes.x-px.x);
  float open=step(px.y,uRes.y-96.)*max(step(side,uPad),max(step(px.y,uCopy)*step(uEdge+50.,px.y),step(.75,x)*uSide*step(fract(seed*777.),uHero*10.-9.)));
  float star=uStars*(1.-uLight)*open*step(.9975,seed)*step(.3,.5+.5*sin(uTime*.6+seed*9e4));
  if(uHero>.001){
    // measured from the crest, in screen widths; tall screens get a bigger planet
    float w=max(uRes.x,uRes.y*.9);
    vec2 p=vec2((x-mix(.46,.72,uSide))*uRes.x/w,(px.y-uCrest)/w);
    float R=mix(1.1,1.4,uSide);
    vec2 c=p+vec2(0.,R);
    float h=length(c)-R;                      // height above the ground
    vec2 sun=vec2(.15,sqrt(R*R-.0225)-R-.004);
    vec2 s=p-sun;
    float sd=length(s*vec2(1.,1.25));
    float near=exp(-sd*sd*14.);               // how much the sun reaches this point
    float v=0.;
    if(h>0.){
      v=.62*exp(-h*mix(60.,16.,near))*(.3+near)+1.1*exp(-sd*15.);
    }else{
      star=0.;
      float a=atan(c.x,c.y)*R;
      float cloud=fbm(vec2(a*5.+t*.35,h*34.+a*3.)+q*.7);
      float lit=.16+.95*exp(-sd*4.2);
      v=smoothstep(.42,.78,cloud)*lit*1.7*exp(h*2.6)+.5*exp(-sd*9.);
    }
    v+=(.55+1.5*exp(-sd*5.))*exp(-abs(h)*mix(300.,150.,near)); // the lit rim
    v+=4.6*exp(-dot(s*vec2(.8,1.15),s*vec2(.8,1.15))*mix(560.,620.,uSide)); // the sun
    // fades out before the hero's words and buttons, and later the projects' text
    // the next section slides over the ground, except right of its text on wide screens
    float above=clamp((uCopy-px.y)/48.,0.,1.)*clamp((px.y-uEdge)/50.,0.,1.);
    v*=uDim*max(above,smoothstep(mix(.35,.57,uLeft),mix(.45,.68,uLeft),x)*uSide);
    float n=min(4.,floor(v+d));
    if(n>3.5)col=vec3(.957,.961,.949);
    else if(n>2.5)col=vec3(.702,.898,.612);
    else if(n>1.5)col=vec3(.455,.773,.42);
    else if(n>.5)col=vec3(.302,.522,.278);
  }
  if(star>.5)col=max(col,vec3(.302,.522,.278));
  gl_FragColor=vec4(col,1.);
}`;

export default function DitherField() {
  const ref = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  const requery = useRef<() => void>(() => {});

  // New page, new sections: re-read their intensities.
  useEffect(() => requery.current(), [pathname]);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const root = document.documentElement;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = matchMedia("(pointer: coarse)").matches;
    let gl: WebGLRenderingContext | null = null;
    const u: Record<string, WebGLUniformLocation | null> = {};
    let W = 0, H = 0, cell = 4, raf = 0, last = 0, alive = true;
    let boost = 1, target = 1;
    let hero = 0; // horizon: 0 set, 1 risen
    let heroEnd = 0, workEnd = 0; // page y where the hero's text and the section after it end
    const mouse = { tx: -1e4, ty: -1e4 };
    // trail[0] chases the pointer, each later point chases the one before it
    const trail = Array.from({ length: 5 }, () => ({ x: -1e4, y: -1e4 }));
    const trailBuf = new Float32Array(10);
    let touchTimer = 0;

    const sections = () =>
      Array.from(document.querySelectorAll<HTMLElement>("[data-dither]"));
    let list = sections();
    const toneBlocks = () => Array.from(document.querySelectorAll<HTMLElement>("body [data-tone]"));
    let tones = toneBlocks();
    // light: 0 dark, 1 light; tweened on a fixed clock so in and out match
    const TONE_MS = 600; // site.css swaps the tokens at 300ms, mid-dip
    const light = { from: 0, to: 0, t0: 0 };
    const lightAt = (now: number) => {
      const t = Math.min(1, (now - light.t0) / TONE_MS);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      return light.from + (light.to - light.from) * e;
    };
    // Which blocks cross the viewport's centre line, reported by the browser:
    // no layout reads on scroll (measuring every section per scroll event
    // forced restyles while the tone was transitioning).
    const atMid = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) atMid.add(e.target);
          else atMid.delete(e.target);
        }
        applyTone();
        target = readTarget();
        if (reduce.matches) draw(0);
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    const observeAll = () => {
      io.disconnect();
      atMid.clear();
      for (const el of [...list, ...tones]) io.observe(el);
    };
    const applyTone = () => {
      const lit = tones.some((el) => el.dataset.tone === "light" && atMid.has(el));
      const to = lit ? 1 : 0;
      if (to === light.to) return;
      const now = performance.now();
      light.from = reduce.matches ? to : lightAt(now);
      light.to = to;
      light.t0 = now;
      if (lit) root.dataset.tone = "light";
      else delete root.dataset.tone;
      // restart the content dip (site.css "Tone switch"); a/b so a reversal
      // mid-switch starts a fresh animation instead of continuing the old one
      root.dataset.toning = root.dataset.toning === "a" ? "b" : "a";
    };
    const readTarget = () => {
      if (root.hasAttribute("data-menu")) return 1.4;
      let v = 1;
      for (const el of list) if (atMid.has(el)) v = parseFloat(el.dataset.dither || "1");
      return v;
    };
    const measureHero = () => {
      const bottom = (el?: HTMLElement | null) => {
        let y = el ? el.offsetHeight : 0;
        for (; el; el = el.offsetParent as HTMLElement | null) y += el.offsetTop;
        return y;
      };
      const home = list[0]?.id === "top";
      heroEnd = home ? bottom(list[0].querySelector<HTMLElement>("[data-hero-copy]")) : 0;
      workEnd = home ? bottom(list[1]) : 0;
    };
    // the work section grows when its stage pins
    const ro = new ResizeObserver(measureHero);
    requery.current = () => {
      list = sections();
      measureHero();
      tones = toneBlocks();
      observeAll();
    };

    function init() {
      if (!alive || !cv) return;
      gl = cv.getContext("webgl", { antialias: false, alpha: false, depth: false, powerPreference: "low-power" });
      if (!gl) return;
      const sh = (type: number, src: string) => {
        const s = gl!.createShader(type)!;
        gl!.shaderSource(s, src);
        gl!.compileShader(s);
        return s;
      };
      const pr = gl.createProgram()!;
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { gl = null; return; }
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(pr, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      for (const n of ["uRes", "uCell", "uTime", "uT", "uScroll", "uBoost", "uSide", "uRtl", "uLight", "uHero", "uCrest", "uCopy", "uDim", "uStars", "uEdge", "uLeft", "uPad"])
        u[n] = gl.getUniformLocation(pr, n);
      resize();
      boost = target = readTarget();
      cv.dataset.on = "";
      start();
    }

    function resize() {
      if (!gl || !cv) return;
      W = innerWidth;
      H = innerHeight;
      cell = W < 700 ? 5 : 4;
      cv.width = Math.ceil(W / cell);
      cv.height = Math.ceil(H / cell);
      gl.viewport(0, 0, cv.width, cv.height);
      measureHero();
    }

    function draw(now: number) {
      if (!gl) return;
      // snap when the pointer appears or leaves, glide while it moves
      trail.forEach((pt, i) => {
        const to = i === 0 ? { x: mouse.tx, y: mouse.ty } : trail[i - 1];
        // snap when the pointer appears or leaves, glide while it moves
        if (to.x < -9e3 || pt.x < -9e3) { pt.x = to.x; pt.y = to.y; }
        else { const k = i === 0 ? 0.16 : 0.13; pt.x += (to.x - pt.x) * k; pt.y += (to.y - pt.y) * k; }
        trailBuf[i * 2] = pt.x;
        trailBuf[i * 2 + 1] = pt.x < -9e3 ? -1e4 : H - pt.y;
      });
      boost += (target - boost) * 0.05;
      gl.uniform2f(u.uRes, W, H);
      gl.uniform1f(u.uCell, cell);
      gl.uniform1f(u.uTime, reduce.matches ? 12 : now / 1000);
      gl.uniform2fv(u.uT, trailBuf);
      gl.uniform1f(u.uScroll, scrollY);
      gl.uniform1f(u.uBoost, reduce.matches ? target : boost);
      gl.uniform1f(u.uRtl, root.dir === "rtl" ? 1 : 0);
      const wide = W >= 900 || W > H * 1.5;
      gl.uniform1f(u.uSide, wide ? 1 : 0);
      const up = heroEnd && !root.hasAttribute("data-menu") ? 1 : 0;
      hero = reduce.matches ? up : hero + (up - hero) * 0.045;
      // Everything below follows the scroll, so nothing switches off on its own.
      // go: hero to work section. gone: the horizon has left the screen.
      const ease = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };
      const go = ease(scrollY / (H * 0.95));
      const gone = wide
        ? ease((scrollY - (workEnd - H)) / (H * 0.2))
        : ease((scrollY - H * 0.5) / (H * 0.4));
      const shown = hero * (1 - gone);
      // crest height from the bottom of the screen: beside the copy when wide, under it when narrow
      const room = H - heroEnd;
      const risen = wide
        ? Math.min(H * 0.21, Math.max(H * 0.17, room - 28))
        : Math.min(H * 0.24, room - 64);
      // site.css "hero exit" lets the words lag the scroll by 22%
      gl.uniform1f(u.uCopy, H - heroEnd + scrollY * (reduce.matches ? 1 : 0.78) - 12);
      gl.uniform1f(u.uHero, shown);
      gl.uniform1f(u.uDim, wide ? 1 - go * 0.3 : 1);
      gl.uniform1f(u.uStars, heroEnd ? hero : 0);
      gl.uniform1f(
        u.uCrest,
        wide
          ? risen + (H * REST - risen) * go - (1 - shown) * H * 0.45
          : risen + scrollY - (1 - hero) * H * 0.45,
      );
      // where the next section starts, from the bottom of the screen
      gl.uniform1f(u.uEdge, scrollY - 50 + Math.min(scrollY, 60));
      // wide: the field moves right of the next heading as it comes in
      gl.uniform1f(u.uLeft, Math.min(1, scrollY / 60));
      gl.uniform1f(u.uPad, (W - Math.min(W, 1248)) / 2 + Math.min(48, Math.max(16, W * 0.04)) - 8);
      gl.uniform1f(u.uLight, lightAt(performance.now()));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function loop(now: number) {
      raf = requestAnimationFrame(loop);
      // touch devices: ~30fps is plenty for slow noise and saves battery
      if (coarse && now - last < 30) return;
      last = now;
      draw(now);
    }

    function start() {
      cancelAnimationFrame(raf);
      if (!gl || document.hidden) return;
      if (reduce.matches) { boost = target = readTarget(); draw(0); return; }
      raf = requestAnimationFrame(loop);
    }

    // the still frame (reduced motion) still parallaxes with the page
    const onScroll = () => { if (reduce.matches) draw(0); };
    // The glow follows a mouse or pen only: on touch, every scroll gesture
    // starts with a pointerdown, which lit the field under the finger.
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      mouse.tx = e.clientX;
      mouse.ty = e.clientY;
      if (e.pointerType !== "mouse") {
        clearTimeout(touchTimer);
        touchTimer = window.setTimeout(() => { mouse.tx = mouse.ty = -1e4; }, 700);
      }
    };
    const onLeave = () => { mouse.tx = mouse.ty = -1e4; };
    let rt = 0;
    const onResize = () => {
      clearTimeout(rt);
      rt = window.setTimeout(() => { resize(); if (reduce.matches) draw(0); }, 120);
    };
    const onLost = (e: Event) => { e.preventDefault(); cancelAnimationFrame(raf); gl = null; delete cv.dataset.on; };
    // the menu toggles data-menu on <html>
    const mo = new MutationObserver(() => { target = readTarget(); });
    mo.observe(root, { attributes: true, attributeFilter: ["data-menu"] });

    observeAll();
    ro.observe(document.body);
    // a font swap can move the hero's words without resizing the page
    document.fonts.ready.then(measureHero);
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("pointermove", onPointer, { passive: true });
    addEventListener("pointerdown", onPointer, { passive: true });
    root.addEventListener("mouseleave", onLeave);
    addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", start);
    reduce.addEventListener("change", start);
    cv.addEventListener("webglcontextlost", onLost);

    // first paint first: the background is atmosphere, never on the critical path
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(init, { timeout: 1200 })
      : window.setTimeout(init, 300);

    return () => {
      alive = false;
      delete root.dataset.tone;
      delete root.dataset.toning;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else clearTimeout(idle);
      cancelAnimationFrame(raf);
      clearTimeout(rt);
      clearTimeout(touchTimer);
      mo.disconnect();
      io.disconnect();
      ro.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("pointermove", onPointer);
      removeEventListener("pointerdown", onPointer);
      root.removeEventListener("mouseleave", onLeave);
      removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", start);
      reduce.removeEventListener("change", start);
      cv.removeEventListener("webglcontextlost", onLost);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return <canvas ref={ref} className="dither" aria-hidden="true" />;
}
