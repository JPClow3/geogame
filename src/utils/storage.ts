import { GameState } from '../types/game';

export interface SaveSlotMetadata {
  id: string; // 'slot_1', 'slot_2', 'slot_3', 'slot_4', 'slot_5', 'autosave_1', 'autosave_2', 'autosave_3', 'quicksave'
  name: string;
  type: 'manual' | 'autosave' | 'quicksave';
  timestamp: number;
  dateFormatted: string;
  playerCountryId: string;
  playerCountryName: string;
  year: number;
  month: number;
  turnCount: number;
  gdp: number;
  treasury: number;
  debtToGdp: number;
  approvalRating: number;
  stability: number;
  difficulty: string;
  scenarioId: string;
}

const INDEX_STORAGE_KEY = 'PAX_NULLA_SAVES_INDEX_V2';
const SLOT_KEY_PREFIX = 'PAX_NULLA_SAVE_SLOT_V2_';
const AUTOSAVE_ROTATION_KEY = 'PAX_NULLA_AUTOSAVE_ROTATION_INDEX';

// Legacy keys for backward compatibility
const LEGACY_SAVE_KEY = 'PAX_NULLA_SAVE_GAME_V1';
const ULTRA_LEGACY_SAVE_KEY = 'REALPOLITIK_SAVE_GAME_V1';

function createMetadataFromState(slotId: string, customName: string | undefined, type: SaveSlotMetadata['type'], state: GameState): SaveSlotMetadata {
  const player = state.countries[state.playerCountryId];
  const now = new Date();
  const dateFormatted = `${now.toLocaleDateString()} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  
  const defaultName = type === 'quicksave'
    ? `Quicksave: ${player?.name || state.playerCountryId}`
    : type === 'autosave'
      ? `Autosave: ${player?.name || state.playerCountryId}`
      : `${player?.name || state.playerCountryId} (${state.gameDate.month}/${state.gameDate.year})`;

  return {
    id: slotId,
    name: customName?.trim() || defaultName,
    type,
    timestamp: Date.now(),
    dateFormatted,
    playerCountryId: state.playerCountryId,
    playerCountryName: player?.name || state.playerCountryId,
    year: state.gameDate.year,
    month: state.gameDate.month,
    turnCount: state.turnCount,
    gdp: player?.gdp || 0,
    treasury: player?.treasury || 0,
    debtToGdp: player?.debtToGdp || 0,
    approvalRating: player?.approvalRating || 50,
    stability: player?.stability || 50,
    difficulty: state.difficulty,
    scenarioId: state.selectedScenarioId,
  };
}

function getIndex(): Record<string, SaveSlotMetadata> {
  if (typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(INDEX_STORAGE_KEY);
    if (!raw) {
      // Check legacy migration
      const legacyState = getLegacySaveState();
      if (legacyState) {
        const meta = createMetadataFromState('slot_1', 'Save Restaurado', 'manual', legacyState);
        const initialIndex: Record<string, SaveSlotMetadata> = { slot_1: meta };
        localStorage.setItem(INDEX_STORAGE_KEY, JSON.stringify(initialIndex));
        localStorage.setItem(`${SLOT_KEY_PREFIX}slot_1`, JSON.stringify(legacyState));
        return initialIndex;
      }
      return {};
    }
    return JSON.parse(raw) as Record<string, SaveSlotMetadata>;
  } catch (err) {
    console.error('Falha ao ler índice de saves:', err);
    return {};
  }
}

function saveIndex(index: Record<string, SaveSlotMetadata>): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(INDEX_STORAGE_KEY, JSON.stringify(index));
  } catch (err) {
    console.error('Falha ao salvar índice de saves:', err);
  }
}

function getLegacySaveState(): GameState | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(LEGACY_SAVE_KEY) ?? localStorage.getItem(ULTRA_LEGACY_SAVE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as GameState;
  } catch {
    return null;
  }
}

export function getSaveSlotsList(): SaveSlotMetadata[] {
  const index = getIndex();
  return Object.values(index).sort((a, b) => b.timestamp - a.timestamp);
}

export function saveGameToSlot(slotId: string, customName: string | undefined, state: GameState, type: SaveSlotMetadata['type'] = 'manual'): boolean {
  if (typeof localStorage === 'undefined') return false;
  try {
    const serialized = JSON.stringify(state);
    localStorage.setItem(`${SLOT_KEY_PREFIX}${slotId}`, serialized);
    
    // Also save as primary for legacy fallbacks
    localStorage.setItem(LEGACY_SAVE_KEY, serialized);

    const meta = createMetadataFromState(slotId, customName, type, state);
    const index = getIndex();
    index[slotId] = meta;
    saveIndex(index);
    return true;
  } catch (err) {
    console.error(`Falha ao salvar jogo no slot ${slotId}:`, err);
    return false;
  }
}

export function loadGameFromSlot(slotId: string): GameState | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(`${SLOT_KEY_PREFIX}${slotId}`);
    if (raw) return JSON.parse(raw) as GameState;

    // Fallback check
    if (slotId === 'slot_1') {
      const legacy = getLegacySaveState();
      if (legacy) return legacy;
    }
    return null;
  } catch (err) {
    console.error(`Falha ao carregar jogo do slot ${slotId}:`, err);
    return null;
  }
}

export function deleteSaveSlot(slotId: string): boolean {
  if (typeof localStorage === 'undefined') return false;
  try {
    localStorage.removeItem(`${SLOT_KEY_PREFIX}${slotId}`);
    const index = getIndex();
    delete index[slotId];
    saveIndex(index);
    return true;
  } catch (err) {
    console.error(`Falha ao deletar slot ${slotId}:`, err);
    return false;
  }
}

export function performAutoSave(state: GameState): { success: boolean; slotId: string } {
  if (typeof localStorage === 'undefined') return { success: false, slotId: '' };
  try {
    let rotation = 1;
    const currentRot = localStorage.getItem(AUTOSAVE_ROTATION_KEY);
    if (currentRot) {
      rotation = (parseInt(currentRot, 10) % 3) + 1;
    }
    localStorage.setItem(AUTOSAVE_ROTATION_KEY, rotation.toString());
    const slotId = `autosave_${rotation}`;
    const success = saveGameToSlot(slotId, `Autosave ${rotation} (Turno #${state.turnCount})`, state, 'autosave');
    return { success, slotId };
  } catch {
    return { success: false, slotId: '' };
  }
}

