// --- LEGEND-LEVEL DUAL-THEME RENDERER ---

function getSkinPalette() {
  const s = profile.equippedSkin || 'classic';
  if (s === 'glitch') {
    const hue = (frameCount * 4) % 360;
    return {
      cyberMain: `hsl(${hue}, 90%, 60%)`,
      cyberDark: '#090d16',
      cuteMain: `hsl(${hue}, 85%, 62%)`,
      cuteFeet: `hsl(${(hue + 40) % 360}, 70%, 40%)`,
      alpha: 1
    };
  }
  const map = {
    classic: { cyberMain: '#22d3ee', cyberDark: '#0f172a', cuteMain: '#ff2e74', cuteFeet: '#be123c', alpha: 1 },
    crimson: { cyberMain: '#f43f5e', cyberDark: '#1f0910', cuteMain: '#fb7185', cuteFeet: '#9f1239', alpha: 1 },
    toxic:   { cyberMain: '#a3e635', cyberDark: '#0f1f0a', cuteMain: '#4ade80', cuteFeet: '#166534', alpha: 1 },
    frost:   { cyberMain: '#60a5fa', cyberDark: '#0b192e', cuteMain: '#334155', cuteFeet: '#0f172a', alpha: 1 },
    phantom: { cyberMain: '#e2e8f0', cyberDark: '#1e293b', cuteMain: '#ffffff', cuteFeet: '#94a3b8', alpha: 0.62 },
    gold:    { cyberMain: '#facc15', cyberDark: '#291d04', cuteMain: '#fbbf24', cuteFeet: '#b45309', alpha: 1 }
  };
  return map[s] || map.classic;
}

function draw() {
  ctx.save();

  if (gameMode === 'home') {
    drawAtmosphere(0);
    ctx.restore();
    return;
  }

  if (gameMode === 'mapTransition') {
    drawMapTransition();
    drawLightingAndParticles(0);
    ctx.restore();
    return;
  }

  if (shakeFrames > 0) {
    ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
  }

  drawAtmosphere(cameraX);
  if (!levelState) { ctx.restore(); return; }

  ctx.save();
  ctx.translate(-cameraX, 0);

  drawPlatforms();
  drawCheckpoints();
  drawStoryEntities();
  drawDimensionalPortal();
  drawTraps();
  drawProjectiles();
  drawChaser();
  drawAfterImages();
  drawHeroRig();
  drawLightingAndParticles(cameraX);

  ctx.restore();
  ctx.restore();
}

function drawCheckpoints() {
  const list = levelState.checkpoints || (levelState.checkpoint ? [levelState.checkpoint] : []);
  for (const cp of list) {
    ctx.save();
    const cx = cp.x + cp.w / 2;
    const active = cp.reached;
    if (theme === 'cyber') {
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = active ? '#4ade80' : '#38bdf8';
      ctx.lineWidth = 2;
      ctx.fillRect(cp.x, cp.y + cp.h - 12, cp.w, 12);
      ctx.strokeRect(cp.x, cp.y + cp.h - 12, cp.w, 12);
      ctx.fillStyle = active ? 'rgba(74, 222, 128, 0.35)' : 'rgba(56, 189, 248, 0.16)';
      ctx.fillRect(cx - 10, cp.y, 20, cp.h - 12);
      ctx.fillStyle = active ? '#4ade80' : '#38bdf8';
      ctx.font = '900 10px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(active ? 'SAVED' : 'SAVE', cx, cp.y - 6);
    } else {
      ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, cp.y + cp.h); ctx.lineTo(cx, cp.y + 4); ctx.stroke();
      ctx.fillStyle = active ? '#34d399' : '#f472b6';
      ctx.beginPath(); ctx.moveTo(cx, cp.y + 6); ctx.lineTo(cx + 26, cp.y + 16); ctx.lineTo(cx, cp.y + 28); ctx.closePath(); ctx.fill();
      ctx.fillStyle = active ? '#059669' : '#be123c';
      ctx.font = '900 10px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(active ? '★ SAVED' : 'SAVE', cx, cp.y - 6);
    }
    ctx.restore();
  }
}

