export interface DebPiraceParticipant {
  id: string;
  rank: number;
  name: string;
  codename: string;
  avatar?: string;
  score: number;
  solvedCount: number;
  time: string;
  track: string;
}

export interface DebPiraceTrackStatus {
  id: string;
  name: string;
  totalChallenges: number;
  completedCount: number;
  status: 'Ativa' | 'Concluída' | 'Em Breve';
  color: string;
}

export interface DebPiraceRule {
  id: string;
  title: string;
  description: string;
  icon?: string;
}

export interface DebPiraceEventInfo {
  title: string;
  subtitle: string;
  edition: string;
  status: 'LIVE' | 'PAUSED' | 'COMPLETED';
  statusText: string;
  lastUpdated: string;
  totalParticipants: number;
  totalChallenges: number;
  totalPointsAwarded: number;
}

export const debpiraceCategories = [
  'Todos',
  'Geral',
  'SysAdmin',
  'Security',
  'Relâmpago',
] as const;

export type DebPiraceCategory = (typeof debpiraceCategories)[number];

export const debpiraceEventInfo: DebPiraceEventInfo = {
  title: 'DEBPIRACE',
  subtitle: '10 cards. 5 minutos. Só o terminal. Descubra os campeões das trilhas.',
  edition: 'DEBIAN DAY JOÃO PESSOA 2026 · EDIÇÃO #23',
  status: 'LIVE',
  statusText: 'AO VIVO · ARENA CTF',
  lastUpdated: '13/08/2026 - 16:45:00',
  totalParticipants: 48,
  totalChallenges: 10,
  totalPointsAwarded: 14550,
};

// ============================================================================
// LISTA DE PARTICIPANTES (FÁCIL DE EDITAR EM TEMPO REAL DURANTE O EVENTO)
// ============================================================================
export const debpiraceParticipants: DebPiraceParticipant[] = [
  {
    id: '1',
    rank: 1,
    name: 'Gabriel Silva',
    codename: 'root_pirate',
    score: 2450,
    solvedCount: 10,
    time: '03:42',
    track: 'Geral',
  },
  {
    id: '2',
    rank: 2,
    name: 'Ana Costa',
    codename: 'cypher_queen',
    score: 2100,
    solvedCount: 9,
    time: '04:15',
    track: 'Security',
  },
  {
    id: '3',
    rank: 3,
    name: 'Lucas Oliveira',
    codename: 'debian_master',
    score: 1950,
    solvedCount: 8,
    time: '04:30',
    track: 'SysAdmin',
  },
  {
    id: '4',
    rank: 4,
    name: 'Beatriz Santos',
    codename: 'penguin_hunter',
    score: 1600,
    solvedCount: 7,
    time: '04:45',
    track: 'Geral',
  },
  {
    id: '5',
    rank: 5,
    name: 'Mateus Lima',
    codename: 'terminal_junkie',
    score: 1450,
    solvedCount: 6,
    time: '04:50',
    track: 'SysAdmin',
  },
  {
    id: '6',
    rank: 6,
    name: 'Juliana Rocha',
    codename: 'code_sailor',
    score: 1200,
    solvedCount: 5,
    time: '04:55',
    track: 'Relâmpago',
  },
  {
    id: '7',
    rank: 7,
    name: 'Fernando Ferreira',
    codename: 'sudo_wizard',
    score: 1050,
    solvedCount: 5,
    time: '04:58',
    track: 'Security',
  },
  {
    id: '8',
    rank: 8,
    name: 'Camila Almeida',
    codename: 'shell_ninja',
    score: 900,
    solvedCount: 4,
    time: '04:59',
    track: 'Relâmpago',
  },
  {
    id: '9',
    rank: 9,
    name: 'Rafael Gomes',
    codename: 'package_pirate',
    score: 750,
    solvedCount: 3,
    time: '05:00',
    track: 'Geral',
  },
  {
    id: '10',
    rank: 10,
    name: 'Isadora Garcez',
    codename: 'git_viking',
    score: 600,
    solvedCount: 2,
    time: '05:00',
    track: 'SysAdmin',
  },
];

export const debpiraceTracks: DebPiraceTrackStatus[] = [
  {
    id: '1',
    name: 'Trilha 01 · Fundamentos Debian & Shell',
    totalChallenges: 10,
    completedCount: 10,
    status: 'Concluída',
    color: '#ff3d81',
  },
  {
    id: '2',
    name: 'Trilha 02 · SysAdmin & Permissões',
    totalChallenges: 10,
    completedCount: 8,
    status: 'Ativa',
    color: '#b394ff',
  },
  {
    id: '3',
    name: 'Trilha 03 · Segurança e Redes (CTF)',
    totalChallenges: 10,
    completedCount: 6,
    status: 'Ativa',
    color: '#7eebff',
  },
  {
    id: '4',
    name: 'Trilha 04 · Desafio Relâmpago Final',
    totalChallenges: 5,
    completedCount: 2,
    status: 'Em Breve',
    color: '#ffcf6b',
  },
];

export const debpiraceRules: DebPiraceRule[] = [
  {
    id: '1',
    title: '⏱️ Tempo Limite',
    description: 'Cada competidor tem exatamente 5 minutos por card para resolver o desafio proposto via terminal.',
  },
  {
    id: '2',
    title: '💻 Apenas Terminal',
    description: 'Não é permitido o uso de interface gráfica (GUI). Todas as soluções devem ser executadas via bash/sh.',
  },
  {
    id: '3',
    title: '🚩 Submissão de Flags',
    description: 'As flags capturadas devem ser enviadas no formato debian{sua_flag_aqui} para contagem automática.',
  },
  {
    id: '4',
    title: '🏆 Critério de Desempate',
    description: 'Em caso de igualdade de pontos, o menor tempo total acumulado define a melhor colocação no pódio.',
  },
];
