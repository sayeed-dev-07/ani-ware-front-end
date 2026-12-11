/* eslint-disable react-hooks/immutability */
'use client';

import React, { useCallback, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

/* ════════════════════════════ COPY ════════════════════════════ */

const STOP_NOTES = [
    'meow. clean fit.',
    'purr... heavy fabric.',
    'checking the stitch.',
    'drop approved.',
    'nice silhouette.',
    'just prowling by.',
    'soft enough for a nap.',
    '10/10 would knead this.',
    'quality control passed.',
    'big cozy energy.',
    'good taste, human.',
    'would definitely shed on this.',
    'okay, i see the vision.',
    'certified fresh fit.',
    'might steal this later.',
    'love the drape on this.',
];

const PEEK_HELLO = [
    'hello?',
    'psst... hello?',
    'hi there...',
    'knock knock...',
    'anybody home?',
    'peeking in...',
    'mew? anyone shopping?',
    'oh, hi! whatcha looking at?',
    'is this the cool shop?',
    'pspsps... wait, that’s my line.',
    'just checking in...',
];

const PEEK_ASK = [
    'can i come in?',
    'may i come in?',
    'is it ok if i come in?',
    'mind if i stroll through?',
    'room for one more?',
    'can i browse with you?',
    'mind if i hang out here?',
    'promise i won’t scratch the clothes.',
    'let me in? i’ll behave.',
    'can i nap on the page?',
];

const PET_NOTES = [
    'purr...',
    'mrrp!',
    'meow.',
    'prrrr...',
    'right there.',
    'ooh, behind the ears.',
    'making biscuits...',
    'best shopper ever.',
    'more please.',
    'happy paws.',
    'you’re my favorite.',
    'motorboat mode: on.',
    'soft hands, good taste.',
];

const ANGRY_NOTES = [
    'hey! watch the fur!',
    'no touching!!',
    'too many pets!!',
    'personal space, please!',
    'hiss! go shop instead!',
    'okay, that’s the limit!',
    'hands off the merch!',
    'i will bite (gently).',
    'you’re messing up my vibe!',
    'my lawyer will hear about this.',
];

/* ═════════════════════ GEOMETRY & GAIT CONSTANTS ═════════════════════ */

const VB_W = 140; // svg viewBox
const VB_H = 92;
const SPRITE_W = 120; // rendered px
const SPRITE_H = Math.round((SPRITE_W * VB_H) / VB_W);
const SCALE = SPRITE_W / VB_W;
const HEAD_PX = 27 * SCALE; // head centre, measured from the cat's nose side

// Walk cycle: legs are driven by DISTANCE travelled, not by a looping timeline.
// Slow down -> fewer, smaller steps. Stop -> legs settle under the body.
const STANCE = 0.6; // fraction of a stride a paw spends on the ground
const HIP_AMP = 25; // deg, single-bone shoulder / hip swing
const LEG_LEN = 32; // svg units, shoulder / hip pivot -> paw
// stride length that keeps paws from "skating" on the ground
const STRIDE_PX = ((LEG_LEN * 2 * ((HIP_AMP * Math.PI) / 180)) / STANCE) * SCALE;

const BODY = '#101013';
const FAR = '#27272d';
const GLOW = 'drop-shadow(0 0 1.2px rgba(244,243,239,0.65))'; // thin rim light, cheap vs. blur

/* ═════════════════════════════ HELPERS ═════════════════════════════ */

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
};
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
const holdFor = (s: string) => 0.9 + s.length * 0.045;

const rot = (a: number, cx: number, cy: number) => `rotate(${a.toFixed(2)} ${cx} ${cy})`;
const ptf = (cx: number, cy: number, sx: number, sy: number, tx = 0, ty = 0) =>
    `translate(${(cx + tx).toFixed(2)} ${(cy + ty).toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${-cx} ${-cy})`;

/** Constant-acceleration ease: position fraction for a move that goes from speed v0 to v1. */
const accelEase = (v0: number, v1: number) => (p: number) =>
    (2 * v0 * p + (v1 - v0) * p * p) / (v0 + v1);

/** Hip angle (deg, + = forward) and swing lift (0..1) for one single-bone leg at a gait phase. */
function legPose(phase: number, amp: number) {
    const p = ((phase % 1) + 1) % 1;
    let hip: number;
    let lift = 0;
    if (p < STANCE) {
        hip = HIP_AMP * (1 - (2 * p) / STANCE); // paw planted, body rolls over it
    } else {
        const k = (p - STANCE) / (1 - STANCE);
        hip = HIP_AMP * (-1 + 2 * (k * k * (3 - 2 * k))); // lift + swing forward
        lift = Math.sin(Math.PI * k);
    }
    return { hip: hip * amp, lift: lift * amp };
}

/* ═════════════════════════════ RIG STATE ═════════════════════════════
   One plain object that GSAP tweens and a single ticker callback renders.
   No React state changes while the cat is moving -> no re-render jank.   */

