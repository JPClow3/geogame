import { EVENTS_CATALOG } from '../data/eventsCatalog';
import { Country } from '../types/country';
import { GameEvent } from '../types/events';
import { GameState } from '../types/game';

type EventWithRuntimeMetadata = GameEvent & {
  /** Optional metadata supported by callers without changing the persisted model. */
  requiresCoastalCountry?: boolean;
  requiresMaritimeAccess?: boolean;
  maritime?: boolean;
  landlockedIncompatible?: boolean;
  incompatibleCountryIds?: string[];
  compatibleCountryIds?: string[];
};

export interface CountryEventMetadata {
  landlocked?: boolean;
  coastal?: boolean;
  hasCoastline?: boolean;
  maritimeAccess?: boolean;
}

export interface EventSelectionOptions {
  /** Override the catalog in tests or in a scenario-specific event set. */
  catalog?: readonly GameEvent[];
  /** Restrict explicitly sourced events to this origin; source-less events remain global. */
  sourceCountryId?: string;
  /** Require an intersection with the event's involved countries; source-less/global events pass. */
  involvedCountryIds?: readonly string[];
  /** Defaults to state.playerCountryId when relevant-country filtering is enabled. */
  playerCountryId?: string;
  /** Event IDs supplied by the caller to keep out of the selection window. */
  recentEventIds?: readonly string[];
  /** Alias for callers that keep a specifically named recent event-id history. */
  recentEventIdHistory?: readonly string[];
  /** A convenient mixed history form; only IDs are used. */
  recentEvents?: readonly (string | Pick<GameEvent, 'id'>)[];
  /** Optional state overrides, useful when selecting for a projected state. */
  currentEvent?: GameEvent | null;
  activeEventsQueue?: readonly GameEvent[];
  /** Explicit geography metadata for countries whose Country shape has no geography field. */
  countryMetadata?: Record<string, CountryEventMetadata>;
  landlockedCountryIds?: readonly string[];
  coastalCountryIds?: readonly string[];
}

export interface EventSuccessorOptions {
  activeEventsQueue: readonly GameEvent[];
  currentEvent?: GameEvent | null;
  successor?: GameEvent | string | null;
  catalog?: readonly GameEvent[];
}

const URGENCY_SCORE: Record<GameEvent['urgency'], number> = {
  Crítica: 30,
  Alta: 18,
  Média: 8,
};

const MARITIME_EVENT_TERMS = [
  'naval',
  'blockade',
  'bloqueio',
  'maritime',
  'marítim',
  'submarine',
  'submarin',
  'strait',
  'estreito',
  'canal',
  'port',
  'porto',
  'ship',
  'navio',
  'cargo',
  'cargueiro',
  'undersea',
  'subsea',
  'transatlantic',
  'transatlânt',
  'cabo submarino',
  'zona econômica exclusiva',
];

const CONFLICT_EVENT_TERMS = [
  'conflito',
  'guerra',
  'ataque',
  'míssil',
  'militar',
  'espionagem',
  'sabotagem',
  'bloqueio',
  'crise',
];

const ECONOMIC_EVENT_TERMS = [
  'economia',
  'econômic',
  'banc',
  'moeda',
  'comércio',
  'comercial',
  'petrol',
  'energia',
  'fertiliz',
  'mineral',
  'lítio',
  'liquidez',
  'dívida',
  'inflação',
];

const INTERNAL_CRISIS_TERMS = [
  'interna',
  'refugiado',
  'migração',
  'protesto',
  'eleição',
  'social',
  'desemprego',
];

const TECHNOLOGY_EVENT_TERMS = [
  'cibernét',
  'quântic',
  'tecnolog',
  'satélite',
  'criptograf',
  'internet',
  'semicondutor',
  'terras raras',
  'mineração',
];

function normalizeSelectionOptions(
  options?: EventSelectionOptions | readonly string[]
): EventSelectionOptions {
  if (!options) return {};
  if (Array.isArray(options)) {
    return { recentEventIds: options };
  }

  return options as EventSelectionOptions;
}

function getPlayerCountry(state: GameState, options: EventSelectionOptions): Country | undefined {
  const playerCountryId = options.playerCountryId ?? state.playerCountryId;
  return state.countries[playerCountryId];
}

