import * as THREE from 'three';
import { FAST_TRAVEL_IDS, getLocationById, MYSURU_DATA } from '../data/mysuruData';
import type { GraphicsQuality, LightingMode, MissionTarget, RadioStationId } from '../types/world';

export interface HudCallbacks {
  onCycleLighting: () => void;
  onToggleRain: () => void;
  onCycleRadio: () => void;
  onCycleQuality: () => void;
  onToggleMute: () => void;
  onSubmitCheat: (code: string) => void;
  onFastTravel: (x: number, z: number, label: string) => void;
  onStartNextMission: () => void;
}

export interface HudController {
  setPrompt: (text: string | null) => void;
  showToast: (text: string) => void;
  updateState: (state: {
    rupees: number;
    wanted: number;
    speedKmh: number;
    vehicleLabel: string | null;
    interiorId: string | null;
    lightingMode: LightingMode;
    raining: boolean;
    radio: RadioStationId;
    quality: GraphicsQuality;
    muted: boolean;
    mission: MissionTarget | null;
    missionTimeLeft: number;
    playerPos: THREE.Vector3;
    playerYaw: number;
  }) => void;
}

const RADIO_LABELS: Record<RadioStationId, string> = {
  0: 'Radio: Off',
  1: 'FM 1: Heritage',
  2: 'FM 2: Sayyaji',
  3: 'FM 3: Brindavan',
};

const FAST_TRAVEL_LABELS: Record<string, string> = {
  mysuru_palace: 'Palace',
  devaraja_market: 'Market',
  st_philomenas_church: 'Church',
  mysuru_zoo: 'Zoo',
  karanji_lake: 'Karanji',
  krs_brindavan: 'KRS Dam',
};