interface Rig {
    f: number; // how far the cat's nose has advanced past the screen edge (px)
    e0: number; // x when f = 0 (fully off-screen)
    d: -1 | 1; // -1 walks right->left, 1 walks left->right
    lastX: number;
    vmax: number;
    walkOn: boolean;
    interactive: boolean;
    phase: number;
    speed: number;
    amp: number;
    lean: number;
    trailAcc: number;
    pawSide: number;
    hopY: number;
    squash: number;
    crouch: number;
    shake: number;
    headPitch: number;
    headNudge: number;
    look: number;
    eyeWide: number;
    hoverWide: number;
    earFlat: number;
    pawRaise: number;
    talk: number;
    lash: number;
    flick: number;
    nextBlink: number;
    blinkT0: number;
    nextEar: number;
    earT0: number;
}

const makeRig = (vmax: number, e0: number, d: -1 | 1, now: number): Rig => ({
    f: 0,
    e0,
    d,
    lastX: e0,
    vmax,
    walkOn: false,
    interactive: false,
    phase: 0,
    speed: 0,
    amp: 0,
    lean: 0,
    trailAcc: 0,
    pawSide: 1,
    hopY: 0,
    squash: 0,
    crouch: 0,
    shake: 0,
    headPitch: 0,
    headNudge: 0,
    look: 0,
    eyeWide: 0,
    hoverWide: 0,
    earFlat: 0,
    pawRaise: 0,
    talk: 0,
    lash: 0,
    flick: 0,
    nextBlink: now + 1.2,
    blinkT0: -10,
    nextEar: now + 2.5,
    earT0: -10,
});

/* ═════════════════════════════ SVG ONE-LINE LEG ═════════════════════════════ */

type PartRef = (el: SVGElement | null) => void;

