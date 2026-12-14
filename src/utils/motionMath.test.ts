import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyNullObjectToFrame,
  DEFAULT_PARALLAX_KEYFRAMES,
  DEFAULT_PIPE_WARP_KEYFRAMES,
  EASE_PRESETS,
  evaluate25DKeyframedCamera,
  evaluateBasicTomatoMotion,
  evaluateCameraDepthOfField,
  evaluateCubicBezierEase,
  evaluateIntroCameraTilt,
  evaluateIntroLoopScene,
  evaluateKeyframedTomatoMotion,
  evaluateNullKeyframedMotion,
  evaluateTomatoRig,
  INTRO_LOOP_DURATION_SEC,
  project3DCameraLayer,
  projectParallaxLayer,
} from './motionMath';

test('evaluateCubicBezierEase matches endpoints and differs between linear and easy-ease', () => {
  assert.equal(evaluateCubicBezierEase(0, EASE_PRESETS['easy-ease']), 0);
  assert.equal(evaluateCubicBezierEase(1, EASE_PRESETS['easy-ease']), 1);

  const linearQuarter = evaluateCubicBezierEase(0.25, EASE_PRESETS.linear);
  const easyQuarter = evaluateCubicBezierEase(0.25, EASE_PRESETS['easy-ease']);
  const snappyQuarter = evaluateCubicBezierEase(0.25, EASE_PRESETS['snappy-bounce']);

  assert.ok(Math.abs(linearQuarter - 0.25) < 0.02);
  assert.ok(easyQuarter < linearQuarter, 'Easy Ease starts slower than linear');
  assert.ok(snappyQuarter > linearQuarter, 'Snappy bounce launches faster than linear');
});

test('evaluateBasicTomatoMotion hits ground at contact and apex at t=0.5 with Bezier arc bend', () => {
  const params = {
    bounceHeight: 120,
    squashAmount: 30,
    rotationDeg: 180,
    minOpacity: 60,
    posOffsetX: 25,
    arcCurveX: 40,
    anchorMode: 'bottom' as const,
    easeHandles: EASE_PRESETS['easy-ease'],
  };

  const contact = evaluateBasicTomatoMotion(0, params);
  assert.equal(contact.yOffset, 0);
  assert.equal(contact.x, 25);
  assert.equal(contact.phaseLabel, 'Contact');
  assert.ok(contact.scaleY < 100, 'Tomato should squash vertically on contact');
  assert.ok(contact.scaleX > 100, 'Tomato should widen horizontally on contact');

  const apex = evaluateBasicTomatoMotion(0.5, params);
  assert.equal(apex.yOffset, -120);
  assert.equal(apex.x, 65);
  assert.equal(apex.phaseLabel, 'Apex');
  assert.equal(apex.opacity, 60);
  assert.equal(apex.rotationDeg, 90);
});

test('evaluateBasicTomatoMotion pipeWarp performs two jumps then disappears into pipe', () => {
  const params = {
    bounceHeight: 132,
    squashAmount: 28,
    rotationDeg: 360,
    minOpacity: 100,
    posOffsetX: -165,
    arcCurveX: 0,
    anchorMode: 'bottom' as const,
    easeHandles: EASE_PRESETS['easy-ease'],
    pipeWarp: true,
    pipeX: 175,
    pipeRimHeight: 86,
  };

  const start = evaluateBasicTomatoMotion(0, params);
  assert.equal(start.x, -165);
  assert.equal(start.phaseLabel, 'Contact');

  const jump1 = evaluateBasicTomatoMotion(0.2, params);
  assert.ok(jump1.yOffset < -80, 'Should complete Jump 1 peak');

  const hopLand = evaluateBasicTomatoMotion(0.39, params);
  assert.equal(hopLand.yOffset, 0, 'Should land on grass between Jump 1 and Jump 2');
  assert.equal(hopLand.phaseLabel, 'Contact');

  const jump2 = evaluateBasicTomatoMotion(0.59, params);
  assert.ok(jump2.yOffset < -120, 'Should jump high on Jump 2');
  assert.ok(jump2.rotationDeg > 100 && jump2.rotationDeg < 300, 'Should spin mid-air on Jump 2');

  const pipeEnd = evaluateBasicTomatoMotion(0.96, params);
  assert.equal(pipeEnd.x, 175);
  assert.equal(pipeEnd.phaseLabel, 'Pipe Warp');
  assert.equal(pipeEnd.isEnteringPipe, true);
  assert.ok(pipeEnd.opacity < 10, 'Should fade out inside the pipe at the end of scene');
});