export function createHud(root: HTMLElement, cb: HudCallbacks): HudController {
  const hud = document.createElement('div');
  hud.className = 'hud-root';

  const fastTravelButtons = FAST_TRAVEL_IDS.map((id) => {
    const loc = getLocationById(id);
    if (!loc) return '';
    return `<button type="button" class="ft-btn" data-ft="${loc.id}">${FAST_TRAVEL_LABELS[id] ?? loc.name.split(' ')[0]}</button>`;
  }).join('');

  hud.innerHTML = `
    <div class="hud-top-left">
      <div class="title-row">
        <div class="title-badge">ನಮ್ಮ ಮೈಸೂರು · <span>Namma Mysuru</span></div>
        <div class="cash-pill" id="hud-cash">₹0</div>
      </div>
      <div class="hud-sub" id="hud-status">On Foot · WASD Move · Drag Orbit · F Enter</div>
      <div class="mission-box" id="hud-mission"></div>
      <div class="wanted-row" id="hud-wanted"></div>
    </div>

    <div class="hud-top-right">
      <div class="toolbar-row">
        <button type="button" id="btn-light">Mode: Day</button>
        <button type="button" id="btn-rain">Sky: Clear</button>
        <button type="button" id="btn-radio">Radio: Off</button>
        <button type="button" id="btn-quality">GFX: High</button>
        <button type="button" id="btn-mute">Audio: On</button>
        <button type="button" id="btn-mission">Next Mission</button>
        <button type="button" id="btn-help">?</button>
      </div>
      <form class="cheat-row" id="cheat-form">
        <input id="cheat-input" type="text" maxlength="16" placeholder="Cheat: DASARA, MALEBANTHU..." />
        <button type="submit">Go</button>
      </form>
      <div class="minimap-card">
        <canvas id="minimap-canvas" width="164" height="164"></canvas>
        <div class="ft-grid">${fastTravelButtons}</div>
      </div>
    </div>

    <div class="hud-toast" id="hud-toast" hidden></div>
    <div class="hud-prompt" id="hud-prompt" hidden></div>

    <div class="help-modal" id="help-modal" hidden>
      <div class="help-card">
        <h3>ನಮ್ಮ ಮೈಸೂರು · Controls & Cheats</h3>
        <p><strong>Move / Steer:</strong> WASD or Arrow keys (Mobile: Left Thumbstick)</p>
        <p><strong>Camera:</strong> Drag Mouse / Touch + Wheel Zoom</p>
        <p><strong>Enter / Exit Vehicle or Building Door:</strong> F or Enter</p>
        <p><strong>Horn:</strong> H &nbsp;|&nbsp; <strong>Handbrake:</strong> Space &nbsp;|&nbsp; <strong>Sprint:</strong> Shift</p>
        <p><strong>Cheats (type anytime):</strong> DASARA, MALEBANTHU, MYSURUPAK, CHAMUNDI, AUTOBAZAAR, KRSFLOOD, TURBORIDE</p>
        <button type="button" id="close-help">Close</button>
      </div>
    </div>

    <div class="touch-controls" id="touch-controls">
      <div class="joystick-zone" id="joystick-zone"><div class="joystick-knob" id="joystick-knob"></div></div>
      <div class="touch-buttons">
        <button id="btn-enter" type="button">F · Enter</button>
        <button id="btn-horn" type="button">Horn</button>
        <button id="btn-brake" type="button">Brake</button>
        <button id="btn-gas" type="button" class="primary">Gas</button>
      </div>
    </div>
  `;
  root.appendChild(hud);

  const cashEl = document.getElementById('hud-cash')!;
  const statusEl = document.getElementById('hud-status')!;
  const missionEl = document.getElementById('hud-mission')!;
  const wantedEl = document.getElementById('hud-wanted')!;
  const promptEl = document.getElementById('hud-prompt')!;
  const toastEl = document.getElementById('hud-toast')!;
  const btnLight = document.getElementById('btn-light')!;
  const btnRain = document.getElementById('btn-rain')!;
  const btnRadio = document.getElementById('btn-radio')!;
  const btnQuality = document.getElementById('btn-quality')!;
  const btnMute = document.getElementById('btn-mute')!;
  const btnMission = document.getElementById('btn-mission')!;
  const btnHelp = document.getElementById('btn-help')!;
  const helpModal = document.getElementById('help-modal')!;
  const closeHelp = document.getElementById('close-help')!;
  const cheatForm = document.getElementById('cheat-form') as HTMLFormElement;
  const cheatInput = document.getElementById('cheat-input') as HTMLInputElement;
  const minimap = document.getElementById('minimap-canvas') as HTMLCanvasElement;
  const mCtx = minimap.getContext('2d')!;

  btnLight.addEventListener('click', cb.onCycleLighting);
  btnRain.addEventListener('click', cb.onToggleRain);
  btnRadio.addEventListener('click', cb.onCycleRadio);
  btnQuality.addEventListener('click', cb.onCycleQuality);
  btnMute.addEventListener('click', cb.onToggleMute);
  btnMission.addEventListener('click', cb.onStartNextMission);
  btnHelp.addEventListener('click', () => (helpModal.hidden = !helpModal.hidden));
  closeHelp.addEventListener('click', () => (helpModal.hidden = true));

  cheatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (cheatInput.value.trim()) {
      cb.onSubmitCheat(cheatInput.value);
      cheatInput.value = '';
    }
  });

  hud.querySelectorAll<HTMLButtonElement>('[data-ft]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.ft;
      const loc = id ? getLocationById(id) : undefined;
      if (loc) {
        const offsetX = loc.id === 'mysuru_palace' ? 46 : 0;
        const offsetZ = loc.id === 'mysuru_palace' ? 0 : loc.footprint[1] * 0.48 + 10;
        cb.onFastTravel(loc.pos[0] + offsetX, loc.pos[1] + offsetZ, loc.name);
      }
    });
  });

  let toastTimeout = 0;

  function drawMinimap(px: number, pz: number, yaw: number, mission: MissionTarget | null): void {
    const w = minimap.width;
    const h = minimap.height;
    const mapScale = 0.145; // Maps +/-520m into 164px
    const toX = (wx: number) => w * 0.5 + wx * mapScale;
    const toY = (wz: number) => h * 0.5 + wz * mapScale;

    mCtx.fillStyle = '#121821';
    mCtx.fillRect(0, 0, w, h);

    // Draw roads
    mCtx.strokeStyle = '#3b4859';
    mCtx.lineWidth = 2.4;
    for (const r of MYSURU_DATA.road_corridors) {
      mCtx.beginPath();
      r.points.forEach(([x, z], idx) => {
        if (idx === 0) mCtx.moveTo(toX(x), toY(z));
        else mCtx.lineTo(toX(x), toY(z));
      });
      mCtx.stroke();
    }

    // Draw landmarks
    for (const loc of MYSURU_DATA.locations) {
      mCtx.fillStyle = loc.type === 'nature' ? '#3cb4c9' : loc.enterable ? '#f6c84c' : '#d89b6c';
      mCtx.beginPath();
      mCtx.arc(toX(loc.pos[0]), toY(loc.pos[1]), loc.id === 'mysuru_palace' ? 4.2 : 2.6, 0, Math.PI * 2);
      mCtx.fill();
    }

    // Active Mission Pin
    if (mission) {
      mCtx.strokeStyle = '#53f29f';
      mCtx.lineWidth = 2;
      mCtx.beginPath();
      mCtx.arc(toX(mission.targetPos[0]), toY(mission.targetPos[1]), 6, 0, Math.PI * 2);
      mCtx.stroke();
    }

    // Player Arrow
    const mx = THREE.MathUtils.clamp(toX(px), 6, w - 6);
    const my = THREE.MathUtils.clamp(toY(pz), 6, h - 6);
    mCtx.save();
    mCtx.translate(mx, my);
    mCtx.rotate(-yaw);
    mCtx.fillStyle = '#ff4d4d';
    mCtx.beginPath();
    mCtx.moveTo(0, 6);
    mCtx.lineTo(-4, -5);
    mCtx.lineTo(4, -5);
    mCtx.closePath();
    mCtx.fill();
    mCtx.restore();
  }

  return {
    setPrompt(text: string | null) {
      if (text) {
        promptEl.textContent = text;
        promptEl.hidden = false;
      } else {
        promptEl.hidden = true;
      }
    },
    showToast(text: string) {
      toastEl.textContent = text;
      toastEl.hidden = false;
      window.clearTimeout(toastTimeout);
      toastTimeout = window.setTimeout(() => {
        toastEl.hidden = true;
      }, 3600);
    },
    updateState(s) {
      cashEl.textContent = `₹${s.rupees}`;
      statusEl.textContent = s.interiorId
        ? `Inside Interior · Press F at glowing door to Exit`
        : s.vehicleLabel
        ? `${s.vehicleLabel} · ${s.speedKmh} km/h`
        : 'On Foot · Explore Mysuru or Press F near Vehicle/Door';

      btnLight.textContent =
        s.lightingMode === 'dasara' ? 'Mode: Dasara' : s.lightingMode === 'evening' ? 'Mode: Evening' : 'Mode: Day';
      btnRain.textContent = s.raining ? 'Sky: Rain' : 'Sky: Clear';
      btnRadio.textContent = RADIO_LABELS[s.radio];
      btnQuality.textContent = `GFX: ${s.quality.toUpperCase()}`;
      btnMute.textContent = s.muted ? 'Audio: Muted' : 'Audio: On';

      wantedEl.textContent = s.wanted > 0 ? `Wanted: ${'★'.repeat(s.wanted)}` : '';

      if (s.mission) {
        const dist = Math.round(Math.hypot(s.playerPos.x - s.mission.targetPos[0], s.playerPos.z - s.mission.targetPos[1]));
        missionEl.textContent = `Mission: ${s.mission.title} · ${dist}m · ${Math.ceil(s.missionTimeLeft)}s`;
      } else {
        missionEl.textContent = 'Free Roam · Click Next Mission for a Mysuru gig';
      }

      drawMinimap(s.playerPos.x, s.playerPos.z, s.playerYaw, s.mission);
    },
  };
}