function getPlayerCountryId(state: GameState, options: EventSelectionOptions): string {
  return options.playerCountryId ?? state.playerCountryId;
}

function getEventText(event: GameEvent): string {
  return [event.id, event.title, event.category, event.description, event.lore]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

function includesAny(text: string, terms: readonly string[]): boolean {
  return terms.some(term => text.includes(term));
}

function hasCountryId(ids: readonly string[] | undefined, countryId: string): boolean {
  return Boolean(ids?.includes(countryId));
}

function getCountryRuntimeMetadata(country: Country | undefined): CountryEventMetadata {
  if (!country) return {};

  // Country currently has no geography metadata, but save files and scenario adapters
  // may carry these values at runtime. Keeping the narrowing here avoids changing the
  // shared persisted type just for event selection.
  const runtimeCountry = country as Country & {
    landlocked?: boolean;
    isLandlocked?: boolean;
    coastal?: boolean;
    hasCoastline?: boolean;
    maritimeAccess?: boolean;
  };

  return {
    landlocked: runtimeCountry.landlocked ?? runtimeCountry.isLandlocked,
    coastal: runtimeCountry.coastal,
    hasCoastline: runtimeCountry.hasCoastline,
    maritimeAccess: runtimeCountry.maritimeAccess,
  };
}

function isLandlocked(
  state: GameState,
  countryId: string,
  options: EventSelectionOptions
): boolean {
  if (hasCountryId(options.landlockedCountryIds, countryId)) return true;
  if (hasCountryId(options.coastalCountryIds, countryId)) return false;

  const explicitMetadata = options.countryMetadata?.[countryId];
  const metadata = explicitMetadata ?? getCountryRuntimeMetadata(state.countries[countryId]);

  if (metadata.landlocked !== undefined) return metadata.landlocked;
  if (metadata.coastal !== undefined) return !metadata.coastal;
  if (metadata.hasCoastline !== undefined) return !metadata.hasCoastline;
  if (metadata.maritimeAccess !== undefined) return !metadata.maritimeAccess;

  // Do not infer landlocked status from a country's continent or its current navy:
  // neither is a reliable geography signal in the existing model.
  return false;
}

function eventRequiresMaritimeAccess(event: GameEvent): boolean {
  const runtimeEvent = event as EventWithRuntimeMetadata;
  if (
    runtimeEvent.requiresCoastalCountry === true ||
    runtimeEvent.requiresMaritimeAccess === true ||
    runtimeEvent.maritime === true ||
    runtimeEvent.landlockedIncompatible === true
  ) {
    return true;
  }

  return includesAny(getEventText(event), MARITIME_EVENT_TERMS);
}

function eventTargetsCountry(event: GameEvent, countryId: string): boolean {
  return event.sourceCountryId === countryId || Boolean(event.involvedCountryIds?.includes(countryId));
}

function getRecentEventIds(options: EventSelectionOptions): Set<string> {
  const ids = new Set<string>();

  for (const id of options.recentEventIds ?? []) ids.add(id);
  for (const id of options.recentEventIdHistory ?? []) ids.add(id);
  for (const recentEvent of options.recentEvents ?? []) {
    ids.add(typeof recentEvent === 'string' ? recentEvent : recentEvent.id);
  }

  return ids;
}

function hasDuplicateEvent(
  event: GameEvent,
  state: GameState,
  options: EventSelectionOptions,
  recentEventIds: Set<string>
): boolean {
  const currentEvent = options.currentEvent === undefined ? state.currentEvent : options.currentEvent;
  const activeEventsQueue = options.activeEventsQueue ?? state.activeEventsQueue ?? [];

  return (
    event.id === currentEvent?.id ||
    activeEventsQueue.some(queuedEvent => queuedEvent.id === event.id) ||
    recentEventIds.has(event.id)
  );
}

function passesCountryFilters(
  event: GameEvent,
  state: GameState,
  options: EventSelectionOptions,
  playerCountryId: string
): boolean {
  if (options.sourceCountryId && event.sourceCountryId && event.sourceCountryId !== options.sourceCountryId) {
    return false;
  }

  const relevantCountryIds = options.involvedCountryIds ?? [playerCountryId];
  const matchesInvolvedCountry = Boolean(
    event.involvedCountryIds?.some(countryId => relevantCountryIds.includes(countryId))
  );

  // A source-only event is still country-specific. In the absence of an explicit
  // source filter, treat the player as its source context; an event with explicit
  // involvement may instead be relevant because it names the player.
  if (
    event.sourceCountryId &&
    (!event.involvedCountryIds || event.involvedCountryIds.length === 0) &&
    event.sourceCountryId !== (options.sourceCountryId ?? playerCountryId)
  ) {
    return false;
  }

  if (
    relevantCountryIds.length > 0 &&
    event.involvedCountryIds &&
    event.involvedCountryIds.length > 0 &&
    !matchesInvolvedCountry &&
    event.sourceCountryId !== (options.sourceCountryId ?? playerCountryId)
  ) {
    return false;
  }

  const runtimeEvent = event as EventWithRuntimeMetadata;
  if (runtimeEvent.incompatibleCountryIds?.some(countryId => relevantCountryIds.includes(countryId))) {
    return false;
  }

  if (
    runtimeEvent.compatibleCountryIds &&
    runtimeEvent.compatibleCountryIds.length > 0 &&
    !runtimeEvent.compatibleCountryIds.some(countryId => relevantCountryIds.includes(countryId))
  ) {
    return false;
  }

  const maritimeTargetIds = relevantCountryIds.filter(countryId => eventTargetsCountry(event, countryId));
  const targetIds = maritimeTargetIds.length > 0 ? maritimeTargetIds : relevantCountryIds;
  if (eventRequiresMaritimeAccess(event) && targetIds.some(countryId => isLandlocked(state, countryId, options))) {
    return false;
  }

  return true;
}

/**
 * Return catalog events that are valid for the current context without mutating state.
 * Global events (without source/involved metadata) remain eligible for every country.
 */
export function filterEventCandidates(
  state: GameState,
  optionsOrRecentIds?: EventSelectionOptions | readonly string[]
): GameEvent[] {
  const options = normalizeSelectionOptions(optionsOrRecentIds);
  const catalog = options.catalog ?? EVENTS_CATALOG;
  const playerCountryId = getPlayerCountryId(state, options);
  const recentEventIds = getRecentEventIds(options);

  return catalog.filter(event => {
    if (hasDuplicateEvent(event, state, options, recentEventIds)) return false;
    return passesCountryFilters(event, state, options, playerCountryId);
  });
}

/** Alias kept intentionally small for callers that prefer an eligibility-oriented name. */
export const getEligibleEvents = filterEventCandidates;

function getRelation(state: GameState, fromCountryId: string, toCountryId: string): number {
  return state.relations?.[fromCountryId]?.[toCountryId] ?? state.relations?.[toCountryId]?.[fromCountryId] ?? 0;
}

function normalizedLow(value: number, low: number, high: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, (high - value) / (high - low)));
}

