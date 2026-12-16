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
    earned: 'Você ativou o modo rockstar. Cinco toques na marca ligam e desligam os óculos.',
  },
  sprint: {
    bit: 8, title: 'Corrida contra o tempo', target: 'inicio',
    clue: 'Sobreviva aos 30 segundos de Fuga do prazo.',
    earned: 'Você chegou ao fim da pista. Nenhum prazo foi prorrogado.',
  },
  memory: {
    bit: 16, title: 'Lembrança total', target: 'laboratorio',
    clue: 'Encontre os seis pares de Memória RAM para revelar uma imagem.',
    earned: 'Você montou o mosaico escondido nas doze cartas.',
  },
  beat: {
    bit: 32, title: 'De volta ao ritmo', target: 'laboratorio',
    clue: 'Em Frequência, toque a 88. A unidade de medida mudou.',
    earned: 'Aos 88 bpm, você sintonizou a faixa perdida de 1985.',
  },
  orbit: {
    bit: 64, title: 'A resposta é 42', target: 'laboratorio',
    clue: 'Toque três vezes no centro de Órbita ou use Enter na figura.',
    earned: 'Você encontrou a resposta. Agora só falta a pergunta.',
  },
  squad: {
    bit: 128, title: 'Quarteto fantástico', target: 'equipe',
    clue: 'Passe pelos quatro perfis da equipe para reunir o elenco.',
    earned: 'Você liberou a foto coletiva na seção da equipe.',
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
