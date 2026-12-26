export interface CheatHandlers {
  onDasara: () => void;
  onRain: () => void;
  onMysuruPak: () => void;
  onChamundi: () => void;
  onAutoBazaar: () => void;
  onKrsFlood: () => void;
  onTurboRide: () => void;
}

export interface CheatResult {
  code: string;
  message: string;
}

export function createCheatEngine(handlers: CheatHandlers): {
  submitCode: (raw: string) => CheatResult | null;
  attachKeyboardListener: (onTriggered: (res: CheatResult) => void) => void;
} {
  let buffer = '';

  const COMMANDS: Record<string, { message: string; run: () => void }> = {
    DASARA: {
      message: 'DASARA: ದಸರಾ ಬೆಳಕು · Palace & City Illumination Activated!',
      run: handlers.onDasara,
    },
    MALEBANTHU: {
      message: 'MALEBANTHU: ಮಳೆ ಬಂತು · Mysuru Monsoon Rain Toggled!',
      run: handlers.onRain,
    },
    MYSURUPAK: {
      message: 'MYSURUPAK: +₹500 Heritage Bonus & Petal Shower!',
      run: handlers.onMysuruPak,
    },
    CHAMUNDI: {
      message: 'CHAMUNDI: Wanted Level Cleared!',
      run: handlers.onChamundi,
    },
    AUTOBAZAAR: {
      message: 'AUTOBAZAAR: Tuned Namma Auto Spawned!',
      run: handlers.onAutoBazaar,
    },
    KRSFLOOD: {
      message: 'KRSFLOOD: Fast-Traveled to KRS Dam & Brindavan Gardens!',
      run: handlers.onKrsFlood,
    },
    TURBORIDE: {
      message: 'TURBORIDE: 1.5x Speed Boost Toggled!',
      run: handlers.onTurboRide,
    },
  };

  function submitCode(raw: string): CheatResult | null {
    const clean = raw.trim().toUpperCase().replace(/[^A-Z]/g, '');
    const cmd = COMMANDS[clean];
    if (!cmd) return null;
    cmd.run();
    return { code: clean, message: cmd.message };
  }

  function attachKeyboardListener(onTriggered: (res: CheatResult) => void): void {
    window.addEventListener('keydown', (e) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key.length === 1 && /^[a-zA-Z]$/.test(e.key)) {
        buffer = (buffer + e.key.toUpperCase()).slice(-14);
        for (const key of Object.keys(COMMANDS)) {
          if (buffer.endsWith(key)) {
            buffer = '';
            const res = submitCode(key);
            if (res) onTriggered(res);
            break;
          }
        }
      }
    });
  }

  return { submitCode, attachKeyboardListener };
}
