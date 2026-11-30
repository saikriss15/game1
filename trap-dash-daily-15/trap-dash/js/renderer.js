// --- LEGEND-LEVEL DUAL-THEME RENDERER ---

function draw() {
  ctx.save();

  if (gameMode === 'home') {
    drawAtmosphere();
    ctx.restore();
    return;
  }

  if (gameMode === 'mapTransition') {
    drawMapTransition();
    drawLightingAndParticles();
    ctx.restore();
    return;
  }

  if (shakeFrames > 0) {
    ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
  }

  drawAtmosphere();
  if (!levelState) { ctx.restore(); return; }

  drawPlatforms();
  drawDimensionalPortal();
  drawTraps();
  drawChaser();
  drawAfterImages();
  drawHeroRig();
  drawLightingAndParticles();

  ctx.restore();
}

function drawMapTransition() {
  const n1 = MAP_NODES[mapTrans.fromIdx];
  const n2 = MAP_NODES[mapTrans.toIdx];

  if (theme === 'cyber') {
    const bg = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 480);
    bg.addColorStop(0, '#0c1833');
    bg.addColorStop(1, '#02050c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(34, 211, 238, 0.08)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx < W; gx += 40) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
    }
    for (let gy = 0; gy < H; gy += 40) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
    }

    const scanX = (frameCount * 5) % (W + 120) - 60;
    const scanGrad = ctx.createLinearGradient(scanX - 50, 0, scanX, 0);
    scanGrad.addColorStop(0, 'rgba(34, 211, 238, 0)');
    scanGrad.addColorStop(1, 'rgba(34, 211, 238, 0.14)');
    ctx.fillStyle = scanGrad;
    ctx.fillRect(scanX - 50, 0, 50, H);
  } else {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#bae6fd');
    bg.addColorStop(0.5, '#fbcfe8');
    bg.addColorStop(1, '#fef3c7');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
    ctx.lineWidth = 3;
    for (let wy = 75; wy < H; wy += 65) {
      ctx.beginPath();
      for (let wx = 0; wx <= W; wx += 24) {
        const yOff = Math.sin(wx * 0.03 + frameCount * 0.05 + wy) * 4;
        if (wx === 0) ctx.moveTo(wx, wy + yOff);
        else ctx.lineTo(wx, wy + yOff);
      }
      ctx.stroke();
    }
  }

  for (let i = 0; i < MAP_NODES.length - 1; i++) {
    const a = MAP_NODES[i];
    const b = MAP_NODES[i + 1];
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2 - 22;
    const isDone = i < mapTrans.fromIdx;
    const isActive = i === mapTrans.fromIdx;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(mx, my, b.x, b.y);
    if (theme === 'cyber') {
      ctx.strokeStyle = isDone ? '#22c55e' : (isActive ? '#22d3ee' : 'rgba(148, 163, 184, 0.25)');
      ctx.lineWidth = isActive ? 4 : 2;
      if (!isDone && !isActive) ctx.setLineDash([5, 5]);
      ctx.stroke();
    } else {
      ctx.strokeStyle = isDone ? '#f472b6' : (isActive ? '#ffffff' : 'rgba(255, 255, 255, 0.5)');
      ctx.lineWidth = isActive ? 5 : 3.5;
      ctx.setLineDash([6, 8]);
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    ctx.restore();
  }

  MAP_NODES.forEach((node, i) => {
    const completed = i <= mapTrans.fromIdx;
    const isTarget = i === mapTrans.toIdx;
    const pulse = isTarget ? Math.sin(frameCount * 0.14) * 3.5 : 0;

    ctx.save();
    ctx.translate(node.x, node.y);

    if (theme === 'cyber') {
      ctx.beginPath();
      for (let s = 0; s < 6; s++) {
        const ang = (Math.PI / 3) * s;
        const r = (isTarget ? 19 : 15) + pulse * 0.45;
        if (s === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
        else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
      }
      ctx.closePath();
      ctx.fillStyle = completed ? '#052e16' : (isTarget ? '#082f49' : '#0f172a');
      ctx.fill();
      ctx.strokeStyle = completed ? '#22c55e' : (isTarget ? '#22d3ee' : '#475569');
      ctx.lineWidth = isTarget ? 2.5 : 1.5;
      ctx.stroke();

      ctx.fillStyle = completed ? '#4ade80' : (isTarget ? '#22d3ee' : '#94a3b8');
      ctx.font = '900 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(completed ? '✓' : (i + 1 < 10 ? `0${i + 1}` : `${i + 1}`), 0, 4);

      ctx.fillStyle = isTarget ? '#38bdf8' : 'rgba(148, 163, 184, 0.7)';
      ctx.font = '800 9px sans-serif';
      ctx.fillText(node.cyberName, 0, 29);
    } else {
      ctx.fillStyle = completed ? '#34d399' : (isTarget ? '#ff2e74' : '#f9a8d4');
      ctx.beginPath();
      ctx.ellipse(0, 5, 22 + pulse * 0.35, 12 + pulse * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(0, 1, 18 + pulse * 0.35, 9 + pulse * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = completed ? '#059669' : '#e11d48';
      ctx.font = '900 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(completed ? '★' : `${i + 1}`, 0, 4);

      ctx.fillStyle = isTarget ? '#be123c' : '#9d174d';
      ctx.font = '800 9px sans-serif';
      ctx.fillText(node.cuteName, 0, 27);
    }
    ctx.restore();
  });

  for (let i = 0; i < mapTrans.trail.length; i++) {
    const pt = mapTrans.trail[i];
    const ratio = i / mapTrans.trail.length;
    ctx.fillStyle = theme === 'cyber'
      ? `rgba(34, 211, 238, ${ratio * 0.6})`
      : `rgba(255, 255, 255, ${ratio * 0.7})`;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 2 + ratio * 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const ease = mapTrans.progress < 0.5
    ? 2 * mapTrans.progress * mapTrans.progress
    : 1 - Math.pow(-2 * mapTrans.progress + 2, 2) / 2;
  const pos = getMapCurvePoint(n1, n2, Math.min(1, ease));
  const nextPos = getMapCurvePoint(n1, n2, Math.min(1, ease + 0.03));
  const angle = Math.atan2(nextPos.y - pos.y, nextPos.x - pos.x);

  drawTravelVehicle(pos.x, pos.y, mapTrans.phase === 'arrive' ? 0 : angle);

  const targetNode = MAP_NODES[mapTrans.toIdx];
  const label = mapTrans.phase === 'arrive'
    ? (theme === 'cyber' ? `ARRIVED: ${targetNode.cyberName} — DEPLOYING!` : `WELCOME TO ${targetNode.cuteName}!`)
    : (theme === 'cyber' ? `WARPING TO ${targetNode.cyberName}...` : `SAILING TO ${targetNode.cuteName}...`);

  ctx.save();
  ctx.fillStyle = theme === 'cyber' ? 'rgba(10, 15, 28, 0.9)' : 'rgba(255, 255, 255, 0.94)';
  ctx.strokeStyle = theme === 'cyber' ? '#22d3ee' : '#fb7185';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(W / 2 - 190, H - 52, 380, 36, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = theme === 'cyber' ? '#38bdf8' : '#e11d48';
  ctx.font = '900 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, W / 2, H - 29);
  ctx.restore();
}

function drawTravelVehicle(x, y, angle) {
  const bob = Math.sin(frameCount * 0.25) * 3;
  ctx.save();
  ctx.translate(x, y - 10 + bob);

  if (theme === 'cyber') {
    ctx.rotate(angle * 0.45);
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(-20, 5);
    ctx.lineTo(-34 - Math.random() * 9, 8);
    ctx.lineTo(-20, 11);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-20, 11);
    ctx.lineTo(13, 11);
    ctx.lineTo(24, 4);
    ctx.lineTo(7, 2);
    ctx.lineTo(-15, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(-14, 11, 26, 3);

    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -9);
    ctx.quadraticCurveTo(-16, -13 + bob, -26, -7 - bob);
    ctx.stroke();

    ctx.fillStyle = '#090d16';
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-6, -16, 15, 13, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(1, -12, 7, 3.5);
  } else {
    ctx.rotate(Math.sin(frameCount * 0.16) * 0.12);

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-20, 2);
    ctx.lineTo(20, 2);
    ctx.lineTo(13, 13);
    ctx.lineTo(-13, 13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(4, 2); ctx.lineTo(4, -22);
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(5, -21);
    ctx.lineTo(19, -7);
    ctx.lineTo(5, -4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ff2e74';
    ctx.beginPath();
    ctx.arc(-5, -4, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-8, -13, 2.2, 5.5, -0.2, 0, Math.PI * 2);
    ctx.ellipse(-2, -13, 2.2, 5.5, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-3, -5, 2, 0, Math.PI * 2);
    ctx.arc(1, -5, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawAtmosphere() {
  if (theme === 'cyber') {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#02040a');
    grad.addColorStop(0.6, '#091124');
    grad.addColorStop(1, '#172554');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const beamGrad = ctx.createLinearGradient(0, 0, 0, 350);
    beamGrad.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
    beamGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(140, 0); ctx.lineTo(220, 0); ctx.lineTo(320, 350); ctx.lineTo(60, 350);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(580, 0); ctx.lineTo(670, 0); ctx.lineTo(780, 350); ctx.lineTo(490, 350);
    ctx.fill();
    ctx.restore();

    const towers = [
      [10, 120, 74, '#0ea5e9'], [100, 180, 62, '#f43f5e'], [185, 95, 90, '#38bdf8'],
      [305, 165, 68, '#8b5cf6'], [415, 100, 95, '#0ea5e9'], [540, 155, 76, '#f43f5e'],
      [650, 115, 98, '#38bdf8']
    ];
    for (const [bx, by, bw, rim] of towers) {
      ctx.fillStyle = '#050814';
      ctx.fillRect(bx, by, bw, 350 - by);
      ctx.fillStyle = rim;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(bx, by, 2.5, 350 - by);
      ctx.fillRect(bx + 12, by + 20, bw - 24, 3);
      ctx.fillRect(bx + 12, by + 36, bw - 36, 3);
      ctx.globalAlpha = 1;
    }

    ctx.strokeStyle = 'rgba(125, 211, 252, 0.18)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (const w of weather) {
      ctx.moveTo(w.x, w.y);
      ctx.lineTo(w.x - 2, w.y + 12);
    }
    ctx.stroke();
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#fbcfe8');
    grad.addColorStop(0.55, '#fff1f2');
    grad.addColorStop(1, '#fef08a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.beginPath();
    ctx.moveTo(640, 0); ctx.lineTo(760, 0); ctx.lineTo(480, 350); ctx.lineTo(310, 350);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#f9a8d4';
    ctx.beginPath();
    ctx.moveTo(0, 350);
    for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 290 + Math.sin(x * 0.007) * 32);
    ctx.lineTo(W, 350);
    ctx.fill();

    ctx.fillStyle = '#fce7f3';
    ctx.beginPath();
    ctx.moveTo(0, 350);
    for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 318 + Math.cos(x * 0.01 + 1) * 20);
    ctx.lineTo(W, 350);
    ctx.fill();

    ctx.fillStyle = 'rgba(244, 114, 182, 0.55)';
    for (const w of weather) {
      ctx.save();
      ctx.translate(w.x, w.y);
      ctx.rotate(w.rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, w.size + 1.5, w.size * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

function drawPlatforms() {
  for (const plat of levelState.platforms) {
    const sx = plat.shake ? (Math.random() - 0.5) * 6 : 0;
    const px = plat.x + sx;

    if (theme === 'cyber') {
      const pGrad = ctx.createLinearGradient(0, plat.y, 0, plat.y + plat.h);
      pGrad.addColorStop(0, '#1e293b');
      pGrad.addColorStop(0.2, '#0f172a');
      pGrad.addColorStop(1, '#020617');
      ctx.fillStyle = pGrad;
      ctx.fillRect(px, plat.y, plat.w, plat.h);

      const accent = plat.type === 'fall' ? '#f43f5e' : '#22d3ee';
      ctx.fillStyle = accent;
      ctx.fillRect(px, plat.y, plat.w, 5);

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let hx = px + 12; hx < px + plat.w - 14; hx += 28) {
        ctx.moveTo(hx, plat.y + 10);
        ctx.lineTo(hx + 14, plat.y + 36);
      }
      ctx.stroke();

      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px + 0.75, plat.y + 0.75, plat.w - 1.5, plat.h - 1.5);
    } else {
      ctx.fillStyle = plat.type === 'fall' ? '#fb7185' : '#f472b6';
      ctx.beginPath();
      ctx.roundRect(px, plat.y, plat.w, plat.h, [12, 12, 0, 0]);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(px, plat.y, plat.w, 12, [12, 12, 4, 4]);
      ctx.fill();
    }
  }
}

function drawDimensionalPortal() {
  const g = levelState.goal;
  const cx = g.x + g.w / 2;
  const cy = g.y + g.h / 2;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  const mainColor = theme === 'cyber' ? '#22d3ee' : '#34d399';
  const coreColor = theme === 'cyber' ? '#a855f7' : '#fef08a';

  const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, 46);
  aura.addColorStop(0, coreColor);
  aura.addColorStop(0.5, mainColor);
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, 46, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(cx, cy);
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.rotate(frameCount * (0.05 + i * 0.03) * (i % 2 === 0 ? 1 : -1));
    ctx.strokeStyle = i === 0 ? '#ffffff' : mainColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14 + i * 5, 28 + i * 4, 0, 0, Math.PI * 1.65);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// --- CHASER WALL / SAW SWEEPER ---
function drawChaser() {
  const ch = levelState.chaser;
  if (!ch || !ch.active) return;

  ctx.save();
  if (theme === 'cyber') {
    // Deadly Laser Wall + Spinning Saw Blades
    const grad = ctx.createLinearGradient(ch.x - 50, 0, ch.x + 24, 0);
    grad.addColorStop(0, 'rgba(225, 29, 72, 0.92)');
    grad.addColorStop(0.7, 'rgba(244, 63, 94, 0.45)');
    grad.addColorStop(1, 'rgba(244, 63, 94, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, Math.max(0, ch.x + 24), 350);

    // Glowing Laser Edge
    ctx.fillStyle = '#fda4af';
    ctx.fillRect(ch.x - 4, 0, 6, 350);

    // Spinning Saw Blades along the front
    for (let sy = 50; sy <= 320; sy += 68) {
      ctx.save();
      ctx.translate(ch.x, sy);
      ctx.rotate(frameCount * 0.28);
      ctx.fillStyle = '#f43f5e';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let t = 0; t < 8; t++) {
        const a = (Math.PI / 4) * t;
        const r = t % 2 === 0 ? 18 : 10;
        if (t === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else {
    // Cute Mode: Giant Grumpy Rolling Storm Cloud Wall!
    ctx.fillStyle = 'rgba(131, 24, 67, 0.72)';
    ctx.fillRect(0, 0, Math.max(0, ch.x - 10), 350);

    for (let cy = 40; cy <= 330; cy += 52) {
      const puff = Math.sin(frameCount * 0.15 + cy) * 6;
      ctx.fillStyle = '#be123c';
      ctx.beginPath();
      ctx.arc(ch.x - 10 + puff, cy, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(ch.x - 16 + puff, cy - 4, 24, 0, Math.PI * 2);
      ctx.fill();
    }
    // Angry Eyes on the Chasing Cloud
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(ch.x - 2, 235, 6, 0, Math.PI * 2);
    ctx.arc(ch.x - 2, 265, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawTraps() {
  for (const trap of levelState.traps) {
    // 1. Coiled Hydraulic Spring
    if (trap.type === 'spring') {
      const ext = trap.anim || 0;
      const topY = trap.y - ext;

      ctx.fillStyle = '#64748b';
      ctx.fillRect(trap.x + trap.w / 2 - 6, topY + 8, 12, (trap.y + 16) - (topY + 8));

      ctx.strokeStyle = theme === 'cyber' ? '#facc15' : '#fb7185';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(trap.x + 8, trap.y + 16);
      ctx.lineTo(trap.x + trap.w - 8, (trap.y + 16 + topY) / 2);
      ctx.lineTo(trap.x + 8, topY + 6);
      ctx.stroke();

      ctx.fillStyle = theme === 'cyber' ? '#facc15' : '#ff2e74';
      ctx.beginPath();
      ctx.roundRect(trap.x, topY, trap.w, 11, 4);
      ctx.fill();
    }

    // 2. Mid-Air Bubble / Plasma Mine
    if (trap.type === 'bubble' && trap.burstTimer <= 0) {
      const pulse = Math.sin(frameCount * 0.16) * 2.5;
      ctx.save();
      ctx.translate(trap.x, trap.y);
      if (theme === 'cyber') {
        ctx.rotate(frameCount * 0.06);
        ctx.fillStyle = '#9f1239';
        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, trap.r + pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(244, 114, 182, 0.7)';
        ctx.beginPath();
        ctx.arc(0, 0, trap.r + pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. Overhead Crusher Press
    if (trap.type === 'crusher') {
      ctx.fillStyle = theme === 'cyber' ? '#334155' : '#fda4af';
      ctx.fillRect(trap.x + trap.w / 2 - 12, 0, 24, trap.y);

      if (theme === 'cyber') {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(trap.x, trap.y, trap.w, trap.h);
        const edge = trap.cooldown > 0 ? '#22d3ee' : '#f43f5e';
        ctx.strokeStyle = edge;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(trap.x, trap.y, trap.w, trap.h);
        ctx.fillStyle = edge;
        ctx.fillRect(trap.x, trap.y + trap.h - 7, trap.w, 7);
      } else {
        ctx.fillStyle = trap.cooldown > 0 ? '#f9a8d4' : '#fb7185';
        ctx.beginPath();
        ctx.roundRect(trap.x, trap.y, trap.w, trap.h, 8);
        ctx.fill();
        ctx.fillStyle = '#fff1f2';
        ctx.fillRect(trap.x + 4, trap.y + trap.h - 12, trap.w - 8, 10);
      }
    }

    // 4. Horizontal Head-Height Dasher (Must Bend Down / Duck!)
    if (trap.type === 'dasher') {
      if (trap.state === 'warn') {
        // Flashing Targeting Laser Warning Line
        ctx.save();
        ctx.strokeStyle = theme === 'cyber' ? 'rgba(244, 63, 94, 0.75)' : 'rgba(255, 46, 116, 0.7)';
        ctx.lineWidth = 2 + Math.sin(frameCount * 0.6) * 1.5;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.moveTo(0, trap.y + trap.h / 2);
        ctx.lineTo(W, trap.y + trap.h / 2);
        ctx.stroke();

        // Warning Icon on Right Edge
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.arc(W - 26, trap.y + trap.h / 2, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = '900 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('!', W - 26, trap.y + trap.h / 2 + 5);
        ctx.restore();
      } else if (trap.state === 'dash') {
        ctx.save();
        if (theme === 'cyber') {
          // High-Speed Neon Plasma Lance / Drone
          ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
          ctx.fillRect(trap.x + 12, trap.y + 3, trap.w + 38, trap.h - 6);

          ctx.fillStyle = '#f43f5e';
          ctx.beginPath();
          ctx.moveTo(trap.x, trap.y + trap.h / 2);
          ctx.lineTo(trap.x + 16, trap.y);
          ctx.lineTo(trap.x + trap.w, trap.y + 3);
          ctx.lineTo(trap.x + trap.w, trap.y + trap.h - 3);
          ctx.lineTo(trap.x + 16, trap.y + trap.h);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#fef08a';
          ctx.fillRect(trap.x + 14, trap.y + 5, trap.w - 18, trap.h - 10);
        } else {
          // Cute Mode: Zooming Candy Rocket / Bee
          ctx.fillStyle = '#ff2e74';
          ctx.beginPath();
          ctx.roundRect(trap.x, trap.y, trap.w, trap.h, 8);
          ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(trap.x + 12, trap.y + 2, 10, trap.h - 4);
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(trap.x + 8, trap.y + trap.h / 2, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // 5. Aerial Down-Pusher (Dashes Down to Push You!)
    if (trap.type === 'downPusher') {
      ctx.save();
      if (trap.state === 'idle' && trap.cooldown <= 0) {
        // Subtle downward sensor cone
        ctx.fillStyle = theme === 'cyber' ? 'rgba(250, 204, 21, 0.08)' : 'rgba(251, 113, 133, 0.1)';
        ctx.beginPath();
        ctx.moveTo(trap.x + 6, trap.y + trap.h);
        ctx.lineTo(trap.x + trap.w - 6, trap.y + trap.h);
        ctx.lineTo(trap.x + trap.w + 10, 350);
        ctx.lineTo(trap.x - 10, 350);
        ctx.fill();
      }

      if (theme === 'cyber') {
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = trap.state === 'slamming' ? '#f43f5e' : '#facc15';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(trap.x, trap.y, trap.w, trap.h, 6);
        ctx.fill();
        ctx.stroke();

        // Downward Thruster Arrows
        ctx.fillStyle = trap.state === 'slamming' ? '#f43f5e' : '#facc15';
        ctx.beginPath();
        ctx.moveTo(trap.x + trap.w / 2 - 9, trap.y + 12);
        ctx.lineTo(trap.x + trap.w / 2 + 9, trap.y + 12);
        ctx.lineTo(trap.x + trap.w / 2, trap.y + 26);
        ctx.closePath();
        ctx.fill();
      } else {
        // Cute Floating Anvil / Grumpy Cloud Slammer
        ctx.fillStyle = trap.state === 'slamming' ? '#e11d48' : '#fb7185';
        ctx.beginPath();
        ctx.roundRect(trap.x, trap.y, trap.w, trap.h, 12);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = '900 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('▼', trap.x + trap.w / 2, trap.y + 24);
      }
      ctx.restore();
    }

    // 6. Revealed Hidden Brick
    if (trap.type === 'hiddenBlock' && trap.revealed) {
      ctx.fillStyle = theme === 'cyber' ? '#f43f5e' : '#fbbf24';
      ctx.beginPath();
      ctx.roundRect(trap.x, trap.y, trap.w, trap.h, 6);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 18px sans-serif';
      ctx.fillText('!', trap.x + 17, trap.y + 21);
    }
  }
}

function drawAfterImages() {
  for (const img of afterImages) {
    ctx.save();
    ctx.globalAlpha = img.alpha * 0.6;
    ctx.fillStyle = theme === 'cyber' ? '#22d3ee' : '#f472b6';
    ctx.beginPath();
    ctx.roundRect(img.x + 4, img.y + 4, player.w - 8, img.h - 6, 8);
    ctx.fill();
    ctx.restore();
  }
}

function drawHeroRig() {
  const cx = player.x + player.w / 2;
  const bottomY = player.y + player.h;

  if (!player.dead && !player.enteringPortal) {
    ctx.save();
    ctx.strokeStyle = theme === 'cyber' ? '#f43f5e' : '#fef08a';
    ctx.shadowColor = theme === 'cyber' ? '#f43f5e' : '#facc15';
    ctx.shadowBlur = 10;
    ctx.lineCap = 'round';
    for (let i = 0; i < scarfNodes.length - 1; i++) {
      ctx.lineWidth = Math.max(2, 7 - i * 0.8);
      ctx.beginPath();
      ctx.moveTo(scarfNodes[i].x, scarfNodes[i].y);
      ctx.lineTo(scarfNodes[i + 1].x, scarfNodes[i + 1].y);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.translate(cx, bottomY);

  if (player.spinAngle !== 0) {
    ctx.translate(0, -player.h / 2);
    ctx.rotate(player.spinAngle);
    ctx.translate(0, player.h / 2);
  } else {
    ctx.rotate(player.tilt);
  }

  if (player.squashed) {
    ctx.scale(1.8, 0.16);
  } else if (player.crouching) {
    // Tactical Crouch / Bend-Down Pose!
    ctx.scale(1.22 * player.scaleX, 0.56 * player.scaleY);
  } else {
    ctx.scale(player.scaleX, player.scaleY);
  }

  const stride = player.grounded ? Math.sin(player.walkCycle) : 0.85;
  const kneeBend = player.grounded ? Math.abs(Math.cos(player.walkCycle)) * 4 : 6;

  if (theme === 'cyber') {
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(-stride * 8, -16);
    ctx.stroke();

    ctx.strokeStyle = '#0369a1';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-2, -13);
    ctx.lineTo(-2 - stride * 6, -7 - kneeBend * 0.5);
    ctx.lineTo(-4 - stride * 9, -1);
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-9, -26, 18, 15, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(player.facing * 3, -19, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(2, -13);
    ctx.lineTo(2 + stride * 7, -7 - kneeBend * 0.5);
    ctx.lineTo(4 + stride * 9, -1);
    ctx.stroke();

    ctx.fillStyle = '#090d16';
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-11, -40, 22, 16, [9, 9, 5, 5]);
    ctx.fill();
    ctx.stroke();

    const visorColor = player.panicTimer > 0 ? '#f43f5e' : '#22d3ee';
    const vx = player.facing === 1 ? -1 : -11;
    ctx.fillStyle = visorColor;
    ctx.shadowColor = visorColor;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.roundRect(vx, -34, 12, 4.5, 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(stride * 8, -15);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#be123c';
    ctx.beginPath();
    ctx.roundRect(-8 + stride * 6, -9, 6, 9, 3);
    ctx.roundRect(2 - stride * 6, -9, 6, 9, 3);
    ctx.fill();

    ctx.fillStyle = '#ff2e74';
    ctx.beginPath();
    ctx.roundRect(-13, -33, 26, 26, [15, 15, 10, 10]);
    ctx.fill();

    const earBend = player.crouching ? -player.facing * 12 : (-player.facing * 4 + player.earLag * 0.6);
    ctx.beginPath();
    ctx.ellipse(-5 + earBend * 0.4, -40, 4.2, 10.5, earBend * 0.06, 0, Math.PI * 2);
    ctx.ellipse(5 + earBend * 0.4, -40, 4.2, 10.5, earBend * 0.06, 0, Math.PI * 2);
    ctx.fill();

    const eyeOff = player.facing * 4.5;
    const eyeR = player.panicTimer > 0 ? 5.2 : 4.2;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-5 + eyeOff, -21, eyeR, 0, Math.PI * 2);
    ctx.arc(5 + eyeOff, -21, eyeR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.arc(-4.5 + eyeOff, -21, 2.2, 0, Math.PI * 2);
    ctx.arc(5.5 + eyeOff, -21, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawLightingAndParticles() {
  for (const d of debris) {
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.rotate(d.rot);
    ctx.fillStyle = d.color;
    ctx.fillRect(-d.size / 2, -d.size / 2, d.size, d.size * 0.6);
    ctx.restore();
  }

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const s of shockwaves) {
    ctx.strokeStyle = s.color;
    ctx.globalAlpha = Math.max(0, s.alpha);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