test('evaluateKeyframedTomatoMotion respects edited keyframe positions and smooth apex scale', () => {
  const edited = DEFAULT_PIPE_WARP_KEYFRAMES.map((kf) =>
    kf.id === 'kf-jump-1' ? { ...kf, t: 0.25, yOffset: -155, rotationDeg: 90 } : kf
  );
  const sample = evaluateKeyframedTomatoMotion(0.25, edited, EASE_PRESETS['easy-ease']);
  assert.equal(sample.yOffset, -155);
  assert.equal(sample.rotationDeg, 90);

  const apexSample = evaluateKeyframedTomatoMotion(0.62, DEFAULT_PIPE_WARP_KEYFRAMES, EASE_PRESETS['easy-ease']);
  assert.equal(apexSample.scaleY, 100, 'Apex should relax to natural 100% proportions without mid-air snap');
});

test('projectParallaxLayer shifts foreground faster than distant background', () => {
  const near = projectParallaxLayer(100, { id: 'fg', name: 'FG', zDepth: -120 }, 600);
  const mid = projectParallaxLayer(100, { id: 'mid', name: 'Mid', zDepth: 200 }, 600);
  const far = projectParallaxLayer(100, { id: 'far', name: 'Far', zDepth: 1200 }, 600);

  assert.ok(Math.abs(near.screenOffsetX) > Math.abs(mid.screenOffsetX));
  assert.ok(Math.abs(mid.screenOffsetX) > Math.abs(far.screenOffsetX));
});

test('applyNullObjectToFrame scales and offsets child only when linked', () => {
  const base = evaluateBasicTomatoMotion(0.5, {
    bounceHeight: 100,
    squashAmount: 0,
    rotationDeg: 0,
    minOpacity: 100,
    posOffsetX: 0,
    arcCurveX: 0,
    anchorMode: 'bottom',
    easeHandles: EASE_PRESETS['easy-ease'],
  });

  const unlinked = applyNullObjectToFrame(base, {
    isLinked: false,
    nullX: 80,
    nullY: -30,
    nullScalePct: 130,
  });
  assert.equal(unlinked.x, base.x);
  assert.equal(unlinked.scaleX, base.scaleX);

  const linked = applyNullObjectToFrame(base, {
    isLinked: true,
    nullX: 80,
    nullY: -30,
    nullScalePct: 120,
  });
  assert.equal(linked.x, 80);
  assert.equal(linked.yOffset, -150);
  assert.equal(linked.scaleX, 120);
});

test('project3DCameraLayer zooms foreground faster than distant clouds during Z push-in', () => {
  const cam = {
    nullPanX: 90,
    nullBoomY: -30,
    nullPushZ: 220,
    nullTiltDeg: 0,
    focalLength: 600,
  };
  const near = project3DCameraLayer(cam, { id: 'fg', name: 'FG', zDepth: -120 }, true);
  const hero = project3DCameraLayer(cam, { id: 'hero', name: 'Hero', zDepth: 0 }, true);
  const clouds = project3DCameraLayer(cam, { id: 'clouds', name: 'Clouds', zDepth: 900 }, true);

  assert.ok(near.zoomGrowthRatio > hero.zoomGrowthRatio);
  assert.ok(hero.zoomGrowthRatio > clouds.zoomGrowthRatio);
  assert.ok(Math.abs(near.screenOffsetX) > Math.abs(clouds.screenOffsetX));
});

test('evaluate25DKeyframedCamera hits exact keyframe values and interpolates cleanly', () => {
  const atStart = evaluate25DKeyframedCamera(0, DEFAULT_PARALLAX_KEYFRAMES, 'easy-ease');
  assert.equal(atStart.camRig.nullPushZ, -195);

  const atOutside = evaluate25DKeyframedCamera(0.62, DEFAULT_PARALLAX_KEYFRAMES, 'easy-ease');
  assert.equal(atOutside.camRig.nullPushZ, 240);

  const customKfs = DEFAULT_PARALLAX_KEYFRAMES.map((kf) =>
    kf.id === 'kf-outside' ? { ...kf, pushZ: 180, panX: -45 } : kf
  );
  const customEval = evaluate25DKeyframedCamera(0.62, customKfs, 'linear');
  assert.equal(customEval.camRig.nullPushZ, 180);
  assert.equal(customEval.camRig.nullPanX, -45);
});