function normalizedHigh(value: number, low: number, high: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, (value - low) / (high - low)));
}

function resourceRelevance(eventText: string, player: Country): number {
  const resources = player.strategicResources;
  let score = 0;

  if (includesAny(eventText, ['petrol', 'energia', 'combustível', 'opep', 'gás'])) {
    score += normalizedLow(resources.oil, -100, 100) * 16;
    score += normalizedLow(resources.gas, -100, 100) * 12;
  }
  if (includesAny(eventText, ['fertiliz', 'agricultura', 'safra', 'alimento'])) {
    score += normalizedLow(resources.agriculture, -100, 100) * 16;
  }
  if (includesAny(eventText, ['lítio', 'mineral', 'terras raras', 'nióbio', 'mineração'])) {
    score += normalizedHigh(resources.minerals, -100, 100) * 16;
  }
  if (includesAny(eventText, ['tecnolog', 'quântic', 'semicondutor', 'chip', 'criptograf'])) {
    score += (normalizedLow(resources.techChips, -100, 100) * 8) +
      (normalizedHigh(resources.techChips, -100, 100) * 6);
  }

  return score;
}

function crisisRelevance(event: GameEvent, eventText: string, player: Country): number {
  let score = 0;
  const internalCrisis = event.category === 'Crise Interna' || includesAny(eventText, INTERNAL_CRISIS_TERMS);
  const economicCrisis =
    event.category === 'Economia' ||
    event.category === 'Comércio' ||
    event.category === 'Energia' ||
    event.category === 'Agricultura' ||
    includesAny(eventText, ECONOMIC_EVENT_TERMS);
  const conflictCrisis =
    event.category === 'Conflito' ||
    event.category === 'Espionagem' ||
    includesAny(eventText, CONFLICT_EVENT_TERMS);
  const technologyCrisis = event.category === 'Tecnologia' || includesAny(eventText, TECHNOLOGY_EVENT_TERMS);

  if (internalCrisis) {
    score += normalizedLow(player.stability, 0, 100) * 22;
    score += normalizedLow(player.approvalRating, 0, 100) * 15;
    score += normalizedHigh(player.unemployment, 0, 35) * 10;
  }
  if (economicCrisis) {
    score += normalizedHigh(player.inflation, 0, 50) * 18;
    score += normalizedHigh(player.debtToGdp, 0, 120) * 10;
    score += normalizedLow(player.treasury, 0, 250) * 8;
    score += normalizedLow(player.gdpGrowth, -5, 8) * 8;
  }
  if (conflictCrisis) {
    score += normalizedHigh(6 - player.defcon, 0, 4) * 12;
    score += normalizedHigh(player.warExhaustion, 0, 100) * 14;
    score += normalizedLow(player.armedForces.readiness, 0, 100) * 6;
  }
  if (technologyCrisis) {
    score += normalizedLow(player.armedForces.cyberPower, 0, 100) * 8;
    score += normalizedLow(player.armedForces.readiness, 0, 100) * 4;
  }

  return score;
}

