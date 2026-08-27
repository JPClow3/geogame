import assert from 'node:assert/strict';
import test from 'node:test';
import { 
  saveGameToSlot, 
  loadGameFromSlot, 
  deleteSaveSlot, 
  getSaveSlotsList, 
  performQuickSave, 
  loadQuickSave, 
  performAutoSave,
  hasSavedGame
} from '../src/utils/storage';
import { INITIAL_MAJOR_COUNTRIES } from '../src/data/countries';
import { enrichCountryWithTradeDefaults } from '../src/data/resourceInitializer';
import { initializeTradeState } from '../src/engine/tradeEngine';
import type { GameState } from '../src/types/game';
import type { Country } from '../src/types/country';

// Setup Mock LocalStorage
const memoryStore: Record<string, string> = {};
(globalThis as any).localStorage = {
  getItem: (key: string) => memoryStore[key] ?? null,
  setItem: (key: string, val: string) => { memoryStore[key] = String(val); },
  removeItem: (key: string) => { delete memoryStore[key]; },
  clear: () => {
    for (const k of Object.keys(memoryStore)) delete memoryStore[k];
  },
};

function createMockGameState(countryId: string = 'BRA', turn: number = 1): GameState {
  const countries: Record<string, Country> = {};
  for (const [id, country] of Object.entries(INITIAL_MAJOR_COUNTRIES)) {
    countries[id] = enrichCountryWithTradeDefaults(JSON.parse(JSON.stringify(country)));
  }

  const relations: Record<string, Record<string, number>> = {};
  for (const c1 of Object.keys(countries)) {
    relations[c1] = {};
    for (const c2 of Object.keys(countries)) {
      relations[c1][c2] = c1 === c2 ? 100 : 20;
    }
  }

  const tradeState = initializeTradeState(countries);

  return {
    isStarted: true,
    gameDate: { month: 1, year: 2026 },
    turnCount: turn,
    playerCountryId: countryId,
    selectedScenarioId: 'SCENARIO_MODERN_2026',
    countries,
    alliances: {},
    unResolutions: [],
    policies: [],
    activeEventsQueue: [],
    currentEvent: null,
    newsFeed: [],
    history: [],
    turnDebrief: null,
    activeBattleReport: null,
    territoryControl: { BRA: 100, USA: 100, CHN: 100 },
    warStartTurns: {},
    eventHistory: [],
    tradeState,
    gameOver: false,
    victory: false,
    endGameReason: null,
    selectedMapLayer: 'diplomacy',
    difficulty: 'Normal',
    bilateralRelations: {},
    diplomaticLog: [],
  };
}

test('Storage - Multi-Slot Manual Saving and Loading', () => {
  globalThis.localStorage.clear();

  const stateBra = createMockGameState('BRA', 5);
  const success1 = saveGameToSlot('slot_1', 'Campanha Brasil Soberano', stateBra);
  assert.equal(success1, true, 'Slot 1 save should succeed');

  const stateUsa = createMockGameState('USA', 12);
  const success2 = saveGameToSlot('slot_2', 'Campanha Estados Unidos 2027', stateUsa);
  assert.equal(success2, true, 'Slot 2 save should succeed');

  // Verify list
  const slotsList = getSaveSlotsList();
  assert.equal(slotsList.length, 2, 'Should have 2 slots in the metadata index');

  const metaBra = slotsList.find(s => s.id === 'slot_1');
  assert.ok(metaBra);
  assert.equal(metaBra.name, 'Campanha Brasil Soberano');
  assert.equal(metaBra.playerCountryId, 'BRA');
  assert.equal(metaBra.turnCount, 5);

  const metaUsa = slotsList.find(s => s.id === 'slot_2');
  assert.ok(metaUsa);
  assert.equal(metaUsa.name, 'Campanha Estados Unidos 2027');
  assert.equal(metaUsa.playerCountryId, 'USA');
  assert.equal(metaUsa.turnCount, 12);

  // Load slot 1
  const loadedBra = loadGameFromSlot('slot_1');
  assert.ok(loadedBra);
  assert.equal(loadedBra.playerCountryId, 'BRA');
  assert.equal(loadedBra.turnCount, 5);

  // Delete slot 2
  const deleted = deleteSaveSlot('slot_2');
  assert.equal(deleted, true);
  const updatedList = getSaveSlotsList();
  assert.equal(updatedList.length, 1);
  assert.equal(updatedList[0].id, 'slot_1');
});

test('Storage - Quicksave and Quickload', () => {
  globalThis.localStorage.clear();

  const state = createMockGameState('BRA', 8);
  const saved = performQuickSave(state);
  assert.equal(saved, true, 'Quicksave should succeed');

  const loaded = loadQuickSave();
  assert.ok(loaded, 'Quickload should return saved state');
  assert.equal(loaded.turnCount, 8);
  assert.equal(loaded.playerCountryId, 'BRA');
});

test('Storage - Rotating Autosaves (3 Slots)', () => {
  globalThis.localStorage.clear();

  const s1 = createMockGameState('BRA', 1);
  const s2 = createMockGameState('BRA', 2);
  const s3 = createMockGameState('BRA', 3);
  const s4 = createMockGameState('BRA', 4);

  performAutoSave(s1);
  performAutoSave(s2);
  performAutoSave(s3);

  let list = getSaveSlotsList();
  assert.ok(list.some(s => s.id === 'autosave_1'));
  assert.ok(list.some(s => s.id === 'autosave_2'));
  assert.ok(list.some(s => s.id === 'autosave_3'));

  // 4th autosave should rotate back and overwrite autosave_1
  performAutoSave(s4);
  const loaded1 = loadGameFromSlot('autosave_1');
  assert.ok(loaded1);
  assert.equal(loaded1.turnCount, 4, 'autosave_1 should now contain turn 4');
});