export function performQuickSave(state: GameState): boolean {
  return saveGameToSlot('quicksave', `Quicksave (Turno #${state.turnCount})`, state, 'quicksave');
}

export function loadQuickSave(): GameState | null {
  return loadGameFromSlot('quicksave');
}

// Backward-compatible single save functions
export function saveGameToStorage(state: GameState): boolean {
  return saveGameToSlot('slot_1', undefined, state, 'manual');
}

export function loadGameFromStorage(): GameState | null {
  const latestSlots = getSaveSlotsList();
  if (latestSlots.length > 0) {
    return loadGameFromSlot(latestSlots[0].id);
  }
  return getLegacySaveState();
}

export function hasSavedGame(): boolean {
  if (typeof localStorage === 'undefined') return false;
  const index = getIndex();
  if (Object.keys(index).length > 0) return true;
  return localStorage.getItem(LEGACY_SAVE_KEY) !== null || localStorage.getItem(ULTRA_LEGACY_SAVE_KEY) !== null;
}

export function clearSavedGame(): void {
  if (typeof localStorage === 'undefined') return;
  const index = getIndex();
  for (const slotId of Object.keys(index)) {
    localStorage.removeItem(`${SLOT_KEY_PREFIX}${slotId}`);
  }
  localStorage.removeItem(INDEX_STORAGE_KEY);
  localStorage.removeItem(LEGACY_SAVE_KEY);
  localStorage.removeItem(ULTRA_LEGACY_SAVE_KEY);
  localStorage.removeItem(AUTOSAVE_ROTATION_KEY);
}

export function exportSaveFile(state: GameState): void {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(state, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', `pax_nulla_save_${state.playerCountryId}_${state.gameDate.year}_${state.gameDate.month}.json`);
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

