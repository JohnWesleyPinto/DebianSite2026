import React from 'react';
import { Lock } from 'lucide-react';
import { DebPiraceParticipant } from '@/data/debpiraceData';

interface DebPiracePodiumProps {
  topParticipants: DebPiraceParticipant[];
  isCodenamesHidden: boolean;
}

export const DebPiracePodium: React.FC<DebPiracePodiumProps> = ({
  topParticipants,
  isCodenamesHidden,
}) => {
  if (!topParticipants || topParticipants.length === 0) return null;

  const first = topParticipants.find((p) => p.rank === 1);
  const second = topParticipants.find((p) => p.rank === 2);
  const third = topParticipants.find((p) => p.rank === 3);

  // Ordered for podium presentation: [2nd, 1st, 3rd]
  const podiumOrder = [
    {
      participant: second,
      rank: 2,
      label: '2º Lugar',
      cardClass: 'rank-2',
      medalClass: 'rank-2',
      heightClass: 'md:min-h-[220px]',
    },
    {
      participant: first,
      rank: 1,
      label: '1º Lugar',
      cardClass: 'rank-1 scale-105 z-10',
      medalClass: 'rank-1',
      heightClass: 'md:min-h-[260px]',
    },
    {
      participant: third,
      rank: 3,
      label: '3º Lugar',
      cardClass: 'rank-3',
      medalClass: 'rank-3',
      heightClass: 'md:min-h-[200px]',
    },
  ];

  return (
    <section className="py-6 max-w-5xl mx-auto px-4 z-10 relative">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        {podiumOrder.map(({ participant, rank, cardClass, medalClass, heightClass }) => {
          if (!participant) return null;

          return (
            <div
              key={participant.id}
              className={`debpirace-glass debpirace-podium-card ${cardClass} ${heightClass} flex flex-col justify-between items-center`}
            >
              {/* Lock Indicator when codenames hidden */}
              {isCodenamesHidden && (
                <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/40 backdrop-blur-sm rounded-[18px]">
                  <Lock className="w-6 h-6 text-[#ffcf6b] animate-pulse" />
                </div>
              )}

              {/* Medal Circle */}
              <div className={`debpirace-medal ${medalClass}`}>
                {rank}
              </div>

              {/* Participant Codename & Name */}
              <div className="text-center w-full my-2">
                <div
                  className={`font-black font-mono text-base md:text-lg text-[#f1eefb] truncate transition-all ${
                    isCodenamesHidden ? 'debpirace-masked' : ''
                  }`}
                >
                  {isCodenamesHidden ? '••••••••' : participant.codename}
                </div>
                <div
                  className={`text-xs text-[#9d92c2] truncate ${
                    isCodenamesHidden ? 'debpirace-masked' : ''
                  }`}
                >
                  {isCodenamesHidden ? 'Desconhecido' : participant.name}
                </div>
              </div>

              {/* Score Points & Time */}
              <div className="w-full text-center mt-2 pt-2 border-t border-[#2c2247]">
                <div className="text-xl md:text-2xl font-black text-[#ff3d81]">
                  {participant.score} <small className="text-xs font-semibold text-[#9d92c2]">pts</small>
                </div>
                <div className="text-xs font-mono text-[#7eebff] mt-0.5">
                  ⏱️ {participant.time}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
