import { GameState } from '../types/game';

const SAVE_STORAGE_KEY = 'REALPOLITIK_SAVE_GAME_V1';

export function saveGameToStorage(state: GameState): boolean {
  try {
    const serialized = JSON.stringify(state);
    localStorage.setItem(SAVE_STORAGE_KEY, serialized);
    return true;
  } catch (err) {
    console.error('Falha ao salvar jogo no LocalStorage:', err);
    return false;
  }
}

export function loadGameFromStorage(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as GameState;
  } catch (err) {
    console.error('Falha ao carregar jogo do LocalStorage:', err);
    return null;
  }
}

export function hasSavedGame(): boolean {
  return localStorage.getItem(SAVE_STORAGE_KEY) !== null;
}

export function clearSavedGame(): void {
  localStorage.removeItem(SAVE_STORAGE_KEY);
}

export function exportSaveFile(state: GameState): void {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(state, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', `realpolitik_save_${state.playerCountryId}_${state.gameDate.year}_${state.gameDate.month}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export function importSaveFile(file: File): Promise<GameState> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const state = JSON.parse(text) as GameState;
        if (!state.playerCountryId || !state.countries) {
          throw new Error('Formato de save inválido.');
        }
        resolve(state);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsText(file);
  });
}

