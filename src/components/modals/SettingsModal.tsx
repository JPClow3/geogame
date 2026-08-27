import React, { useRef, useState } from 'react';
import { useGame } from '../../context/GameContext';
import { 
  Settings, 
  X, 
  Volume2, 
  VolumeX, 
  Download, 
  Upload, 
  Save, 
  FolderOpen, 
  RotateCcw, 
  Info,
  Sliders,
  Keyboard,
  Clock,
  Trash2,
  CheckCircle2,
  Gauge,
  Shield,
  Layers,
  Sparkles
} from 'lucide-react';

import { soundManager } from '../../utils/audio';
import { Flag } from '../common/Flag';
import { formatCurrency, getMonthName } from '../../utils/formatters';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type SettingsTab = 'saves' | 'audio' | 'simulation' | 'shortcuts' | 'info';

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { 
    state, 
    isAudioMuted, 
    toggleAudioMute, 
    masterVolume,
    setMasterVolume,
    sfxVolume,
    setSfxVolume,
    exportGameSave, 
    importGameSave, 
    resetGame,
    saveSlots,
    saveToSlot,
    loadFromSlot,
    deleteSlot,
    quickSave,
    quickLoad,
    autoSaveFrequency,
    setAutoSaveFrequency,
    simulationSpeed,
    setSimulationSpeed,
    pauseOnCrisis,
    setPauseOnCrisis
  } = useGame();

  const [currentTab, setCurrentTab] = useState<SettingsTab>('saves');
  const [selectedSlotForSave, setSelectedSlotForSave] = useState<string>('slot_1');
  const [customSlotName, setCustomSlotName] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const player = state.countries[state.playerCountryId];

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    soundManager.playClick();
    const success = await importGameSave(file);
    if (success) {
      onClose();
    }
  };

  const manualSlots = [
    { id: 'slot_1', label: 'Slot Manual 1' },
    { id: 'slot_2', label: 'Slot Manual 2' },
    { id: 'slot_3', label: 'Slot Manual 3' },
    { id: 'slot_4', label: 'Slot Manual 4' },
    { id: 'slot_5', label: 'Slot Manual 5' },
  ];

  const autoSaveSlots = [
    { id: 'autosave_1', label: 'Autosave 1' },
    { id: 'autosave_2', label: 'Autosave 2' },
    { id: 'autosave_3', label: 'Autosave 3' },
  ];

  const getSlotMeta = (slotId: string) => {
    return saveSlots.find(s => s.id === slotId);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="bg-[#161b22] border border-[#30363d] rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[88vh]">
        {/* Header do Modal */}
        <div className="p-4 bg-[#0d1117] border-b border-[#30363d] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-sans">
                Painel de Configurações & Gerenciador de Partidas
              </h2>
              <span className="text-[10px] text-slate-400 font-mono">Pax Nulla • Ordem Geopolítica Soberana</span>
            </div>
          </div>

          <button
            onClick={() => { soundManager.playClick(); onClose(); }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#21262d] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Barra de Abas */}
        <div className="flex items-center gap-1 px-4 py-2 bg-[#0d1117]/60 border-b border-[#30363d] overflow-x-auto text-xs">
          <button
            onClick={() => { soundManager.playClick(); setCurrentTab('saves'); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold transition whitespace-nowrap ${
              currentTab === 'saves'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-[#21262d]'
            }`}
          >
            <Save className="w-3.5 h-3.5" />
            <span>Saves & Backups</span>
          </button>

          <button
            onClick={() => { soundManager.playClick(); setCurrentTab('audio'); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold transition whitespace-nowrap ${
              currentTab === 'audio'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-[#21262d]'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Áudio & Sons</span>
          </button>

          <button
            onClick={() => { soundManager.playClick(); setCurrentTab('simulation'); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold transition whitespace-nowrap ${
              currentTab === 'simulation'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-[#21262d]'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Simulação & Velocidade</span>
          </button>

          <button
            onClick={() => { soundManager.playClick(); setCurrentTab('shortcuts'); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold transition whitespace-nowrap ${
              currentTab === 'shortcuts'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-[#21262d]'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" />
            <span>Atalhos</span>
          </button>

          <button
            onClick={() => { soundManager.playClick(); setCurrentTab('info'); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold transition whitespace-nowrap ${
              currentTab === 'info'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-[#21262d]'
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            <span>Partida & Reset</span>
          </button>
        </div>

        {/* Conteúdo da Aba */}
        <div className="p-5 overflow-y-auto space-y-5 text-xs custom-scrollbar">
          {/* ABA 1: GERENCIADOR DE SAVES */}
          {currentTab === 'saves' && (
            <div className="space-y-4">
              {/* Barra de Ações Rápidas de Salvamento */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <button
                  onClick={() => quickSave()}
                  className="p-3 rounded-xl bg-[#0d1117] hover:bg-[#21262d] border border-[#30363d] text-left transition flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />
                  <div>
                    <span className="font-bold text-white block">Quicksave</span>
                    <span className="text-[10px] text-slate-400 font-mono">F5 / Ctrl+S</span>
                  </div>
                </button>

                <button
                  onClick={() => { if (quickLoad()) onClose(); }}
                  className="p-3 rounded-xl bg-[#0d1117] hover:bg-[#21262d] border border-[#30363d] text-left transition flex items-center gap-2"
                >
                  <FolderOpen className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div>
                    <span className="font-bold text-white block">Quickload</span>
                    <span className="text-[10px] text-slate-400 font-mono">Tecla F9</span>
                  </div>
                </button>

                <button
                  onClick={() => { soundManager.playClick(); exportGameSave(); }}
                  className="p-3 rounded-xl bg-[#0d1117] hover:bg-[#21262d] border border-[#30363d] text-left transition flex items-center gap-2"
                >
                  <Download className="w-4 h-4 text-blue-400 shrink-0" />
                  <div>
                    <span className="font-bold text-white block">Exportar JSON</span>
                    <span className="text-[10px] text-slate-400">Download .json</span>
                  </div>
                </button>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="p-3 rounded-xl bg-[#0d1117] hover:bg-[#21262d] border border-[#30363d] text-left transition flex items-center gap-2"
                >
                  <Upload className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div>
                    <span className="font-bold text-white block">Importar JSON</span>
                    <span className="text-[10px] text-slate-400">Upload .json</span>
                  </div>
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              {/* Seção de Gravação Manual em Slot */}
              <div className="p-3.5 rounded-xl bg-[#0d1117] border border-[#30363d] space-y-2.5">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Gravar Partida Atual em um Slot
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <select
                    value={selectedSlotForSave}
                    onChange={(e) => setSelectedSlotForSave(e.target.value)}
                    className="bg-[#161b22] border border-[#30363d] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
                  >
                    {manualSlots.map(s => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>

                  <input
                    type="text"
                    placeholder="Nome personalizado do save (opcional)"
                    value={customSlotName}
                    onChange={(e) => setCustomSlotName(e.target.value)}
                    className="flex-1 bg-[#161b22] border border-[#30363d] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />

                  <button
                    onClick={() => {
                      saveToSlot(selectedSlotForSave, customSlotName || undefined);
                      setCustomSlotName('');
                    }}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider transition active:scale-95 flex items-center justify-center gap-1.5 shadow-md shrink-0"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Salvar Slot</span>
                  </button>
                </div>
              </div>

              {/* Lista de Slots Manuais */}
              <div className="space-y-2">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Slots Manuais (5 Slots Disponíveis)
                </div>

                <div className="space-y-2">
                  {manualSlots.map(slot => {
                    const meta = getSlotMeta(slot.id);
                    return (
                      <div
                        key={slot.id}
                        className="p-3 rounded-xl bg-[#0d1117] border border-[#30363d] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3">
                          {meta ? (
                            <Flag countryId={meta.playerCountryId} countryName={meta.playerCountryName} size="md" />
                          ) : (
                            <div className="w-7 h-5 rounded bg-[#21262d] border border-[#30363d] flex items-center justify-center text-[10px] text-slate-500 font-mono">
                              ---
                            </div>
                          )}

                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-white text-xs">{meta ? meta.name : `${slot.label} (Vazio)`}</span>
                              <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#21262d] text-slate-400 font-mono">
                                {slot.id}
                              </span>
                            </div>

                            {meta ? (
                              <div className="text-[10px] text-slate-400 font-mono mt-0.5 flex flex-wrap items-center gap-2">
                                <span>Turno #{meta.turnCount} ({getMonthName(meta.month)} {meta.year})</span>
                                <span>•</span>
                                <span>PIB: ${meta.gdp}B</span>
                                <span>•</span>
                                <span className="text-blue-300">Gravado: {meta.dateFormatted}</span>
                              </div>
                            ) : (
                              <div className="text-[10px] text-slate-500">Nenhum save gravado neste slot</div>
                            )}
                          </div>
                        </div>

                        {/* Botões de Ação */}
                        <div className="flex items-center gap-1.5 self-end sm:self-center">
                          {meta && (
                            <>
                              <button
                                onClick={() => {
                                  if (loadFromSlot(slot.id)) onClose();
                                }}
                                className="px-3 py-1.5 rounded-lg bg-emerald-950/60 hover:bg-emerald-900 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1 transition"
                              >
                                <FolderOpen className="w-3.5 h-3.5" />
                                <span>Carregar</span>
                              </button>

                              <button
                                onClick={() => deleteSlot(slot.id)}
                                className="p-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900 text-rose-300 border border-rose-500/30 transition"
                                title="Excluir save"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}

                          <button
                            onClick={() => saveToSlot(slot.id)}
                            className="px-3 py-1.5 rounded-lg bg-[#21262d] hover:bg-[#30363d] text-slate-200 border border-[#30363d] text-xs font-semibold flex items-center gap-1 transition"
                          >
                            <Save className="w-3.5 h-3.5 text-blue-400" />
                            <span>Gravar</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Lista de Autosaves Rotativos */}
              <div className="space-y-2 pt-2 border-t border-[#30363d]">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                  <span>Autosaves Rotativos (Últimos 3 Turnos)</span>
                  <span className="text-[10px] text-slate-400 font-mono">Frequência: {autoSaveFrequency}</span>
                </div>

                <div className="space-y-2">
                  {autoSaveSlots.map(slot => {
                    const meta = getSlotMeta(slot.id);
                    return (
                      <div
                        key={slot.id}
                        className="p-3 rounded-xl bg-[#0d1117]/80 border border-[#30363d]/80 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3">
                          {meta ? (
                            <Flag countryId={meta.playerCountryId} countryName={meta.playerCountryName} size="md" />
                          ) : (
                            <div className="w-7 h-5 rounded bg-[#21262d] border border-[#30363d] flex items-center justify-center text-[10px] text-slate-500 font-mono">
                              ---
                            </div>
                          )}

                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-white text-xs">{meta ? meta.name : `${slot.label} (Pendente)`}</span>
                              <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#21262d] text-slate-400 font-mono">
                                {slot.id}
                              </span>
                            </div>

                            {meta ? (
                              <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                                Turno #{meta.turnCount} • Gravado em {meta.dateFormatted}
                              </div>
                            ) : (
                              <div className="text-[10px] text-slate-500">Sem gravação automática ainda</div>
                            )}
                          </div>
                        </div>

                        {meta && (
                          <button
                            onClick={() => {
                              if (loadFromSlot(slot.id)) onClose();
                            }}
                            className="px-3 py-1.5 rounded-lg bg-emerald-950/60 hover:bg-emerald-900 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1 transition"
                          >
                            <FolderOpen className="w-3.5 h-3.5" />
                            <span>Restaurar</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ABA 2: ÁUDIO & SOM */}
          {currentTab === 'audio' && (
            <div className="space-y-4">
              {/* Mudo Geral */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#0d1117] border border-[#30363d]">
                <div className="flex items-center gap-2.5">
                  {isAudioMuted ? <VolumeX className="w-5 h-5 text-slate-400" /> : <Volume2 className="w-5 h-5 text-blue-400" />}
                  <div>
                    <span className="font-semibold text-white block">Áudio Geral & Notificações</span>
                    <span className="text-[10px] text-slate-400">Ativar ou silenciar todos os sons da simulação.</span>
                  </div>
                </div>

                <button
                  onClick={toggleAudioMute}
                  className={`px-4 py-2 rounded-xl font-bold font-mono text-xs transition border shadow-sm ${
                    isAudioMuted
                      ? 'bg-[#21262d] text-slate-400 border-[#30363d]'
                      : 'bg-blue-600 text-white border-blue-400'
                  }`}
                >
                  {isAudioMuted ? 'MUDO' : 'LIGADO'}
                </button>
              </div>

              {/* Slider de Volume Geral */}
              <div className="p-3.5 rounded-xl bg-[#0d1117] border border-[#30363d] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">Volume Geral (Master)</span>
                  <span className="text-xs font-mono font-bold text-blue-400">{Math.round(masterVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={masterVolume}
                  onChange={(e) => setMasterVolume(parseFloat(e.target.value))}
                  className="w-full accent-blue-500 cursor-pointer"
                />
              </div>

              {/* Slider de Efeitos Sonoros (SFX) */}
              <div className="p-3.5 rounded-xl bg-[#0d1117] border border-[#30363d] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">Efeitos Sonoros (SFX)</span>
                  <span className="text-xs font-mono font-bold text-emerald-400">{Math.round(sfxVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={sfxVolume}
                  onChange={(e) => setSfxVolume(parseFloat(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              {/* Testes de Sons */}
              <div className="p-3.5 rounded-xl bg-[#0d1117] border border-[#30363d] space-y-2.5">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Testar Efeitos Sonoros
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    onClick={() => soundManager.playClick()}
                    className="p-2 rounded-lg bg-[#21262d] hover:bg-[#30363d] text-slate-300 text-xs font-mono transition"
                  >
                    Clique
                  </button>
                  <button
                    onClick={() => soundManager.playSuccess()}
                    className="p-2 rounded-lg bg-emerald-950/50 hover:bg-emerald-900 text-emerald-300 text-xs font-mono transition"
                  >
                    Sucesso
                  </button>
                  <button
                    onClick={() => soundManager.playWarning()}
                    className="p-2 rounded-lg bg-amber-950/50 hover:bg-amber-900 text-amber-300 text-xs font-mono transition"
                  >
                    Aviso
                  </button>
                  <button
                    onClick={() => soundManager.playAlert()}
                    className="p-2 rounded-lg bg-rose-950/50 hover:bg-rose-900 text-rose-300 text-xs font-mono transition"
                  >
                    Alerta Crítico
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ABA 3: SIMULAÇÃO & VELOCIDADE */}
          {currentTab === 'simulation' && (
            <div className="space-y-4">
              {/* Frequência do Autosave */}
              <div className="p-3.5 rounded-xl bg-[#0d1117] border border-[#30363d] space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-white block">Frequência de Salvamento Automático</span>
                    <span className="text-[10px] text-slate-400">Grava a partida automaticamente em 3 slots rotativos.</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  {[
                    { id: 'every_turn', label: 'Todo Mês' },
                    { id: 'every_3_turns', label: 'A cada 3 Meses' },
                    { id: 'every_6_turns', label: 'A cada 6 Meses' },
                    { id: 'off', label: 'Desativado' },
                  ].map(opt => (
                    <button
                      key={opt.id}
                      onClick={() => {
                        soundManager.playClick();
                        setAutoSaveFrequency(opt.id as any);
                      }}
                      className={`p-2.5 rounded-xl border text-xs font-mono font-semibold transition ${
                        autoSaveFrequency === opt.id
                          ? 'bg-blue-600 text-white border-blue-400 shadow-sm'
                          : 'bg-[#161b22] text-slate-400 hover:text-white border-[#30363d]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Velocidade Padrão do Auto-Play */}
              <div className="p-3.5 rounded-xl bg-[#0d1117] border border-[#30363d] space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-white block">Velocidade da Simulação Contínua</span>
                    <span className="text-[10px] text-slate-400">Tempo de intervalo entre cada virada de mês.</span>
                  </div>
                  <span className="font-mono text-xs font-bold text-blue-400">{simulationSpeed}</span>
                </div>

                <div className="grid grid-cols-4 gap-2 pt-1">
                  {[
                    { id: '1x', label: '1x (3.5s)', desc: 'Normal' },
                    { id: '2x', label: '2x (2.0s)', desc: 'Rápido' },
                    { id: '4x', label: '4x (1.0s)', desc: 'Turbo' },
                    { id: '8x', label: '8x (0.5s)', desc: 'Ultra' },
                  ].map(spd => (
                    <button
                      key={spd.id}
                      onClick={() => {
                        soundManager.playClick();
                        setSimulationSpeed(spd.id as any);
                      }}
                      className={`p-2.5 rounded-xl border text-center transition ${
                        simulationSpeed === spd.id
                          ? 'bg-blue-600 text-white border-blue-400 shadow-sm'
                          : 'bg-[#161b22] text-slate-400 hover:text-white border-[#30363d]'
                      }`}
                    >
                      <span className="font-bold font-mono block text-xs">{spd.id}</span>
                      <span className="text-[9px] opacity-75">{spd.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Pausa em Crises & Guerras */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#0d1117] border border-[#30363d]">
                <div>
                  <span className="font-semibold text-white block">Pausa Automática em Crises e Eleições</span>
                  <span className="text-[10px] text-slate-400">Interrompe a simulação ao surgir um evento geopolítico ou pleito.</span>
                </div>

                <button
                  onClick={() => {
                    soundManager.playClick();
                    setPauseOnCrisis(!pauseOnCrisis);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl font-bold font-mono text-xs transition border ${
                    pauseOnCrisis
                      ? 'bg-emerald-600 text-white border-emerald-400'
                      : 'bg-[#21262d] text-slate-400 border-[#30363d]'
                  }`}
                >
                  {pauseOnCrisis ? 'ATIVADO' : 'DESATIVADO'}
                </button>
              </div>
            </div>
          )}

          {/* ABA 4: ATALHOS DE TECLADO */}
          {currentTab === 'shortcuts' && (
            <div className="space-y-3">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Teclas de Atalho do Simulador Soberano
              </div>

              <div className="space-y-2">
                {[
                  { key: 'Espaço', action: 'Avançar 1 Mês de Simulação' },
                  { key: 'Shift + Espaço', action: 'Iniciar / Pausar Auto-Play Contínuo' },
                  { key: 'Ctrl + S / F5', action: 'Salvar Rápido (Quicksave)' },
                  { key: 'F9', action: 'Carregar Quicksave Anterior' },
                  { key: 'Tecla A', action: 'Abrir / Fechar Central de Alertas e Prazos' },
                  { key: 'Tecla S', action: 'Abrir / Fechar Configurações' },
                  { key: '1, 2, 3, 4, 5', action: 'Definir Nível DEFCON do País' },
                  { key: 'Teclas 1 a 8', action: 'Trocar de Painel (Mapa, Gabinete, Economia, etc.)' },
                  { key: 'Esc', action: 'Fechar Modais e Janelas Ativas' },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-[#0d1117] border border-[#30363d]"
                  >
                    <span className="text-slate-300 text-xs">{item.action}</span>
                    <kbd className="px-2 py-1 rounded-md bg-[#21262d] text-blue-300 font-mono text-[11px] font-bold border border-[#30363d] shadow-sm">
                      {item.key}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ABA 5: PARTIDA ATUAL & RESET */}
          {currentTab === 'info' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#0d1117] border border-[#30363d] space-y-3">
                <div className="flex items-center gap-3">
                  <Flag countryId={player?.id || 'BRA'} countryName={player?.name || 'Brasil'} size="lg" />
                  <div>
                    <h3 className="text-base font-bold text-white">{player?.name}</h3>
                    <p className="text-xs text-slate-400 font-mono">
                      Líder: {player?.leaderName} • Regime: {player?.regimeType}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[#30363d] text-center font-mono">
                  <div className="p-2 rounded-lg bg-[#161b22] border border-[#30363d]">
                    <div className="text-[9px] text-slate-400 uppercase">Dificuldade</div>
                    <div className="font-bold text-white">{state.difficulty}</div>
                  </div>

                  <div className="p-2 rounded-lg bg-[#161b22] border border-[#30363d]">
                    <div className="text-[9px] text-slate-400 uppercase">Turno Atual</div>
                    <div className="font-bold text-blue-400">#{state.turnCount}</div>
                  </div>

                  <div className="p-2 rounded-lg bg-[#161b22] border border-[#30363d]">
                    <div className="text-[9px] text-slate-400 uppercase">Calendário</div>
                    <div className="font-bold text-slate-200">{getMonthName(state.gameDate.month)} {state.gameDate.year}</div>
                  </div>

                  <div className="p-2 rounded-lg bg-[#161b22] border border-[#30363d]">
                    <div className="text-[9px] text-slate-400 uppercase">Aprovação</div>
                    <div className="font-bold text-emerald-400">{player?.approvalRating}%</div>
                  </div>
                </div>
              </div>

              {/* Botão de Reset Completo */}
              <div className="pt-2 border-t border-[#30363d]">
                <button
                  onClick={() => {
                    if (window.confirm('Tem certeza que deseja abandonar a partida atual e voltar à seleção de país?')) {
                      resetGame();
                      onClose();
                    }
                  }}
                  className="w-full py-3 rounded-xl bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-500/30 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition active:scale-95 shadow-lg"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>ABANDONAR PARTIDA & REINICIAR</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

