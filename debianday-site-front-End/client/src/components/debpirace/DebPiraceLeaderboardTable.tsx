import React from 'react';
import { Trophy, Layers, CheckCircle2 } from 'lucide-react';
import { DebPiraceParticipant, DebPiraceTrackStatus } from '@/data/debpiraceData';

interface DebPiraceLeaderboardTableProps {
  participants: DebPiraceParticipant[];
  tracks: DebPiraceTrackStatus[];
  maxScore: number;
  isCodenamesHidden: boolean;
}

export const DebPiraceLeaderboardTable: React.FC<DebPiraceLeaderboardTableProps> = ({
  participants,
  tracks,
  maxScore,
  isCodenamesHidden,
}) => {
  return (
    <section className="py-6 max-w-5xl mx-auto px-4 z-10 relative">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Table 1: TOP 10 GERAL */}
        <div className="debpirace-glass p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-base font-extrabold text-[#f1eefb] flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[#ff3d81]" />
                <span>TOP 10 GERAL</span>
              </h2>
              <span className="text-xs text-[#9d92c2] font-mono">
                {participants.length} participantes
              </span>
            </div>
            <span className="block text-xs text-[#9d92c2] mb-4">
              Atualização em tempo real conforme envio das flags.
            </span>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#2c2247] text-[11px] uppercase font-bold text-[#9d92c2] tracking-wider">
                    <th className="py-2.5 px-2 w-8">#</th>
                    <th className="py-2.5 px-2">Codinome</th>
                    <th className="py-2.5 px-2 hidden sm:table-cell">Progresso</th>
                    <th className="py-2.5 px-2 text-right">Pts</th>
                    <th className="py-2.5 px-2 text-right font-mono">Tempo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs">
                  {participants.map((p) => {
                    const percentage = maxScore > 0 ? Math.min(100, Math.round((p.score / maxScore) * 100)) : 0;

                    let rankColor = 'text-[#9d92c2]';
                    if (p.rank === 1) rankColor = 'text-[#ffcf6b] font-black';
                    if (p.rank === 2) rankColor = 'text-[#d7dbe8] font-bold';
                    if (p.rank === 3) rankColor = 'text-[#e0a370] font-bold';

                    return (
                      <tr key={p.id} className="hover:bg-white/5 transition-colors">
                        {/* Rank */}
                        <td className={`py-3 px-2 ${rankColor}`}>
                          {p.rank}
                        </td>

                        {/* Codename & Avatar */}
                        <td className="py-3 px-2">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-md bg-gradient-to-br from-[#ff3d81] to-[#8a63ff] flex items-center justify-center text-[10px] font-black text-[#160f28]">
                              {p.codename.charAt(0).toUpperCase()}
                            </span>
                            <div className="min-w-0">
                              <span
                                className={`font-mono font-bold text-[#f1eefb] block truncate ${
                                  isCodenamesHidden ? 'debpirace-masked' : ''
                                }`}
                              >
                                {isCodenamesHidden ? '••••••••' : p.codename}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Progress Bar */}
                        <td className="py-3 px-2 hidden sm:table-cell w-28">
                          <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden border border-[#2c2247]">
                            <div
                              className="h-full bg-gradient-to-r from-[#ff3d81] to-[#b394ff] rounded-full"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </td>

                        {/* Score */}
                        <td className="py-3 px-2 text-right font-bold text-[#ff3d81]">
                          {p.score}
                        </td>

                        {/* Time */}
                        <td className="py-3 px-2 text-right font-mono text-[#7eebff]">
                          {p.time}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Table 2: STATUS DAS TRILHAS / DESAFIOS */}
        <div className="debpirace-glass p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-base font-extrabold text-[#f1eefb] flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#7eebff]" />
                <span>STATUS DAS TRILHAS / DESAFIOS</span>
              </h2>
            </div>
            <span className="block text-xs text-[#9d92c2] mb-4">
              Progresso do ambiente de desafios no terminal.
            </span>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#2c2247] text-[11px] uppercase font-bold text-[#9d92c2] tracking-wider">
                    <th className="py-2.5 px-2">Trilha</th>
                    <th className="py-2.5 px-2 text-center">Resolvidos</th>
                    <th className="py-2.5 px-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs">
                  {tracks.map((track) => {
                    return (
                      <tr key={track.id} className="hover:bg-white/5 transition-colors">
                        <td className="py-3 px-2 font-bold text-[#f1eefb]">
                          {track.name}
                        </td>
                        <td className="py-3 px-2 text-center font-mono">
                          <span className="inline-flex items-center gap-1 text-[#5be8a8]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {track.completedCount} / {track.totalChallenges}
                          </span>
                        </td>
                        <td className="py-3 px-2 text-right">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              track.status === 'Concluída'
                                ? 'bg-[#5be8a8]/20 text-[#5be8a8] border border-[#5be8a8]/30'
                                : track.status === 'Ativa'
                                ? 'bg-[#ff3d81]/20 text-[#ff3d81] border border-[#ff3d81]/30'
                                : 'bg-white/10 text-[#9d92c2] border border-white/20'
                            }`}
                          >
                            {track.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