function contextualRelevance(event: GameEvent, state: GameState, options: EventSelectionOptions): number {
  const playerCountryId = getPlayerCountryId(state, options);
  const player = getPlayerCountry(state, options);
  if (!player) return 0;

  const eventText = getEventText(event);
  const involvedIds = event.involvedCountryIds ?? [];
  const atWarWith = new Set(player.atWarWith ?? []);
  let score = URGENCY_SCORE[event.urgency];

  if (event.sourceCountryId === playerCountryId) score += 34;
  if (involvedIds.includes(playerCountryId)) score += 28;

  const relatedCountryIds = Array.from(new Set([
    ...involvedIds,
    ...(event.sourceCountryId ? [event.sourceCountryId] : []),
  ]));
  const warInvolvement = relatedCountryIds.filter(countryId => atWarWith.has(countryId)).length;
  score += warInvolvement * 24;
  if (atWarWith.size > 0 && includesAny(eventText, CONFLICT_EVENT_TERMS)) {
    score += Math.min(20, atWarWith.size * 6);
  }

  for (const countryId of relatedCountryIds) {
    if (countryId === playerCountryId) continue;
    const relation = getRelation(state, playerCountryId, countryId);
    const hostility = Math.max(0, -relation) / 100;
    const affinity = Math.max(0, relation) / 100;

    if (includesAny(eventText, CONFLICT_EVENT_TERMS)) score += hostility * 12;
    if (event.category === 'Economia' || event.category === 'Comércio' || event.category === 'Energia') {
      score += (hostility * 5) + (affinity * 3);
    } else {
      score += Math.abs(relation) / 100 * 3;
    }
  }

  // A global event has less direct relevance than one that names the player, but
  // it still receives a meaningful baseline through urgency and domestic exposure.
  if (involvedIds.length === 0 && !event.sourceCountryId) score += 6;

  score += resourceRelevance(eventText, player);
  score += crisisRelevance(event, eventText, player);

  return Math.round(score * 100) / 100;
}

/** Score an event using only the supplied snapshot; no state is modified. */
export function scoreEventRelevance(
  event: GameEvent,
  state: GameState,
  optionsOrRecentIds?: EventSelectionOptions | readonly string[]
): number {
  return contextualRelevance(event, state, normalizeSelectionOptions(optionsOrRecentIds));
}

/** Short alias for simulation code and tests. */
export const scoreEvent = scoreEventRelevance;