test('evaluateTomatoRig leaves face/stem behind when unparented and carries them when parented', () => {
  const unparented = evaluateTomatoRig({
    t: 0.5,
    isParented: false,
    stemFollowThrough: 0.5,
    headTiltDeg: 10,
    anchorMode: 'bottom',
  });
  assert.ok(unparented.body.y < -80);
  assert.equal(unparented.eyes.y, 0);
  assert.equal(unparented.stem.y, 0);

  const parented = evaluateTomatoRig({
    t: 0.5,
    isParented: true,
    stemFollowThrough: 0.5,
    headTiltDeg: 10,
    anchorMode: 'bottom',
  });
  assert.equal(parented.eyes.y, parented.body.y);
  assert.equal(parented.mouth.y, parented.body.y);
  assert.ok(parented.stem.y < -60);
});

test('evaluateCameraDepthOfField keeps focal subject sharp while blurring foreground train & far mountains', () => {
  const heroWide = evaluateCameraDepthOfField({
    layerZ: 0,
    cameraPushZ: -180,
    focusPlaneZ: 0,
    aperture: 75,
    enableDOF: true,
  });
  assert.equal(heroWide.blurPx, 0);
  assert.equal(heroWide.isInFocus, true);

  const trainSeats = evaluateCameraDepthOfField({
    layerZ: -380,
    cameraPushZ: -180,
    focusPlaneZ: 0,
    aperture: 75,
    enableDOF: true,
  });
  assert.ok(trainSeats.blurPx > 1.5, 'Foreground train seats should defocus when focused outside');

  const farWide = evaluateCameraDepthOfField({
    layerZ: 920,
    cameraPushZ: -180,
    focusPlaneZ: 0,
    aperture: 75,
    enableDOF: true,
  });
  const farCloseUp = evaluateCameraDepthOfField({
    layerZ: 920,
    cameraPushZ: 220,
    focusPlaneZ: 0,
    aperture: 75,
    enableDOF: true,
  });
  assert.ok(farCloseUp.blurPx > farWide.blurPx, 'Background bokeh intensifies during camera push-in');

  const dofDisabled = evaluateCameraDepthOfField({
    layerZ: 920,
    cameraPushZ: 220,
    enableDOF: false,
  });
  assert.equal(dofDisabled.blurPx, 0);
});

test('evaluateIntroCameraTilt starts in sky, reveals AE Tocatto & by Novax Zaw, then settles on loop', () => {
  const start = evaluateIntroCameraTilt(0);
  assert.equal(start.tiltProgress, 0);
  assert.equal(start.titleOpacity, 0);
  assert.equal(start.bylineOpacity, 0);
  assert.equal(start.loopElapsedSec, 0);

  const mid = evaluateIntroCameraTilt(0.95);
  assert.ok(mid.tiltProgress > 0 && mid.tiltProgress < 1, 'Camera should be mid tilt-down');
  assert.equal(mid.titleOpacity, 1, 'AE Tocatto title should be visible during sky tilt');
  assert.ok(mid.bylineOpacity > 0, 'by Novax Zaw should fade in right after title');

  const settled = evaluateIntroCameraTilt(2.5);
  assert.equal(settled.tiltProgress, 1, 'Camera should settle cleanly onto ground stage');
  assert.equal(settled.bylineOpacity, 1);
  assert.ok(settled.loopElapsedSec > 0.4, 'Tocatto jump loop should advance once settled');
});

