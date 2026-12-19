// Keep the bits stable. The original three secrets are already in visitors' saves.
export const awards = {
  arcade: {
    bit: 1, title: 'Fuga do prazo', target: 'inicio',
    clue: 'O aviso ao lado do mascote é só uma sugestão.',
    earned: 'Você encontrou o jogo escondido na abertura.',
  },
  hearts: {
    bit: 2, title: 'Sem coração', target: 'inicio',
    clue: 'Quantas vidas sobram se você gastar as três?',
    earned: 'Você gastou as três vidas. O seguro cobriu tudo.',
  },
  shades: {
    bit: 4, title: 'Óculos escuros', target: 'inicio',
    clue: 'Toque cinco vezes na marca do topo. Ou tente o código clássico.',
    earned: 'Você liberou o modo Rockstar. Toque cinco vezes na marca para mudar de palco e ouça o riff na abertura.',
  },
  sprint: {
    bit: 8, title: 'Corrida contra o tempo', target: 'inicio',
    clue: 'Sobreviva aos 30 segundos de Fuga do prazo.',
    earned: 'Você chegou ao fim da pista. Nenhum prazo foi prorrogado.',
  },
  memory: {
    bit: 16, title: 'Lembrança total', target: 'equipe',
    clue: 'A memória da equipe está nas entrelinhas de uma foto. Encontre os seis pares.',
    earned: 'Você montou o mosaico escondido nas doze cartas.',
  },
  // Bits 32 and 64 belonged to retired challenges. Keep them out of the save mask.
  circuit: {
    bit: 1024, title: 'Assistência técnica', target: 'estudio',
    clue: 'O portátil está sem carga. Procure um raio por perto e ligue as três placas.',
    earned: 'Três placas ligadas. O portátil voltou à vida.',
  },
  airmail: {
    bit: 2048, title: 'Aviso de recebimento', target: 'contato',
    clue: 'O canto da carta de contato esconde uma rota aérea. Faça as três entregas.',
    earned: 'As três cartas chegaram ao destino por correio aéreo.',
  },
  squad: {
    bit: 128, title: 'Elenco completo', target: 'equipe',
    clue: 'Conheça todos os perfis da Interactive e da Family na mesma visita para revelar a foto da turma.',
    earned: 'Você reuniu a turma toda em uma foto.',
  },
  timeline: {
    bit: 256, title: 'Versão do diretor', target: 'timeline',
    clue: 'Visite os quatro capítulos da linha do tempo.',
    earned: 'Você percorreu nossa história da escola até hoje.',
  },
  rewind: {
    bit: 512, title: 'Seja gentil, rebobine', target: 'timeline',
    clue: 'Na linha do tempo, procure um jeito de voltar a fita.',
    earned: 'Você deixou a fita no começo para a próxima pessoa.',
  },
} as const

export type Award = keyof typeof awards
export const ids = Object.keys(awards) as Award[]
const mask = ids.reduce((bits, id) => bits | awards[id].bit, 0)

export function readProgress(value: number) {
  return Number.isSafeInteger(value) && value > 0 ? value & mask : 0
}
export function has(progress: number, id: Award) {
  return Boolean(progress & awards[id].bit)
}
export function count(progress: number) {
  return ids.filter(id => has(progress, id)).length
}