/**
 * Select the highest-relevance eligible event. Ties preserve catalog order, making
 * the helper deterministic and straightforward to test; callers can still apply
 * their own event-chance roll before invoking it.
 */
export function selectNextEvent(
  state: GameState,
  optionsOrRecentIds?: EventSelectionOptions | readonly string[]
): GameEvent | null {
  const options = normalizeSelectionOptions(optionsOrRecentIds);
  const candidates = filterEventCandidates(state, options);
  let selected: GameEvent | null = null;
  let selectedScore = Number.NEGATIVE_INFINITY;

  for (const candidate of candidates) {
    const score = contextualRelevance(candidate, state, options);
    if (selected === null || score > selectedScore) {
      selected = candidate;
      selectedScore = score;
    }
  }

  return selected;
}

/** Alias emphasizing that the result is contextual rather than random catalog access. */
export const selectContextualEvent = selectNextEvent;

const CHAIN_MARKERS = [
  '__NEXT__',
  '_NEXT_',
  '__SUCCESSOR__',
  '_SUCCESSOR_',
  '__FOLLOWUP__',
  '_FOLLOWUP_',
  '__CHAIN__',
  '_CHAIN_',
  '=>',
  '->',
  ':NEXT:',
  ':SUCCESSOR:',
  ':FOLLOWUP:',
];

function chainedEventId(eventId: string, catalog: readonly GameEvent[]): string | undefined {
  const catalogIds = new Set(catalog.map(event => event.id));

  for (const marker of CHAIN_MARKERS) {
    const markerIndex = eventId.lastIndexOf(marker);
    if (markerIndex < 0) continue;

    const candidateId = eventId.slice(markerIndex + marker.length).trim();
    if (catalogIds.has(candidateId)) return candidateId;
  }

  return undefined;
}

function resolveSuccessor(
  currentEvent: GameEvent | null | undefined,
  successor: GameEvent | string | null | undefined,
  catalog: readonly GameEvent[]
): GameEvent | undefined {
  if (successor && typeof successor !== 'string') return successor;

  const requestedId = typeof successor === 'string' ? successor : undefined;
  const successorId = requestedId ?? (currentEvent ? chainedEventId(currentEvent.id, catalog) : undefined);
  if (!successorId) return undefined;

  return catalog.find(event => event.id === successorId);
}

function appendSuccessor(
  queue: readonly GameEvent[],
  currentEvent: GameEvent | null | undefined,
  successor: GameEvent | undefined
): GameEvent[] {
  if (!successor) return [...queue];
  if (successor.id === currentEvent?.id) return [...queue];
  if (queue.some(event => event.id === successor.id)) return [...queue];

  return [...queue, successor];
}

/**
 * Immutably append an explicitly supplied successor, or resolve one from a safe
 * catalog-backed ID convention such as `EVT_ROOT__NEXT__EVT_FOLLOWUP`.
 */
export function enqueueEventSuccessor(options: EventSuccessorOptions): GameEvent[];
export function enqueueEventSuccessor(
  activeEventsQueue: readonly GameEvent[],
  currentEvent: GameEvent | null | undefined,
  successor?: GameEvent | string | null,
  catalog?: readonly GameEvent[]
): GameEvent[];
export function enqueueEventSuccessor(
  optionsOrQueue: EventSuccessorOptions | readonly GameEvent[],
  currentEvent?: GameEvent | null,
  successor?: GameEvent | string | null,
  catalog: readonly GameEvent[] = EVENTS_CATALOG
): GameEvent[] {
  if (Array.isArray(optionsOrQueue)) {
    const nextEvent = resolveSuccessor(currentEvent, successor, catalog);
    return appendSuccessor(optionsOrQueue, currentEvent, nextEvent);
  }

  const options = optionsOrQueue as EventSuccessorOptions;
  const eventCatalog = options.catalog ?? EVENTS_CATALOG;
  const nextEvent = resolveSuccessor(options.currentEvent, options.successor, eventCatalog);
  return appendSuccessor(options.activeEventsQueue, options.currentEvent, nextEvent);
}

/** Alias for callers that use the shorter queue terminology. */
export const enqueueSuccessor = enqueueEventSuccessor;