test('evaluateIntroLoopScene slips and slides in from left, hits & disappears ? box, flips into pipe, then reappears box on loop', () => {
  const metrics = {
    entryStartX: -64,
    startHopX: 140,
    blockX: 280,
    pipeX: 680,
    bonkLift: 92,
    jumpArcHeight: 130,
    pipeH: 96,
  };

  const enteringFromLeft = evaluateIntroLoopScene(INTRO_LOOP_DURATION_SEC * 0.075, metrics);
  assert.ok(enteringFromLeft.catX > metrics.entryStartX && enteringFromLeft.catX < metrics.startHopX, 'Catto leaps in from off-screen left toward startHopX');
  assert.ok(enteringFromLeft.catYOffset < -25, 'Catto enters airborne in a jump arc');
  assert.ok(enteringFromLeft.catRot > 60 && enteringFromLeft.catRot < 300, 'Catto performs a rotate flip while entering from left');
  assert.equal(enteringFromLeft.coinProgress, -1, 'Coin must NOT appear before Tocatto hits the box');

  const landingPuff = evaluateIntroLoopScene(INTRO_LOOP_DURATION_SEC * 0.155, metrics);
  assert.ok(landingPuff.slideDustProgress >= 0, 'Landing skid dust puff triggers on touchdown');

  const slowIn = evaluateIntroLoopScene(INTRO_LOOP_DURATION_SEC * 0.18, metrics);
  assert.equal(slowIn.catYOffset, 0, 'Feet stay planted during slow-in anticipation crouch');
  assert.ok(slowIn.catScaleY < 1, 'Catto squashes smoothly during slow-in anticipation');
  assert.equal(slowIn.blockOpacity, 1, 'Mystery box is visible before impact');

  const secondJumpRise = evaluateIntroLoopScene(INTRO_LOOP_DURATION_SEC * 0.28, metrics);
  assert.ok(secondJumpRise.catRot > 380 && secondJumpRise.catRot < 520, 'Second jump starts smooth continuous flip right after takeoff');

  const atImpact = evaluateIntroLoopScene(INTRO_LOOP_DURATION_SEC * 0.34 + 1e-4, metrics);
  assert.ok(Math.abs(atImpact.catX - metrics.blockX) < 1, 'Tocatto reaches blockX right at impact');
  assert.ok(atImpact.coinProgress >= 0, 'Coin starts popping right at impact');
  assert.ok(atImpact.catRot > 480 && atImpact.catRot < 600, 'Catto is smoothly mid-flip right as it hits the box');

  const secondJumpLand = evaluateIntroLoopScene(INTRO_LOOP_DURATION_SEC * 0.455, metrics);
  assert.equal(secondJumpLand.catYOffset, 0, 'Second jump lands cleanly on the ground at the end of the single process');
  assert.ok(Math.abs(secondJumpLand.catRot - 720) < 6, 'Second jump finishes full 360 flip upon hitting the ground');

  const afterHit = evaluateIntroLoopScene(INTRO_LOOP_DURATION_SEC * 0.61, metrics);
  assert.equal(afterHit.blockOpacity, 0, 'Mystery box disappears after impact while Catto flips & jumps');
  assert.ok(afterHit.catRot > 800 && afterHit.catRot < 1000, 'Catto executes smooth mid-air 360 flip on hero jump after hitting box');

  const pipeJumpFlip = evaluateIntroLoopScene(INTRO_LOOP_DURATION_SEC * 0.82, metrics);
  assert.ok(pipeJumpFlip.catRot > 1160 && pipeJumpFlip.catRot < 1360, 'Catto executes smooth 360 rotate flip on final jump onto the pipe');

  const onPipe = evaluateIntroLoopScene(INTRO_LOOP_DURATION_SEC * 0.955, metrics);
  assert.equal(onPipe.isEnteringPipe, true, 'Tocatto continues jumping to and sliding into the pipe');
  assert.ok(onPipe.catOpacity < 0.6, 'Tocatto fades down into the pipe before looping');

  const boxReappears = evaluateIntroLoopScene(INTRO_LOOP_DURATION_SEC * 0.99, metrics);
  assert.equal(boxReappears.blockOpacity, 1, 'Mystery box reappears before loop restarts');
  assert.ok(Math.abs(boxReappears.blockScale - 1) < 0.05);

  const loopedStart = evaluateIntroLoopScene(INTRO_LOOP_DURATION_SEC, metrics);
  assert.equal(loopedStart.catX, metrics.entryStartX, 'Scene loops cleanly back to off-screen left slide-in');
  assert.equal(loopedStart.coinProgress, -1);
  assert.equal(loopedStart.blockOpacity, 1);
});

test('evaluateNullKeyframedMotion interpolates Null X and Scale across editable keyframes', () => {
  const kfs = [
    { id: 'n1', label: 'Start', t: 0.0, x: -80, scalePct: 90 },
    { id: 'n2', label: 'Mid', t: 0.5, x: 40, scalePct: 120 },
  ];
  assert.deepEqual(evaluateNullKeyframedMotion(0, kfs, EASE_PRESETS.linear), { x: -80, scalePct: 90 });
  assert.deepEqual(evaluateNullKeyframedMotion(0.25, kfs, EASE_PRESETS.linear), { x: -20, scalePct: 105 });
  assert.deepEqual(evaluateNullKeyframedMotion(0.5, kfs, EASE_PRESETS.linear), { x: 40, scalePct: 120 });
});
