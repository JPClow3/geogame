import React, { useRef } from 'react';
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
  Info 
} from 'lucide-react';

import { soundManager } from '../../utils/audio';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { 
    state, 
    isAudioMuted, 
    toggleAudioMute, 
    saveGame, 
    loadGame, 
    exportGameSave, 
    importGameSave, 
    resetGame, 
    hasSavedGameSlot 
  } = useGame();

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    soundManager.playClick();
    const success = await importGameSave(file);
    if (success) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="bg-[#161b22] border border-[#30363d] rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col">
        {/* Header do Modal */}
        <div className="p-4 bg-[#0d1117] border-b border-[#30363d] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-sans">
                Configurações da Simulação & Gerenciador de Saves
              </h2>
              <span className="text-[10px] text-slate-400 font-mono">Realpolitik: World Order 2026 • v2.0 Soberano</span>
            </div>
          </div>

          <button
            onClick={() => { soundManager.playClick(); onClose(); }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#21262d] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Conteúdo de Configurações */}
        <div className="p-5 space-y-5 text-xs overflow-y-auto max-h-[70vh] custom-scrollbar">
          {/* Seção 1: Áudio & Efeitos Sonoros */}
          <div className="space-y-2.5">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Áudio & Microinterações
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-[#0d1117] border border-[#30363d]">
              <div className="flex items-center gap-2.5">
                {isAudioMuted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-blue-400" />}
                <div>
                  <span className="font-semibold text-white block">Efeitos Sonoros & Notificações</span>
                  <span className="text-[10px] text-slate-400">Sons de cliques, viradas de mês, alertas de guerra e decretos.</span>
                </div>
              </div>

              <button
                onClick={toggleAudioMute}
                className={`px-3 py-1.5 rounded-lg font-bold font-mono text-xs transition border ${
                  isAudioMuted
                    ? 'bg-[#21262d] text-slate-400 border-[#30363d]'
                    : 'bg-blue-600 text-white border-blue-400 shadow-sm'
                }`}
              >
                {isAudioMuted ? 'MUDO' : 'LIGADO'}
              </button>
            </div>
          </div>

          {/* Seção 2: Gerenciador de Arquivos de Save (JSON Export/Import) */}
          <div className="space-y-2.5">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
              <span>Exportação & Importação de Arquivos (.json)</span>
              <span className="text-blue-400 font-mono">Portabilidade Total</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {/* Exportar */}
              <button
                onClick={() => { soundManager.playClick(); exportGameSave(); }}
                className="p-3 rounded-xl bg-[#0d1117] hover:bg-[#21262d] border border-[#30363d] text-left transition flex flex-col justify-between group"
              >
                <div className="flex items-center justify-between text-blue-400 mb-1.5">
                  <Download className="w-4 h-4 group-hover:scale-110 transition" />
                  <span className="text-[9px] font-mono font-bold uppercase bg-blue-950/60 px-1.5 py-0.5 rounded border border-blue-500/30">Download</span>
                </div>
                <div>
                  <span className="font-bold text-white block">Exportar Save JSON</span>
                  <span className="text-[10px] text-slate-400">Baixar arquivo de partida para backup ou compartilhamento.</span>
                </div>
              </button>

              {/* Importar */}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-3 rounded-xl bg-[#0d1117] hover:bg-[#21262d] border border-[#30363d] text-left transition flex flex-col justify-between group"
              >
                <div className="flex items-center justify-between text-emerald-400 mb-1.5">
                  <Upload className="w-4 h-4 group-hover:scale-110 transition" />
                  <span className="text-[9px] font-mono font-bold uppercase bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-500/30">Upload</span>
                </div>
                <div>
                  <span className="font-bold text-white block">Importar Save JSON</span>
                  <span className="text-[10px] text-slate-400">Carregar arquivo .json do seu computador.</span>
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
          </div>

          {/* Seção 3: Armazenamento Local no Navegador (LocalStorage) */}
          <div className="space-y-2.5">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Armazenamento Rápido no Navegador
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => { soundManager.playClick(); saveGame(); }}
                className="p-3 rounded-xl bg-[#0d1117] hover:bg-[#21262d] border border-[#30363d] text-left transition flex items-center gap-2.5"
              >
                <Save className="w-4 h-4 text-blue-400 shrink-0" />
                <div>
                  <span className="font-bold text-white block">Salvar Partida</span>
                  <span className="text-[10px] text-slate-400">Gravar no slot do navegador</span>
                </div>
              </button>

              <button
                onClick={() => {
                  soundManager.playClick();
                  if (loadGame()) onClose();
                }}
                disabled={!hasSavedGameSlot}
                className={`p-3 rounded-xl border text-left transition flex items-center gap-2.5 ${
                  hasSavedGameSlot
                    ? 'bg-[#0d1117] hover:bg-[#21262d] border-[#30363d]'
                    : 'bg-[#0d1117]/50 border-transparent opacity-40 cursor-not-allowed'
                }`}
              >
                <FolderOpen className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <span className="font-bold text-white block">Carregar Save</span>
                  <span className="text-[10px] text-slate-400">Restaurar último slot</span>
                </div>
              </button>
            </div>
          </div>

          {/* Seção 4: Informações do Cenário Atual */}
          <div className="p-3.5 rounded-xl bg-[#0d1117] border border-[#30363d] space-y-1.5">
            <div className="flex items-center gap-1.5 text-slate-300 font-bold text-[11px]">
              <Info className="w-3.5 h-3.5 text-blue-400" />
              <span>Cenário & Dificuldade em Execução</span>
            </div>
            <div className="text-[11px] text-slate-400 font-mono">
              Dificuldade: <strong className="text-white">{state.difficulty}</strong> • Turno: <strong className="text-blue-400">#{state.turnCount}</strong> ({state.gameDate.month}/{state.gameDate.year})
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
              className="w-full py-2.5 rounded-xl bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-500/30 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition active:scale-95"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>ABANDONAR PARTIDA & REINICIAR</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