function drawStoryEntities() {
  if (!levelState.entities) return;
  for (const ent of levelState.entities) {
    // 1. Stompable Phase-Pylon / Jelly-Node
    if (ent.type === 'stompNode' && ent.alive) {
      ctx.save();
      const bob = Math.sin(frameCount * 0.18) * 3;
      ctx.fillStyle = theme === 'cyber' ? '#0f172a' : '#f472b6';
      ctx.strokeStyle = theme === 'cyber' ? '#f43f5e' : '#be123c';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(ent.x, ent.y + bob, ent.w, ent.h - bob, 10); ctx.fill(); ctx.stroke();
      // Glowing green bounce cap on top!
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(ent.x + 4, ent.y + bob - 3, ent.w - 8, 6);
      ctx.fillStyle = '#fff'; ctx.font = '900 9px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('BOUNCE', ent.x + ent.w / 2, ent.y + bob - 7);
      ctx.restore();
    }

    // 2. Shielded Sentry + Linked Energy Gate
    if (ent.type === 'sentry' && ent.alive) {
      ctx.save();
      ctx.fillStyle = theme === 'cyber' ? '#1e1b4b' : '#9f1239';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(ent.x, ent.y, ent.w, ent.h, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(ent.x + 8, ent.y + 12, ent.w - 16, 8);
      if (ent.shieldGate) {
        const sg = ent.shieldGate;
        ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
        ctx.fillRect(sg.x, sg.y, sg.w, sg.h);
        ctx.strokeStyle = '#f43f5e';
        ctx.strokeRect(sg.x, sg.y, sg.w, sg.h);
      }
      ctx.restore();
    }

    // 3. 3-Tap Overload Switch Pad
    if (ent.type === 'tapSwitch') {
      ctx.save();
      const done = ent.done;
      ctx.fillStyle = done ? '#22c55e' : '#f59e0b';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(ent.x, ent.y, ent.w, ent.h, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(done ? '✓ OVERLOADED' : `${ent.label} (${ent.taps}/${ent.maxTaps})`, ent.x + ent.w / 2, ent.y - 6);
      ctx.restore();
    }

    // 4. Weight-Plate Crusher Puzzle
    if (ent.type === 'plateCrusher') {
      ctx.save();
      ctx.fillStyle = ent.state === 'done' ? '#22c55e' : '#38bdf8';
      ctx.fillRect(ent.plateX, ent.plateY, ent.plateW, ent.plateH);
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.5;
      ctx.fillRect(ent.blockX, ent.blockY, ent.blockW, ent.blockH);
      ctx.strokeRect(ent.blockX, ent.blockY, ent.blockW, ent.blockH);
      ctx.fillStyle = '#facc15'; ctx.font = '900 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('10T', ent.blockX + ent.blockW / 2, ent.blockY + 28);
      ctx.restore();
    }

    // 5. Prism-Turret, Ceiling Turret, 3-Way Spread Turret & Bomber Drone
    if (ent.type === 'turret' && ent.alive) {
      ctx.save();
      ctx.fillStyle = theme === 'cyber' ? '#0f172a' : '#ffffff';
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(ent.x, ent.y, ent.w, ent.h, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#a855f7';
      ctx.fillRect(ent.x - 10, ent.y + 14, 14, 10);
      if (ent.timer < 25) {
        ctx.strokeStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(ent.x - 10, ent.y + 19, 10 - ent.timer * 0.3, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }

    if (ent.type === 'ceilingTurret' && ent.alive) {
      ctx.save();
      ctx.fillStyle = '#334155';
      ctx.fillRect(ent.x + ent.w / 2 - 6, 0, 12, ent.y);
      ctx.fillStyle = theme === 'cyber' ? '#0f172a' : '#ffffff';
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(ent.x, ent.y, ent.w, ent.h, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(ent.x + ent.w / 2 - 5, ent.y + ent.h, 10, 10);
      ctx.restore();
    }

    if (ent.type === 'spreadTurret' && ent.alive) {
      ctx.save();
      ctx.fillStyle = theme === 'cyber' ? '#1e1b4b' : '#fff1f2';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.roundRect(ent.x, ent.y, ent.w, ent.h, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(ent.x - 12, ent.y + 10, 16, 8);
      ctx.fillRect(ent.x - 12, ent.y + 28, 16, 8);
      ctx.restore();
    }

    if (ent.type === 'bomberDrone' && ent.alive) {
      ctx.save();
      const hover = Math.sin(frameCount * 0.2) * 3;
      ctx.fillStyle = theme === 'cyber' ? '#0f172a' : '#be123c';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(ent.x, ent.y + hover, ent.w, ent.h, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(ent.x + 8, ent.y + hover + ent.h - 4, ent.w - 16, 5);
      ctx.restore();
    }

    // 6. Overcharge Pulse Crate (Weapon Pickup)
    if (ent.type === 'weaponPickup' && !ent.collected) {
      ctx.save();
      const hover = Math.sin(frameCount * 0.15) * 4;
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(ent.x, ent.y + hover, ent.w, ent.h, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#020617'; ctx.font = '900 14px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('⚡', ent.x + ent.w / 2, ent.y + hover + 19);
      ctx.restore();
    }

    // 7. Boss Shield Pylons
    if (ent.type === 'pylon' && ent.alive) {
      ctx.save();
      ctx.fillStyle = 'rgba(168, 85, 247, 0.35)';
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2.5;
      ctx.fillRect(ent.x, ent.y, ent.w, ent.h);
      ctx.strokeRect(ent.x, ent.y, ent.w, ent.h);
      ctx.restore();
    }

    // 8. THE VILLAIN BOSS
    if (ent.type === 'boss' && ent.alive) {
      ctx.save();
      const bob = Math.sin(frameCount * 0.1) * 5;
      ctx.fillStyle = theme === 'cyber' ? '#1e1b4b' : '#831843';
      ctx.strokeStyle = ent.pylonsLeft > 0 ? '#c084fc' : '#f43f5e';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(ent.x, ent.y + bob, ent.w, ent.h, 16); ctx.fill(); ctx.stroke();

      ctx.font = '38px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(theme === 'cyber' ? '🦹' : '🦹‍♀️', ent.x + ent.w / 2, ent.y + bob + 54);

      if (ent.pylonsLeft > 0) {
        ctx.strokeStyle = '#c084fc';
        ctx.fillStyle = 'rgba(192, 132, 252, 0.18)';
        ctx.beginPath(); ctx.arc(ent.x + ent.w / 2, ent.y + ent.h / 2 + bob, 66, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else {
        ctx.fillStyle = '#fef08a'; ctx.font = '900 11px sans-serif';
        ctx.fillText('SHIELD DOWN! FIRE!', ent.x + ent.w / 2, ent.y + bob - 10);
      }
      ctx.restore();
    }
  }
}

function drawProjectiles() {
  for (const pr of projectiles) {
    ctx.save();
    ctx.fillStyle = pr.friendly ? '#22d3ee' : '#f43f5e';
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawMapTransition() {
  const n1 = MAP_NODES[mapTrans.fromIdx % MAP_NODES.length];
  const n2 = MAP_NODES[mapTrans.toIdx % MAP_NODES.length];

  if (theme === 'cyber') {
    const bg = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 480);
    bg.addColorStop(0, '#0c1833'); bg.addColorStop(1, '#02050c');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.08)'; ctx.lineWidth = 1;
    for (let gx = 0; gx < W; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
    for (let gy = 0; gy < H; gy += 40) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }
  } else {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#bae6fd'); bg.addColorStop(0.5, '#fbcfe8'); bg.addColorStop(1, '#fef3c7');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  }

  for (let i = 0; i < MAP_NODES.length - 1; i++) {
    const a = MAP_NODES[i], b = MAP_NODES[i + 1];
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - 22;
    const isDone = i < (mapTrans.fromIdx % MAP_NODES.length), isActive = i === (mapTrans.fromIdx % MAP_NODES.length);
    ctx.save();
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(mx, my, b.x, b.y);
    ctx.strokeStyle = theme === 'cyber'
      ? (isDone ? '#22c55e' : (isActive ? '#22d3ee' : 'rgba(148, 163, 184, 0.25)'))
      : (isDone ? '#f472b6' : (isActive ? '#ffffff' : 'rgba(255, 255, 255, 0.5)'));
    ctx.lineWidth = isActive ? 4.5 : 2.5;
    ctx.stroke(); ctx.restore();
  }

  MAP_NODES.forEach((node, i) => {
    const completed = i <= (mapTrans.fromIdx % MAP_NODES.length);
    const isTarget = i === (mapTrans.toIdx % MAP_NODES.length);
    ctx.save(); ctx.translate(node.x, node.y);
    ctx.fillStyle = completed ? '#22c55e' : (isTarget ? '#22d3ee' : '#1e293b');
    ctx.beginPath(); ctx.arc(0, 0, isTarget ? 18 : 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(completed ? '✓' : `${i + 1}`, 0, 4);
    ctx.restore();
  });

  for (let i = 0; i < mapTrans.trail.length; i++) {
    const pt = mapTrans.trail[i], ratio = i / mapTrans.trail.length;
    ctx.fillStyle = theme === 'cyber' ? `rgba(34, 211, 238, ${ratio * 0.65})` : `rgba(255, 255, 255, ${ratio * 0.78})`;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, 2 + ratio * 5.5, 0, Math.PI * 2); ctx.fill();
  }

  let pos = n1, angle = 0;
  if (mapTrans.phase === 'travel') {
    const ease = mapTrans.progress < 0.5 ? 2 * mapTrans.progress * mapTrans.progress : 1 - Math.pow(-2 * mapTrans.progress + 2, 2) / 2;
    pos = getMapCurvePoint(n1, n2, Math.min(1, ease));
    const nextPos = getMapCurvePoint(n1, n2, Math.min(1, ease + 0.03));
    angle = Math.atan2(nextPos.y - pos.y, nextPos.x - pos.x);
  } else if (mapTrans.phase === 'arrive') { pos = n2; }

  drawTravelVehicle(pos.x, pos.y, angle);

  const meta = getStageMeta(mapTrans.toIdx);
  const label = `STAGE ${meta.num} • ${theme === 'cyber' ? meta.cyberName : meta.cuteName}`;

  ctx.save();
  ctx.fillStyle = theme === 'cyber' ? 'rgba(10, 15, 28, 0.92)' : 'rgba(255, 255, 255, 0.95)';
  ctx.strokeStyle = theme === 'cyber' ? '#22d3ee' : '#fb7185';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(W / 2 - 210, H - 52, 420, 36, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = theme === 'cyber' ? '#38bdf8' : '#e11d48';
  ctx.font = '900 13px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(label, W / 2, H - 29);
  ctx.restore();
}

function drawTravelVehicle(x, y, angle) {
  const bob = Math.sin(frameCount * 0.22) * 3.5;
  ctx.save(); ctx.translate(x, y - 11 + bob);
  if (theme === 'cyber') {
    ctx.rotate(angle * 0.45);
    ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-20, 11); ctx.lineTo(14, 11); ctx.lineTo(26, 4); ctx.lineTo(8, 2); ctx.lineTo(-15, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#22d3ee'; ctx.fillRect(-14, 11, 26, 3);
  } else {
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-21, 2); ctx.lineTo(21, 2); ctx.lineTo(13, 13); ctx.lineTo(-13, 13); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff2e74'; ctx.beginPath(); ctx.arc(-5, -4, 8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawAtmosphere(camX) {
  if (theme === 'cyber') {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#02040a'); grad.addColorStop(0.55, '#09132b'); grad.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);

    // Distant cyber moon / reactor core glow
    ctx.save();
    const moonGrad = ctx.createRadialGradient(640, 95, 8, 640, 95, 110);
    moonGrad.addColorStop(0, 'rgba(34, 211, 238, 0.32)');
    moonGrad.addColorStop(0.5, 'rgba(168, 85, 247, 0.12)');
    moonGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = moonGrad;
    ctx.beginPath(); ctx.arc(640, 95, 110, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Volumetric searchlight beams
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const beamShift = (camX * 0.15) % 440;
    const beamGrad = ctx.createLinearGradient(0, 0, 0, 350);
    beamGrad.addColorStop(0, 'rgba(56, 189, 248, 0.18)'); beamGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = beamGrad;
    for (let bx = 140 - beamShift; bx < W + 200; bx += 440) {
      const sway = Math.sin(frameCount * 0.02 + bx) * 28;
      ctx.beginPath(); ctx.moveTo(bx, 0); ctx.lineTo(bx + 80, 0); ctx.lineTo(bx + 190 + sway, 350); ctx.lineTo(bx - 90 + sway, 350); ctx.fill();
    }
    ctx.restore();

    // Parallax skyscrapers with glowing neon windows
    const parallax = (camX * 0.25) % 800;
    const towers = [[10, 120, 74, '#0ea5e9'], [100, 180, 62, '#f43f5e'], [185, 95, 90, '#38bdf8'], [305, 165, 68, '#8b5cf6'], [415, 100, 95, '#0ea5e9'], [540, 155, 76, '#f43f5e'], [650, 115, 98, '#38bdf8']];
    for (let rep = 0; rep <= 1; rep++) {
      for (const [bx, by, bw, rim] of towers) {
        const drawX = bx - parallax + rep * 800;
        if (drawX + bw < -10 || drawX > W + 10) continue;
        ctx.fillStyle = '#050814'; ctx.fillRect(drawX, by, bw, 350 - by);
        ctx.fillStyle = rim; ctx.globalAlpha = 0.6;
        ctx.fillRect(drawX, by, 2.5, 350 - by); ctx.fillRect(drawX + 12, by + 20, bw - 24, 3);
        // Glowing tower windows
        ctx.globalAlpha = 0.25;
        for (let wy = by + 34; wy < 330; wy += 22) {
          for (let wx = drawX + 12; wx < drawX + bw - 16; wx += 18) {
            ctx.fillRect(wx, wy, 8, 6);
          }
        }
        ctx.globalAlpha = 1;
      }
    }

    // Perspective cyber grid in abyss below y=350
    ctx.save();
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.16)';
    ctx.lineWidth = 1;
    const gridOff = (camX * 0.6) % 40;
    for (let gx = -gridOff; gx < W + 40; gx += 40) {
      ctx.beginPath(); ctx.moveTo(gx, 350); ctx.lineTo(gx - 35, H); ctx.stroke();
    }
    for (let gy = 368; gy < H; gy += 22) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
    }
    ctx.restore();

    // Cyber rain + floating neon embers
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.24)'; ctx.lineWidth = 1.3; ctx.beginPath();
    for (const w of weather) { ctx.moveTo(w.x, w.y); ctx.lineTo(w.x - 2, w.y + 13); }
    ctx.stroke();

    ctx.fillStyle = 'rgba(34, 211, 238, 0.55)';
    for (let m = 0; m < 14; m++) {
      const mx = ((m * 97 - camX * 0.4 + frameCount * 0.6) % W + W) % W;
      const my = (m * 53 + Math.sin(frameCount * 0.04 + m) * 20) % 340;
      ctx.fillRect(mx, my, 2.5, 2.5);
    }
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#bae6fd'); grad.addColorStop(0.45, '#fbcfe8'); grad.addColorStop(1, '#fef08a');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);

    // Soft pastel rainbow arc & sunbeams
    ctx.save();
    const sunGrad = ctx.createRadialGradient(130, 80, 10, 130, 80, 140);
    sunGrad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
    sunGrad.addColorStop(0.5, 'rgba(254, 240, 138, 0.35)');
    sunGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath(); ctx.arc(130, 80, 140, 0, Math.PI * 2); ctx.fill();

    const rbColors = ['rgba(244,63,94,0.14)', 'rgba(251,191,36,0.14)', 'rgba(52,211,153,0.14)', 'rgba(56,189,248,0.14)'];
    rbColors.forEach((col, ri) => {
      ctx.strokeStyle = col; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(520, 350, 240 - ri * 11, Math.PI, Math.PI * 2); ctx.stroke();
    });
    ctx.restore();

    // Drifting fluffy clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    for (let c = 0; c < 5; c++) {
      const cx = ((c * 190 - camX * 0.12 + frameCount * 0.25) % (W + 140) + (W + 140)) % (W + 140) - 70;
      const cy = 65 + (c % 3) * 38;
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.arc(cx + 18, cy - 6, 26, 0, Math.PI * 2);
      ctx.arc(cx + 38, cy, 20, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rolling candy hills
    ctx.fillStyle = '#f9a8d4'; ctx.beginPath(); ctx.moveTo(0, 350);
    for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 286 + Math.sin((x + camX * 0.2) * 0.007) * 34);
    ctx.lineTo(W, 350); ctx.fill();
    ctx.fillStyle = '#fce7f3'; ctx.beginPath(); ctx.moveTo(0, 350);
    for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 316 + Math.cos((x + camX * 0.35) * 0.01 + 1) * 20);
    ctx.lineTo(W, 350); ctx.fill();

    // Twinkling stars + drifting sakura petals
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (let s = 0; s < 12; s++) {
      const sx = ((s * 83 - camX * 0.15) % W + W) % W;
      const sy = 30 + (s * 29) % 180;
      const sr = 1.5 + Math.sin(frameCount * 0.1 + s) * 1.5;
      if (sr > 0.3) { ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill(); }
    }

    ctx.fillStyle = 'rgba(244, 114, 182, 0.65)';
    for (const w of weather) {
      ctx.save(); ctx.translate(w.x, w.y); ctx.rotate(w.rot);
      ctx.beginPath(); ctx.ellipse(0, 0, w.size + 2, w.size * 0.65, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  }
}

function drawPlatforms() {
  for (const plat of levelState.platforms) {
    if (plat.x + plat.w < cameraX - 40 || plat.x > cameraX + W + 40) continue;
    const sx = plat.shake ? (Math.random() - 0.5) * 6 : 0;
    const px = plat.x + sx;

    if (theme === 'cyber') {
      const pGrad = ctx.createLinearGradient(0, plat.y, 0, plat.y + plat.h);
      pGrad.addColorStop(0, '#1e293b'); pGrad.addColorStop(0.2, '#0f172a'); pGrad.addColorStop(1, '#020617');
      ctx.fillStyle = pGrad; ctx.fillRect(px, plat.y, plat.w, plat.h);
      let accent = plat.type === 'fall' ? '#f43f5e' : (plat.type === 'dontStop' ? '#f59e0b' : '#22d3ee');
      ctx.fillStyle = accent; ctx.fillRect(px, plat.y, plat.w, 5);
      if (plat.type === 'dontStop') {
        ctx.fillStyle = 'rgba(245, 158, 11, 0.35)';
        const shift = (frameCount * 2) % 24;
        for (let cx = px + shift; cx < px + plat.w - 10; cx += 24) ctx.fillRect(cx, plat.y + 8, 8, 4);
      }
      ctx.strokeStyle = accent; ctx.lineWidth = 1.5; ctx.strokeRect(px + 0.75, plat.y + 0.75, plat.w - 1.5, plat.h - 1.5);
    } else {
      let bodyCol = plat.type === 'fall' ? '#fb7185' : (plat.type === 'dontStop' ? '#fbbf24' : '#f472b6');
      ctx.fillStyle = bodyCol; ctx.beginPath(); ctx.roundRect(px, plat.y, plat.w, plat.h, [12, 12, 0, 0]); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(px, plat.y, plat.w, 12, [12, 12, 4, 4]); ctx.fill();
    }
  }
}

function drawDimensionalPortal() {
  const g = levelState.goal;
  const cx = g.x + g.w / 2, cy = g.y + g.h / 2;

  if (g.isCage) {
    ctx.save();
    ctx.fillStyle = theme === 'cyber' ? 'rgba(34, 211, 238, 0.22)' : 'rgba(255, 255, 255, 0.45)';
    ctx.strokeStyle = theme === 'cyber' ? '#22d3ee' : '#ff2e74';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(g.x, g.y, g.w, g.h, 14); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(g.x + g.w * 0.33, g.y); ctx.lineTo(g.x + g.w * 0.33, g.y + g.h);
    ctx.moveTo(g.x + g.w * 0.66, g.y); ctx.lineTo(g.x + g.w * 0.66, g.y + g.h);
    ctx.stroke();
    const hop = Math.abs(Math.sin(frameCount * 0.14)) * 8;
    ctx.font = '26px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(theme === 'cyber' ? '🤖' : '⭐', cx, cy + 10 - hop);
    ctx.fillStyle = '#fef08a'; ctx.font = '900 10px sans-serif';
    ctx.fillText('RESCUE!', cx, g.y - 8);
    ctx.restore();
    return;
  }

  // Dramatic Portal Expansion when player enters!
  const enterBoost = player.enteringPortal ? (1 + player.portalProgress * 2.4) : 1.25;
  const spinBoost = player.enteringPortal ? 3.2 : 1;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const mainColor = theme === 'cyber' ? '#22d3ee' : '#34d399';
  const secColor  = theme === 'cyber' ? '#a855f7' : '#ff2e74';
  const coreColor = theme === 'cyber' ? '#ffffff' : '#fef08a';

  const auraRadius = 56 * enterBoost;
  const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, auraRadius);
  aura.addColorStop(0, coreColor);
  aura.addColorStop(0.35, mainColor);
  aura.addColorStop(0.7, secColor);
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.beginPath(); ctx.arc(cx, cy, auraRadius, 0, Math.PI * 2); ctx.fill();

  ctx.translate(cx, cy);

  // Orbiting energy runes / sparkles around the portal
  for (let k = 0; k < 8; k++) {
    const ang = frameCount * 0.06 * spinBoost + (Math.PI * 2 / 8) * k;
    const dist = (38 + Math.sin(frameCount * 0.1 + k) * 6) * (player.enteringPortal ? (1.6 - player.portalProgress * 1.1) : 1.15);
    ctx.fillStyle = k % 2 === 0 ? '#ffffff' : mainColor;
    ctx.beginPath(); ctx.arc(Math.cos(ang) * dist, Math.sin(ang) * dist * 1.2, 3.2 * enterBoost * 0.7, 0, Math.PI * 2); ctx.fill();
  }

  // 4 Counter-rotating Dimensional Rings
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate(frameCount * (0.055 + i * 0.028) * spinBoost * (i % 2 === 0 ? 1 : -1));
    ctx.strokeStyle = i === 0 ? '#ffffff' : (i % 2 === 0 ? mainColor : secColor);
    ctx.lineWidth = (2.8 + i * 0.4) * (player.enteringPortal ? 1.3 : 1);
    ctx.beginPath();
    ctx.ellipse(0, 0, (16 + i * 6) * enterBoost, (32 + i * 5) * enterBoost, 0, 0, Math.PI * 1.7);
    ctx.stroke();
    ctx.restore();
  }

  // Bright screen-flash flare right as the player gets absorbed!
  if (player.enteringPortal && player.portalProgress > 0.65) {
    const flashAlpha = Math.min(0.85, (player.portalProgress - 0.65) * 2.5);
    ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha})`;
    ctx.beginPath(); ctx.arc(0, 0, 140 * player.portalProgress, 0, Math.PI * 2); ctx.fill();
  }

  ctx.restore();
}

function drawChaser() {
  const ch = levelState.chaser;
  if (!ch || !ch.active) return;
  ctx.save();
  if (theme === 'cyber') {
    const grad = ctx.createLinearGradient(ch.x - 60, 0, ch.x + 24, 0);
    grad.addColorStop(0, 'rgba(225, 29, 72, 0.92)'); grad.addColorStop(0.7, 'rgba(244, 63, 94, 0.45)'); grad.addColorStop(1, 'rgba(244, 63, 94, 0)');
    ctx.fillStyle = grad; ctx.fillRect(cameraX - 40, 0, Math.max(0, (ch.x + 24) - (cameraX - 40)), 350);
    ctx.fillStyle = '#fda4af'; ctx.fillRect(ch.x - 4, 0, 6, 350);
    for (let sy = 50; sy <= 320; sy += 68) {
      ctx.save(); ctx.translate(ch.x, sy); ctx.rotate(frameCount * 0.28);
      ctx.fillStyle = '#f43f5e'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let t = 0; t < 8; t++) {
        const a = (Math.PI / 4) * t, r = t % 2 === 0 ? 18 : 10;
        if (t === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
  } else {
    ctx.fillStyle = 'rgba(131, 24, 67, 0.72)';
    ctx.fillRect(cameraX - 40, 0, Math.max(0, (ch.x - 10) - (cameraX - 40)), 350);
    for (let cy = 40; cy <= 330; cy += 52) {
      const puff = Math.sin(frameCount * 0.15 + cy) * 6;
      ctx.fillStyle = '#be123c'; ctx.beginPath(); ctx.arc(ch.x - 10 + puff, cy, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.arc(ch.x - 16 + puff, cy - 4, 24, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawTraps() {
  for (const trap of levelState.traps) {
    if (trap.type === 'spring') {
      const ext = trap.anim || 0, topY = trap.y - ext;
      ctx.fillStyle = '#64748b'; ctx.fillRect(trap.x + trap.w / 2 - 6, topY + 8, 12, (trap.y + 16) - (topY + 8));
      ctx.strokeStyle = theme === 'cyber' ? '#facc15' : '#fb7185'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(trap.x + 8, trap.y + 16); ctx.lineTo(trap.x + trap.w - 8, (trap.y + 16 + topY) / 2); ctx.lineTo(trap.x + 8, topY + 6); ctx.stroke();
      ctx.fillStyle = theme === 'cyber' ? '#facc15' : '#ff2e74';
      ctx.beginPath(); ctx.roundRect(trap.x, topY, trap.w, 11, 4); ctx.fill();
    }

    if (trap.type === 'bubble' && trap.burstTimer <= 0) {
      const pulse = Math.sin(frameCount * 0.16) * 2.5;
      ctx.save(); ctx.translate(trap.x, trap.y);
      if (theme === 'cyber') {
        ctx.fillStyle = '#9f1239'; ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(0, 0, trap.r + pulse, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(244, 114, 182, 0.72)'; ctx.beginPath(); ctx.arc(0, 0, trap.r + pulse, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
      }
      ctx.restore();
    }

    if (trap.type === 'crusher') {
      ctx.fillStyle = theme === 'cyber' ? '#334155' : '#fda4af';
      ctx.fillRect(trap.x + trap.w / 2 - 12, 0, 24, trap.y);
      if (theme === 'cyber') {
        ctx.fillStyle = '#0f172a'; ctx.fillRect(trap.x, trap.y, trap.w, trap.h);
        const edge = trap.cooldown > 0 ? '#22d3ee' : '#f43f5e';
        ctx.strokeStyle = edge; ctx.lineWidth = 2.5; ctx.strokeRect(trap.x, trap.y, trap.w, trap.h);
        ctx.fillStyle = edge; ctx.fillRect(trap.x, trap.y + trap.h - 7, trap.w, 7);
      } else {
        ctx.fillStyle = trap.cooldown > 0 ? '#f9a8d4' : '#fb7185';
        ctx.beginPath(); ctx.roundRect(trap.x, trap.y, trap.w, trap.h, 8); ctx.fill();
        ctx.fillStyle = '#fff1f2'; ctx.fillRect(trap.x + 4, trap.y + trap.h - 12, trap.w - 8, 10);
      }
    }

    if (trap.type === 'dasher' || trap.type === 'lyingDasher') {
      const isLiar = trap.type === 'lyingDasher';
      if (trap.state === 'warn') {
        ctx.save();
        ctx.strokeStyle = isLiar ? 'rgba(168, 85, 247, 0.88)' : 'rgba(244, 63, 94, 0.8)';
        ctx.lineWidth = 2 + Math.sin(frameCount * 0.6) * 1.5;
        ctx.setLineDash([10, 8]);
        ctx.beginPath(); ctx.moveTo(cameraX, trap.y + trap.h / 2); ctx.lineTo(cameraX + W, trap.y + trap.h / 2); ctx.stroke();
        if (isLiar && activeXray) {
          ctx.strokeStyle = '#fef08a';
          ctx.beginPath(); ctx.moveTo(cameraX, trap.dipY + trap.h / 2); ctx.lineTo(cameraX + W, trap.dipY + trap.h / 2); ctx.stroke();
        }
        ctx.fillStyle = isLiar ? '#a855f7' : '#f43f5e';
        ctx.beginPath(); ctx.arc(cameraX + W - 26, trap.y + trap.h / 2, 13, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = '900 15px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(isLiar ? (activeXray ? 'JUMP' : '?') : '!', cameraX + W - 26, trap.y + trap.h / 2 + 5);
        ctx.restore();
      } else if (trap.state === 'dash') {
        ctx.save();
        const mainCol = isLiar ? '#a855f7' : (theme === 'cyber' ? '#f43f5e' : '#ff2e74');
        ctx.fillStyle = mainCol;
        ctx.beginPath(); ctx.roundRect(trap.x, trap.y, trap.w, trap.h, 8); ctx.fill();
        ctx.fillStyle = '#fef08a'; ctx.fillRect(trap.x + 12, trap.y + 4, trap.w - 18, trap.h - 8);
        ctx.restore();
      }
    }

    if (trap.type === 'downPusher') {
      ctx.save();
      ctx.fillStyle = theme === 'cyber' ? '#1e293b' : (trap.state === 'slamming' ? '#e11d48' : '#fb7185');
      ctx.strokeStyle = trap.state === 'slamming' ? '#f43f5e' : '#facc15';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(trap.x, trap.y, trap.w, trap.h, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = '900 16px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('▼', trap.x + trap.w / 2, trap.y + 24);
      ctx.restore();
    }

    if (trap.type === 'jumpTrap') {
      const cx = trap.x + trap.w / 2;
      ctx.save();
      ctx.fillStyle = 'rgba(244, 63, 94, 0.06)'; ctx.fillRect(trap.x, trap.y, trap.w, trap.h);
      ctx.fillStyle = theme === 'cyber' ? '#0f172a' : '#ffffff';
      ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(cx, trap.y, 24, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const lookX = Math.max(-7, Math.min(7, (player.x - cx) * 0.05));
      ctx.fillStyle = '#f43f5e'; ctx.beginPath(); ctx.arc(cx + lookX, trap.y + 2, 6, 0, Math.PI * 2); ctx.fill();
      if (trap.active) {
        ctx.fillStyle = '#fef08a'; ctx.fillRect(trap.boltX - 7, trap.boltY, 14, 38);
        ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 3; ctx.strokeRect(trap.boltX - 7, trap.boltY, 14, 38);
      }
      ctx.restore();
    }

    if (trap.type === 'rubberband' && activeXray) {
      ctx.save();
      ctx.strokeStyle = '#a855f7'; ctx.setLineDash([4, 4]); ctx.lineWidth = 2;
      ctx.strokeRect(trap.x, trap.y, trap.w, trap.h);
      ctx.fillStyle = '#a855f7'; ctx.font = '900 10px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('LAG PULL', trap.x + trap.w / 2, trap.y - 4);
      ctx.restore();
    }

    if (trap.type === 'heavyZone') {
      ctx.save();
      ctx.fillStyle = theme === 'cyber' ? 'rgba(139, 92, 246, 0.14)' : 'rgba(236, 72, 153, 0.12)';
      ctx.fillRect(trap.x, trap.y, trap.w, trap.h);
      ctx.strokeStyle = theme === 'cyber' ? 'rgba(167, 139, 250, 0.55)' : 'rgba(219, 39, 119, 0.45)';
      ctx.lineWidth = 2;
      const offset = (frameCount * 3.5) % 45;
      for (let gy = trap.y + offset; gy < trap.y + trap.h - 10; gy += 45) {
        ctx.beginPath(); ctx.moveTo(trap.x + 14, gy); ctx.lineTo(trap.x + trap.w / 2, gy + 12); ctx.lineTo(trap.x + trap.w - 14, gy); ctx.stroke();
      }
      ctx.restore();
    }

    if (trap.type === 'hudDrop' && trap.state !== 'idle') {
      ctx.save();
      ctx.fillStyle = theme === 'cyber' ? '#0f172a' : '#ffffff';
      ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(trap.x, trap.y, trap.w, trap.h, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f43f5e'; ctx.font = '900 11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(trap.label || 'FAILS', trap.x + trap.w / 2, trap.y + 16);
      ctx.restore();
    }

    if (trap.type === 'hiddenBlock' && (trap.revealed || activeXray)) {
      ctx.save();
      ctx.globalAlpha = trap.revealed ? 1 : 0.45;
      ctx.fillStyle = theme === 'cyber' ? '#f43f5e' : '#fbbf24';
      ctx.beginPath(); ctx.roundRect(trap.x, trap.y, trap.w, trap.h, 6); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = '900 18px sans-serif'; ctx.fillText('!', trap.x + 17, trap.y + 21);
      ctx.restore();
    }
  }
}

function drawAfterImages() {
  const pal = getSkinPalette();
  for (const img of afterImages) {
    ctx.save();
    ctx.globalAlpha = img.alpha * 0.55;
    ctx.fillStyle = theme === 'cyber' ? pal.cyberMain : pal.cuteMain;
    ctx.beginPath(); ctx.roundRect(img.x + 4, img.y + 4, player.w - 8, img.h - 6, 8); ctx.fill();
    ctx.restore();
  }
}

function drawHeroRig() {
  const pal = getSkinPalette();
  const cx = player.x + player.w / 2;
  const bottomY = player.y + player.h;

  if (!player.dead && !player.enteringPortal) {
    ctx.save();
    const scarfCol = profile.hasRainbowTrail
      ? `hsl(${(frameCount * 6) % 360}, 95%, 62%)`
      : (theme === 'cyber' ? '#f43f5e' : '#fef08a');
    ctx.strokeStyle = scarfCol; ctx.shadowColor = scarfCol; ctx.shadowBlur = 10; ctx.lineCap = 'round';
    for (let i = 0; i < scarfNodes.length - 1; i++) {
      ctx.lineWidth = Math.max(2, 7 - i * 0.8);
      ctx.beginPath(); ctx.moveTo(scarfNodes[i].x, scarfNodes[i].y); ctx.lineTo(scarfNodes[i + 1].x, scarfNodes[i + 1].y); ctx.stroke();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.globalAlpha = pal.alpha;
  ctx.translate(cx, bottomY);

  if (player.spinAngle !== 0) {
    ctx.translate(0, -player.h / 2); ctx.rotate(player.spinAngle); ctx.translate(0, player.h / 2);
  } else {
    ctx.rotate(player.tilt);
  }

  if (player.squashed) ctx.scale(1.8, 0.16);
  else if (player.crouching) ctx.scale(1.22 * player.scaleX, 0.56 * player.scaleY);
  else ctx.scale(player.scaleX, player.scaleY);

  const stride = player.grounded ? Math.sin(player.walkCycle) : 0.85;
  const kneeBend = player.grounded ? Math.abs(Math.cos(player.walkCycle)) * 4 : 6;

  if (theme === 'cyber') {
    ctx.strokeStyle = pal.cyberMain; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(-stride * 8, -16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2, -13); ctx.lineTo(-2 - stride * 6, -7 - kneeBend * 0.5); ctx.lineTo(-4 - stride * 9, -1); ctx.stroke();
    ctx.fillStyle = pal.cyberDark; ctx.strokeStyle = pal.cyberMain; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-9, -26, 18, 15, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = pal.cyberMain; ctx.beginPath(); ctx.arc(player.facing * 3, -19, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = pal.cyberMain; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(2, -13); ctx.lineTo(2 + stride * 7, -7 - kneeBend * 0.5); ctx.lineTo(4 + stride * 9, -1); ctx.stroke();
    ctx.fillStyle = pal.cyberDark; ctx.strokeStyle = pal.cyberMain; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.roundRect(-11, -40, 22, 16, [9, 9, 5, 5]); ctx.fill(); ctx.stroke();
    const visorColor = player.panicTimer > 0 ? '#f43f5e' : pal.cyberMain;
    const vx = player.facing === 1 ? -1 : -11;
    ctx.fillStyle = visorColor; ctx.shadowColor = visorColor; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.roundRect(vx, -34, 12, 4.5, 2); ctx.fill(); ctx.shadowBlur = 0;
    ctx.strokeStyle = pal.cyberMain; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(stride * 8, -15); ctx.stroke();
  } else {
    ctx.fillStyle = pal.cuteFeet;
    ctx.beginPath(); ctx.roundRect(-8 + stride * 6, -9, 6, 9, 3); ctx.roundRect(2 - stride * 6, -9, 6, 9, 3); ctx.fill();
    ctx.fillStyle = pal.cuteMain;
    ctx.beginPath(); ctx.roundRect(-13, -33, 26, 26, [15, 15, 10, 10]); ctx.fill();
    const earBend = player.crouching ? -player.facing * 12 : (-player.facing * 4 + player.earLag * 0.6);
    ctx.beginPath();
    ctx.ellipse(-5 + earBend * 0.4, -40, 4.2, 10.5, earBend * 0.06, 0, Math.PI * 2);
    ctx.ellipse(5 + earBend * 0.4, -40, 4.2, 10.5, earBend * 0.06, 0, Math.PI * 2);
    ctx.fill();
    const eyeOff = player.facing * 4.5, eyeR = player.panicTimer > 0 ? 5.2 : 4.2;
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-5 + eyeOff, -21, eyeR, 0, Math.PI * 2); ctx.arc(5 + eyeOff, -21, eyeR, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e1b4b'; ctx.beginPath(); ctx.arc(-4.5 + eyeOff, -21, 2.2, 0, Math.PI * 2); ctx.arc(5.5 + eyeOff, -21, 2.2, 0, Math.PI * 2); ctx.fill();
  }

  if (profile.hasCrown) {
    const hover = Math.sin(frameCount * 0.14) * 3;
    ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-8, -48 + hover); ctx.lineTo(-6, -57 + hover); ctx.lineTo(0, -52 + hover);
    ctx.lineTo(6, -57 + hover); ctx.lineTo(8, -48 + hover); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  ctx.restore();

  if (activeShield && !player.dead) {
    ctx.save();
    ctx.strokeStyle = '#22d3ee'; ctx.fillStyle = 'rgba(34, 211, 238, 0.14)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx, player.y + player.h / 2, 27 + Math.sin(frameCount * 0.15) * 2, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}

function drawLightingAndParticles() {
  for (const d of debris) {
    ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.rot);
    ctx.fillStyle = d.color; ctx.fillRect(-d.size / 2, -d.size / 2, d.size, d.size * 0.6);
    ctx.restore();
  }
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const s of shockwaves) {
    ctx.strokeStyle = s.color; ctx.globalAlpha = Math.max(0, s.alpha); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.stroke();
  }
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    if (p.square) ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    else { ctx.beginPath(); ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}