function Leg({
    kind,
    far = false,
    ox = 0,
    legRef,
}: {
    kind: 'front' | 'hind';
    far?: boolean;
    ox?: number;
    legRef: PartRef;
}) {
    const c = far ? FAR : BODY;
    return (
        <g transform={`translate(${ox} 0)`}>
            <g ref={legRef}>
                {kind === 'front' ? (
                    <path
                        d="M47 54 Q46.2 70 46 85.5 L43.2 85.5"
                        stroke={c}
                        strokeWidth="5.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                ) : (
                    <path
                        d="M98 54 Q100.5 69 98 85.5 L95.2 85.5"
                        stroke={c}
                        strokeWidth="5.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                )}
            </g>
        </g>
    );
}

/* ═════════════════════════════ COMPONENT ═════════════════════════════ */

interface RoamingCatProps {
    /** Delay before the first visit (ms) */
    initialDelayMs?: number;
    /** Base wait time between visits (ms) */
    intervalMs?: number;
    /** Cruising speed in pixels per second (the cat never exceeds this) */
    speedPxPerSec?: number;
}

export default function RoamingCat({
    initialDelayMs = 5000,
    intervalMs = 18000,
    speedPxPerSec = 105,
}: RoamingCatProps) {
    const pathname = usePathname();
    const [isAngry, setIsAngry] = useState(false);

    const rootRef = useRef<HTMLDivElement>(null);
    const walkerRef = useRef<HTMLDivElement>(null);
    const hopRef = useRef<HTMLDivElement>(null);
    const flipWrapRef = useRef<HTMLDivElement>(null);
    const shadowRef = useRef<HTMLDivElement>(null);
    const bubbleRef = useRef<HTMLDivElement>(null);
    const bubbleTextRef = useRef<HTMLSpanElement>(null);
    const bubbleTailRef = useRef<HTMLSpanElement>(null);
    const sparksRef = useRef<HTMLDivElement>(null);
    const trailRef = useRef<HTMLDivElement>(null);

    const partsRef = useRef<Record<string, SVGElement | null>>({});
    const rigRef = useRef<Rig>(makeRig(speedPxPerSec, 0, -1, 0));

    const strollTlRef = useRef<gsap.core.Timeline | null>(null);
    const quoteTlRef = useRef<gsap.core.Timeline | null>(null);
    const reactTlRef = useRef<gsap.core.Timeline | null>(null);
    const timerRef = useRef<number | null>(null);
    const resumeTimerRef = useRef<number | null>(null);

    const directionRef = useRef<'rtl' | 'ltr'>('rtl');
    const noteIdxRef = useRef(0);
    const petIdxRef = useRef(0);
    const lastClickTimeRef = useRef(0);
    const rapidClickCountRef = useRef(0);

    const isHiddenRoute =
        pathname?.startsWith('/admin') || pathname?.startsWith('/demo-admin');

    // stable callback-ref factory for SVG parts
    const part = useMemo(() => {
        const cache: Record<string, PartRef> = {};
        return (key: string): PartRef => {
            if (!cache[key]) {
                cache[key] = (el) => {
                    partsRef.current[key] = el;
                };
            }
            return cache[key];
        };
    }, []);

    /* ───────────── hearts / sparks burst on pet ───────────── */
    const spawnSparks = useCallback((angry = false) => {
        const container = sparksRef.current;
        if (!container) return;
        const headX = rigRef.current.d === -1 ? HEAD_PX : SPRITE_W - HEAD_PX;
        const symbols = angry ? ['!', '⚡', '✕', '!'] : ['✦', '♥', '★', '✦'];

        for (let i = 0; i < 6; i++) {
            const el = document.createElement('span');
            el.textContent = symbols[i % symbols.length];
            el.className = `pointer-events-none absolute font-syne text-xs font-bold ${angry ? 'text-red-500' : 'text-background'
                }`;
            el.style.left = `${headX}px`;
            el.style.bottom = '54px';
            container.appendChild(el);

            const angle = -Math.PI * (0.15 + Math.random() * 0.7);
            const dist = 34 + Math.random() * 44;

            gsap.fromTo(
                el,
                { x: 0, y: 0, scale: 0.4, opacity: 1, rotate: -20 },
                {
                    x: Math.cos(angle) * dist,
                    y: Math.sin(angle) * dist - 14,
                    scale: 1.15,
                    opacity: 0,
                    rotate: (Math.random() - 0.5) * 70,
                    duration: 0.65 + Math.random() * 0.25,
                    ease: 'power3.out',
                    onComplete: () => el.remove(),
                }
            );
        }
    }, []);

    /* ───────────── speech bubble (anchored to the head, never clipped) ─────────────
       visibleF: when peeking, how many px of the cat are on screen so the bubble
       grows inward from the screen edge instead of getting cut off. */
    const showBubble = useCallback((text: string, holdSec = 1.6, visibleF?: number) => {
        const bubble = bubbleRef.current;
        const label = bubbleTextRef.current;
        const pointer = bubbleTailRef.current;
        if (!bubble || !label || !pointer) return;
        const rig = rigRef.current;

        label.textContent = text;
        const bw = bubble.offsetWidth;
        const facingLeft = rig.d === -1;
        const headPx = facingLeft ? HEAD_PX : SPRITE_W - HEAD_PX;

        let left: number;
        if (visibleF !== undefined) {
            left = facingLeft
                ? Math.min(headPx + 16, visibleF - 6) - bw
                : Math.max(headPx - 16, SPRITE_W - visibleF + 6);
        } else {
            left = facingLeft ? headPx - 16 : headPx + 16 - bw;
        }
        const tipX = clamp(headPx, left + 14, left + bw - 14) - left;
        bubble.style.left = `${left}px`;
        pointer.style.left = `${tipX - 5}px`;

        const rise = 0.28;
        quoteTlRef.current?.kill();
        quoteTlRef.current = gsap
            .timeline()
            .set(bubble, { transformOrigin: `${tipX}px 100%` })
            .fromTo(
                bubble,
                { scale: 0.3, autoAlpha: 0, y: 8 },
                { scale: 1, autoAlpha: 1, y: 0, duration: rise, ease: 'back.out(2.2)' },
                0
            )
            .to(rig, { talk: 1, duration: 0.12 }, 0.1) // mouth moves while "speaking"
            .to(rig, { talk: 0, duration: 0.2 }, rise + holdSec * 0.85)
            .to(
                bubble,
                { scale: 0.3, autoAlpha: 0, y: 6, duration: 0.2, ease: 'power2.in' },
                rise + holdSec
            );
    }, []);

    /* ═════════════════════════ MAIN ANIMATION ═════════════════════════ */
    useGSAP(
        () => {
            if (isHiddenRoute || !rootRef.current || !walkerRef.current) return;

            const mm = gsap.matchMedia();

            mm.add('(min-width: 640px) and (prefers-reduced-motion: no-preference)', () => {
                let cancelled = false;
                const rig = rigRef.current;

                if (walkerRef.current) gsap.set(walkerRef.current, { autoAlpha: 0 });
                if (bubbleRef.current) gsap.set(bubbleRef.current, { autoAlpha: 0, scale: 0 });

                /* ───── paw prints (one per footfall, capped) ───── */
                const dropPaw = (x: number) => {
                    const trail = trailRef.current;
                    if (!trail || trail.childElementCount > 12) return;
                    const paw = document.createElement('span');
                    paw.className =
                        'pointer-events-none absolute bottom-2 h-1.5 w-2.5 rounded-full bg-secondary/40';
                    rig.pawSide = -rig.pawSide;
                    paw.style.left = `${x + SPRITE_W / 2 + rig.pawSide * 15}px`;
                    trail.appendChild(paw);
                    gsap.fromTo(
                        paw,
                        { opacity: 0.6, scale: 1 },
                        {
                            opacity: 0,
                            scale: 0.4,
                            duration: 1.2,
                            ease: 'power2.out',
                            onComplete: () => paw.remove(),
                        }
                    );
                };

                /* ───── one ticker callback poses the whole cat ───── */
                const render = (time: number, deltaTime: number) => {
                    const r = rigRef.current;
                    const parts = partsRef.current;
                    const set = (k: string, v: string) => parts[k]?.setAttribute('transform', v);
                    const dt = clamp(deltaTime / 1000, 0.001, 0.05);

                    // position + gait phase from real distance travelled
                    const x = r.e0 + r.d * r.f;
                    const dx = x - r.lastX;
                    r.lastX = x;
                    if (r.walkOn) r.phase += Math.abs(dx) / STRIDE_PX;

                    const prevSpeed = r.speed;
                    r.speed += (Math.abs(dx) / dt - r.speed) * (1 - Math.exp(-dt * 14));
                    r.lean +=
                        (clamp((r.speed - prevSpeed) / dt / 90, -1, 1) - r.lean) *
                        (1 - Math.exp(-dt * 7));
                    // step size shrinks smoothly as the cat slows -> tiny final steps, then planted
                    const ampTarget = r.walkOn ? smooth(0, 0.3, r.speed / r.vmax) : 0;
                    r.amp += (ampTarget - r.amp) * (1 - Math.exp(-dt * 12));
                    const walk = r.amp;
                    const stride = Math.sin(r.phase * Math.PI * 2);

                    if (r.walkOn && walk > 0.5) {
                        r.trailAcc += Math.abs(dx);
                        if (r.trailAcc > STRIDE_PX / 2) {
                            r.trailAcc = 0;
                            dropPaw(x);
                        }
                    }

                    // body: double bob per stride, breathing at rest, weight shifts on accel/decel
                    const bob = -(0.5 - 0.5 * Math.cos(r.phase * Math.PI * 4)) * 1.4 * walk;
                    const breathe = Math.sin(time * 2.4) * 0.3 * (1 - walk);
                    const shakeX = Math.sin(time * 70) * 2.2 * r.shake;
                    const bodyPitch = -r.lean * 2.4;
                    set(
                        'body',
                        `translate(${shakeX.toFixed(2)} ${(bob + breathe).toFixed(2)}) ${rot(bodyPitch, 70, 56)}`
                    );

                    // single-bone legs (lateral-sequence walk)
                    const fh = legPose(r.phase, walk);
                    const ff = legPose(r.phase + 0.25, walk);
                    const nh = legPose(r.phase + 0.5, walk);
                    const nf = legPose(r.phase + 0.75, walk);
                    const raise = r.pawRaise;
                    const wob = Math.sin(time * 15) * 7 * raise;

                    set('fh', `translate(0 ${(-fh.lift * 2.6).toFixed(2)}) ${rot(fh.hip, 98, 54)}`);
                    set('ff', `translate(0 ${(-ff.lift * 2.6).toFixed(2)}) ${rot(ff.hip, 47, 54)}`);
                    set('nh', `translate(0 ${(-nh.lift * 2.6).toFixed(2)}) ${rot(nh.hip, 98, 54)}`);
                    set(
                        'nf',
                        `translate(0 ${(-nf.lift * 2.6 * (1 - raise) - 3 * raise).toFixed(2)}) ${rot(
                            nf.hip * (1 - raise) + 52 * raise + wob,
                            47,
                            54
                        )}`
                    );

                    // head
                    const headAng =
                        r.headPitch +
                        r.headNudge +
                        stride * 1.6 * walk +
                        Math.sin(time * 1.3) * 0.6 -
                        bodyPitch * 0.6;
                    set('head', `translate(0 ${(-bob * 0.5).toFixed(2)}) ${rot(headAng, 35, 41)}`);

                    // blink + ear twitch (analytic, no extra tweens)
                    if (time > r.nextBlink) {
                        r.blinkT0 = time;
                        r.nextBlink = time + 2.2 + Math.random() * 3.8;
                    }
                    const bp = (time - r.blinkT0) / 0.16;
                    const blink = bp >= 0 && bp <= 1 ? Math.sin(Math.PI * bp) : 0;

                    if (time > r.nextEar) {
                        r.earT0 = time;
                        r.nextEar = time + 3 + Math.random() * 5;
                    }
                    const et = (time - r.earT0) / 0.5;
                    const twitch = et >= 0 && et <= 1 ? Math.sin(et * Math.PI * 3) * (1 - et) * 9 : 0;

                    const wide = Math.max(r.eyeWide, r.hoverWide);
                    const ex = 1 + 0.14 * wide;
                    const ey = ex * (1 - 0.92 * blink);
                    set('eyeA', ptf(20, 33.2, ex, ey));
                    set('eyeB', ptf(30, 33.2, ex, ey));
                    set('pupA', ptf(20, 33.2, 1 + 1.1 * wide, 1, r.look * 1.1));
                    set('pupB', ptf(30, 33.2, 1 + 1.1 * wide, 1, r.look * 1.1));
                    set('earN', rot(r.earFlat * 26 + twitch, 34, 25));
                    set('earF', rot(r.earFlat * 30 - twitch * 0.5, 21, 24));

                    const open = r.talk * (0.45 + 0.55 * Math.abs(Math.sin(time * 16)));
                    set('mouth', ptf(24.5, 39.4, 1, Math.max(open, 0.001)));

                    // tail: lagging wave along three joints
                    const lash = r.lash + r.flick;
                    const sw = time * 2.1;
                    const fast = time * 26;
                    set(
                        'tail1',
                        rot(-4 + Math.sin(sw) * 5 + stride * 2.5 * walk + Math.sin(fast) * 7 * lash, 107, 45)
                    );
                    set('tail2', rot(Math.sin(sw - 0.9) * 8 + Math.sin(fast - 1) * 9 * lash, 122, 36));
                    set('tail3', rot(Math.sin(sw - 1.8) * 11 + Math.sin(fast - 2) * 11 * lash, 125, 18));
                    set('tag', rot(Math.sin(r.phase * Math.PI * 2 + 1) * 14 * walk + Math.sin(time * 3) * 2, 42.5, 49.5));

                    // outer DOM: translate + squash/stretch only (compositor-friendly)
                    const walker = walkerRef.current;
                    const hop = hopRef.current;
                    if (walker) walker.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
                    if (hop) {
                        const sy = 1 - r.squash - r.crouch * 0.14;
                        const sx = 1 + r.squash * 0.5 + r.crouch * 0.05;
                        hop.style.transform = `translate3d(0,${r.hopY.toFixed(1)}px,0) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
                    }
                    const shadow = shadowRef.current;
                    if (shadow) {
                        const up = clamp(-r.hopY * 0.02, 0, 0.6);
                        shadow.style.transform = `scaleX(${(1 - up * 0.6).toFixed(3)})`;
                        shadow.style.opacity = String(1 - up);
                    }
                };

                /* ───── scheduling ───── */
                const scheduleNext = (delayMs: number) => {
                    if (cancelled) return;
                    if (timerRef.current) window.clearTimeout(timerRef.current);
                    timerRef.current = window.setTimeout(startStroll, delayMs);
                };

                const finish = () => {
                    if (cancelled) return;
                    gsap.ticker.remove(render);
                    const r = rigRef.current;
                    r.walkOn = false;
                    r.interactive = false;
                    quoteTlRef.current?.kill();
                    reactTlRef.current?.kill();
                    if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
                    if (bubbleRef.current) gsap.set(bubbleRef.current, { autoAlpha: 0, scale: 0 });
                    if (walkerRef.current) gsap.set(walkerRef.current, { autoAlpha: 0 });
                    setIsAngry(false);
                    scheduleNext(intervalMs + Math.random() * 8000);
                };

                /* ═══════════ one full visit: peek → ask → walk in → stop & talk → leave ═══════════ */
                const startStroll = () => {
                    const root = rootRef.current;
                    const walker = walkerRef.current;
                    if (cancelled || !root || !walker) return;
                    if (document.hidden) {
                        scheduleNext(3000);
                        return;
                    }

                    strollTlRef.current?.kill();
                    reactTlRef.current?.kill();
                    if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);

                    const vw = root.clientWidth;
                    const d: -1 | 1 = directionRef.current === 'rtl' ? -1 : 1;
                    directionRef.current = d === -1 ? 'ltr' : 'rtl';
                    const e0 = d === -1 ? vw : -SPRITE_W;

                    if (flipWrapRef.current) {
                        flipWrapRef.current.style.transform = d === -1 ? '' : 'scaleX(-1)';
                    }
                    Object.assign(rig, makeRig(speedPxPerSec, e0, d, gsap.ticker.time));
                    rapidClickCountRef.current = 0;
                    setIsAngry(false);

                    // pose once BEFORE showing, so the cat never flashes at x = 0
                    gsap.ticker.remove(render);
                    render(gsap.ticker.time, 16);
                    gsap.set(walker, { autoAlpha: 1 });
                    gsap.ticker.add(render);

                    const V = speedPxPerSec;
                    const S = STRIDE_PX;
                    const PEEK_A = 30; // px of cat visible on first peek
                    const PEEK_B = 50; // px visible on the bolder second peek
                    const hello = pick(PEEK_HELLO);
                    const ask = pick(PEEK_ASK);
                    const note = STOP_NOTES[noteIdxRef.current++ % STOP_NOTES.length];

                    const tl = gsap.timeline({ onComplete: finish });
                    strollTlRef.current = tl;

                    /* 1 ── first shy peek: "hello?" */
                    tl.to(rig, { f: PEEK_A, duration: 1.0, ease: 'sine.out' }, 0.4)
                        .to(
                            rig,
                            { headPitch: 6, earFlat: 0.25, eyeWide: 0.4, crouch: 0.6, duration: 0.8, ease: 'sine.out' },
                            '<'
                        )
                        .call(() => showBubble(hello, holdFor(hello), PEEK_A))
                        .to(rig, { look: -1, duration: 0.2, ease: 'power2.out' }, '<+0.2')
                        .to(rig, { look: 1, duration: 0.22, ease: 'power2.inOut' }, '>+0.45')
                        .to(rig, { look: -0.3, duration: 0.22, ease: 'power2.inOut' }, '>+0.3')

                        /* 2 ── duck back out of sight for a beat */
                        .to(rig, { f: 12, duration: 0.65, ease: 'sine.inOut' }, '+=0.15')
                        .to(
                            rig,
                            { earFlat: 0.7, headPitch: -3, eyeWide: 0, look: 0.6, crouch: 0.9, duration: 0.5, ease: 'sine.inOut' },
                            '<'
                        )

                        /* 3 ── braver peek: "can i come in?" */
                        .to(rig, { f: PEEK_B, duration: 0.9, ease: 'sine.out' }, '+=0.5')
                        .to(
                            rig,
                            { earFlat: 0, headPitch: 4, eyeWide: 1, look: -1, crouch: 0.3, duration: 0.7, ease: 'sine.out' },
                            '<'
                        )
                        .call(() => showBubble(ask, holdFor(ask), PEEK_B))
                        .to(
                            rig,
                            { headPitch: -9, earFlat: -0.3, duration: 0.22, ease: 'power2.out' },
                            `<+${(holdFor(ask) * 0.9).toFixed(2)}`
                        )
                        .to(rig, { headPitch: 2, crouch: 0, eyeWide: 0.2, duration: 0.3, ease: 'sine.inOut' })
                        .call(() => {
                            rig.walkOn = true;
                            rig.interactive = true;
                        });

                    /* speed-profile helper: moves the cat `dist` px while speed goes v0 → v1 */
                    let fCur = PEEK_B;
                    const move = (dist: number, v0: number, v1: number) => {
                        if (dist <= 1) return;
                        const dur = (2 * dist) / (v0 + v1);
                        fCur += dist;
                        tl.to(rig, { f: fCur, duration: dur, ease: accelEase(v0, v1) });
                    };

                    /* 4 ── walk in: slow first steps, then a little pace, then normal */
                    const stopF = vw * (0.36 + Math.random() * 0.24);
                    const decel = 2 * S; // ≈ 2 steps per leg to come to a halt
                    move(0.8 * S, 0, 0.55 * V);
                    move(1.4 * S, 0.55 * V, V);
                    move(stopF - fCur - decel, V, V);
                    move(decel, V, 0);

                    /* 5 ── stopped: look up at the viewer, perk ears, talk */
                    const hold = holdFor(note);
                    tl.to(
                        rig,
                        { headPitch: 7, earFlat: -0.2, lash: 0.35, duration: 0.5, ease: 'sine.out' },
                        '+=0.2'
                    )
                        .call(() => showBubble(note, hold))
                        .to(rig, { crouch: 0.35, duration: 0.5, ease: 'sine.inOut' }, '<')
                        .to(
                            rig,
                            { headPitch: 0, earFlat: 0, lash: 0, crouch: 0, duration: 0.5, ease: 'sine.inOut' },
                            `+=${(hold + 0.35).toFixed(2)}`
                        );

                    /* 6 ── leave: slowly → a little pace → normal speed, never faster than cruise */
                    move(0.9 * S, 0, 0.4 * V);
                    move(1.2 * S, 0.4 * V, 0.75 * V);
                    move(1.2 * S, 0.75 * V, V);
                    move(vw + SPRITE_W + 30 - fCur, V, V);
                };

                scheduleNext(initialDelayMs);

                return () => {
                    cancelled = true;
                    gsap.ticker.remove(render);
                    rig.walkOn = false;
                    rig.interactive = false;
                    if (timerRef.current) window.clearTimeout(timerRef.current);
                    if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
                    strollTlRef.current?.kill();
                    quoteTlRef.current?.kill();
                    reactTlRef.current?.kill();
                };
            });

            return () => mm.revert();
        },
        {
            scope: rootRef,
            dependencies: [isHiddenRoute, initialDelayMs, intervalMs, speedPxPerSec, showBubble],
        }
    );

    /* ───────────── hover: eyes widen ───────────── */
    const handleHoverStart = useCallback(() => {
        if (!rigRef.current.interactive) return;
        gsap.to(rigRef.current, { hoverWide: 1, duration: 0.2, ease: 'power2.out', overwrite: 'auto' });
    }, []);

    const handleHoverEnd = useCallback(() => {
        gsap.to(rigRef.current, { hoverWide: 0, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
    }, []);

    /* ───────────── pet / click ───────────── */
    const handlePetCat = useCallback(() => {
        const rig = rigRef.current;
        const stroll = strollTlRef.current;
        if (!rig.interactive || !stroll) return;

        const now = Date.now();
        rapidClickCountRef.current =
            now - lastClickTimeRef.current <= 550 ? rapidClickCountRef.current + 1 : 1;
        lastClickTimeRef.current = now;

        const abused = rapidClickCountRef.current >= 4;
        setIsAngry(abused);

        const nextNote = abused
            ? ANGRY_NOTES[rapidClickCountRef.current % ANGRY_NOTES.length]
            : PET_NOTES[petIdxRef.current++ % PET_NOTES.length];

        // glide to a stop (timeline slows down, legs follow because they're distance-driven)
        gsap.killTweensOf(stroll);
        gsap.to(stroll, { timeScale: 0, duration: 0.4, ease: 'power2.out' });

        reactTlRef.current?.kill();
        const react = gsap.timeline();
        reactTlRef.current = react;

        if (abused) {
            react
                .to(rig, { squash: 0.1, duration: 0.07, ease: 'power2.out' }, 0)
                .to(rig, { hopY: -22, squash: -0.06, duration: 0.17, ease: 'power2.out' }, 0.07)
                .to(rig, { hopY: 0, squash: 0.08, duration: 0.15, ease: 'power2.in' }, 0.24)
                .to(rig, { squash: 0, duration: 0.3, ease: 'elastic.out(1, 0.5)' }, 0.39)
                .to(rig, { shake: 1, duration: 0.05 }, 0.1)
                .to(rig, { shake: 0, duration: 0.5, ease: 'power2.out' }, 0.5)
                .to(rig, { pawRaise: 1, headNudge: -6, flick: 1, duration: 0.16, ease: 'back.out(2)' }, 0)
                .to(rig, { pawRaise: 0, headNudge: 0, flick: 0, duration: 0.3, ease: 'power2.inOut' }, 1.0);
        } else {
            react
                .to(rig, { squash: 0.07, duration: 0.08, ease: 'power2.out' }, 0)
                .to(rig, { hopY: -12, squash: -0.04, duration: 0.18, ease: 'power2.out' }, 0.08)
                .to(rig, { hopY: 0, squash: 0.05, duration: 0.16, ease: 'power2.in' }, 0.26)
                .to(rig, { squash: 0, duration: 0.3, ease: 'elastic.out(1, 0.55)' }, 0.42)
                .to(rig, { pawRaise: 1, headNudge: 6, flick: 0.7, duration: 0.24, ease: 'back.out(1.8)' }, 0.05)
                .to(rig, { pawRaise: 0, headNudge: 0, flick: 0, duration: 0.3, ease: 'power2.inOut' }, 0.95);
        }

        spawnSparks(abused);
        showBubble(nextNote, 1.0);

        // ease back into the walk
        if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
        resumeTimerRef.current = window.setTimeout(() => {
            setIsAngry(false);
            if (strollTlRef.current === stroll && rig.interactive) {
                gsap.to(stroll, { timeScale: 1, duration: 0.7, ease: 'power1.in' });
            }
        }, abused ? 1500 : 1250);
    }, [showBubble, spawnSparks]);

    if (isHiddenRoute) return null;

    const eyeFill = isAngry ? '#ef4444' : '#d8f3c8';

    return (
        <div
            ref={rootRef}
            className="pointer-events-none fixed inset-x-0 bottom-0 z-50 hidden h-40 overflow-hidden select-none sm:block"
        >
            {/* Fading paw-step trail */}
            <div ref={trailRef} className="pointer-events-none absolute inset-0" />

            <div
                ref={walkerRef}
                role="button"
                tabIndex={-1}
                aria-label="Pet the roaming cat"
                onClick={handlePetCat}
                onMouseEnter={handleHoverStart}
                onMouseLeave={handleHoverEnd}
                className="pointer-events-auto invisible absolute bottom-1.5 left-0 cursor-pointer opacity-0 will-change-transform"
                style={{ width: SPRITE_W }}
            >
                <div ref={hopRef} className="relative origin-bottom will-change-transform">
                    {/* Spark / heart burst layer */}
                    <div
                        ref={sparksRef}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-20"
                    />

                    {/* Speech bubble: positioned from the head so it's never cut off at the edge */}
                    <div
                        ref={bubbleRef}
                        className={`pointer-events-none invisible absolute bottom-full z-10 mb-1.5 inline-flex items-center gap-1.5 whitespace-nowrap border px-3 py-1 font-cabin text-xs font-semibold tracking-[0.08em] lowercase opacity-0 shadow-md will-change-transform ${isAngry
                            ? 'border-red-700 bg-red-950 text-white'
                            : 'border-background/30 bg-foreground text-background'
                            }`}
                    >
                        {/* <span
                            aria-hidden="true"
                            className={`h-1.5 w-1.5 rounded-full ${isAngry ? 'bg-red-500 animate-ping' : 'bg-secondary'
                                }`}
                        /> */}
                        <span ref={bubbleTextRef} />
                        <span
                            ref={bubbleTailRef}
                            aria-hidden="true"
                            className={`absolute -bottom-[5px] h-2.5 w-2.5 rotate-45 ${isAngry ? 'bg-red-950' : 'bg-foreground'
                                }`}
                        />
                    </div>

                    {/* Cat */}
                    <div ref={flipWrapRef} className="relative" style={{ filter: GLOW }}>
                        <svg
                            width={SPRITE_W}
                            height={SPRITE_H}
                            viewBox={`0 0 ${VB_W} ${VB_H}`}
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            className="block overflow-visible"
                        >
                            <g ref={part('body')}>
                                {/* Tall, sleek S-curved tail: three chained joints so it ripples */}
                                <g ref={part('tail1')}>
                                    <path d="M107 45 Q117 44 122 36" stroke={BODY} strokeWidth="4.8" strokeLinecap="round" />
                                    <g ref={part('tail2')}>
                                        <path d="M122 36 Q128 27 125 18" stroke={BODY} strokeWidth="4.3" strokeLinecap="round" />
                                        <g ref={part('tail3')}>
                                            <path d="M125 18 Q122 10 129 8" stroke={BODY} strokeWidth="3.8" strokeLinecap="round" />
                                        </g>
                                    </g>
                                </g>

                                {/* Far-side single-bone legs (behind the body) */}
                                <Leg kind="hind" far ox={-6} legRef={part('fh')} />
                                <Leg kind="front" far ox={5} legRef={part('ff')} />

                                {/* Sleek feline torso: supple back, slim waist, smooth neck */}
                                <path
                                    d="M34 41 C36 37 44 38 48 41 C57 42 70 36 86 36.5 C100 37 110 42 110 51 C110 58 103 61 95 60.5 C82 59.5 64 59 50 60 C40 60.5 35 55 34 48 Z"
                                    fill={BODY}
                                />

                                {/* Near-side single-bone legs */}
                                <Leg kind="hind" legRef={part('nh')} />
                                <Leg kind="front" legRef={part('nf')} />

                                {/* Collar + swinging tag */}
                                {/* <path
                                    d="M34.5 44.5 C39 49.5 45.5 49.5 49.5 45"
                                    className="stroke-secondary"
                                    strokeWidth="2.6"
                                    strokeLinecap="round"
                                /> */}
                                {/* <g ref={part('tag')}>
                                    <line x1="42.5" y1="49.3" x2="42.5" y2="51.6" stroke="#d6b34a" strokeWidth="0.8" />
                                    <circle cx="42.5" cy="53.6" r="2.1" fill="#fcd34d" />
                                </g> */}

                                {/* Head: round feline silhouette with pointed ears and almond eyes */}
                                <g ref={part('head')}>
                                    {/* Far ear */}
                                    <g ref={part('earF')}>
                                        <path d="M17 27.5 Q15.5 17 16.8 8.5 Q22.5 15 26 22.8 Z" fill={FAR} />
                                        <path d="M18.2 24.5 Q17.6 17.5 18.2 12.2 Q21.5 16.5 23.8 22 Z" fill="#352329" />
                                    </g>

                                    {/* Round cat head (no dog muzzle) */}
                                    <path
                                        d="M14.5 34.5 C14.5 27.5 19.5 22.5 27.5 22.5 C35.5 22.5 40 27.5 40 34 C40 39.8 35.2 43.2 27.5 43.2 C19.5 43.2 14.5 39.8 14.5 34.5 Z"
                                        fill={BODY}
                                    />

                                    {/* Near ear */}
                                    <g ref={part('earN')}>
                                        <path d="M29.5 23 Q34 14.5 38.5 8 Q40.5 18 38.8 29.5 Z" fill={BODY} />
                                        <path d="M31.8 23.2 Q34.8 16.8 37.4 12.5 Q38.4 19 37.2 26.8 Z" fill="#4a3239" />
                                    </g>

                                    {/* Almond cat eyes (iris + vertical slit pupil + glint) */}
                                    <g ref={part('eyeA')}>
                                        <path d="M16.6 32.8 Q20 27.6 23.4 33.5 Q19.8 38.6 16.6 32.8 Z" fill={eyeFill} />
                                        <g ref={part('pupA')}>
                                            <ellipse cx="20" cy="33.2" rx="0.9" ry="2.5" fill="#0a0a0a" />
                                            <circle cx="20.9" cy="31.9" r="0.65" fill="#fff" opacity="0.9" />
                                        </g>
                                    </g>
                                    <g ref={part('eyeB')}>
                                        <path d="M26.6 33.5 Q30 27.6 33.4 32.8 Q30.2 38.6 26.6 33.5 Z" fill={eyeFill} />
                                        <g ref={part('pupB')}>
                                            <ellipse cx="30" cy="33.2" rx="0.9" ry="2.5" fill="#0a0a0a" />
                                            <circle cx="30.9" cy="31.9" r="0.65" fill="#fff" opacity="0.9" />
                                        </g>
                                    </g>

                                    {/* Furrowed brows when angry */}
                                    {isAngry && (
                                        <path
                                            d="M17.5 29.2 L23.8 31.8 M32.5 29.2 L26.2 31.8"
                                            stroke={BODY}
                                            strokeWidth="2.2"
                                            strokeLinecap="round"
                                        />
                                    )}

                                    {/* Dainty nose, talking mouth, :3 muzzle curve & whiskers */}
                                    <ellipse ref={part('mouth')} cx="24.5" cy="39.4" rx="2.3" ry="1.7" fill="#7c2838" />
                                    <path d="M23.2 36.2 L25.8 36.2 L24.5 37.9 Z" fill="#d48c98" />
                                    <path
                                        d="M24.5 37.8 L24.5 38.7 M21.8 38.9 Q23.2 40.3 24.5 38.7 Q25.8 40.3 27.2 38.9"
                                        stroke="#3d3d46"
                                        strokeWidth="0.85"
                                        strokeLinecap="round"
                                    />
                                    <path
                                        d="M17.5 36.5 L4.5 34.5 M17 38.2 L3.5 38.4 M17.8 39.8 L5.5 42.6 M34.5 36.5 L44.5 35 M34.8 38.2 L45.5 38.8 M34.2 39.8 L44 42.5"
                                        stroke="rgba(255,255,255,0.55)"
                                        strokeWidth="0.75"
                                        strokeLinecap="round"
                                    />
                                </g>
                            </g>
                        </svg>
                    </div>

                    {/* Soft ground shadow (gradient, no blur filter) */}
                    <div
                        ref={shadowRef}
                        aria-hidden="true"
                        className="mx-auto -mt-2 h-2 w-20 rounded-full"
                        style={{
                            background:
                                'radial-gradient(closest-side, rgba(0,0,0,0.45), rgba(0,0,0,0))',
                        }}
                    />
                </div>
            </div>
        </div>
    );
}