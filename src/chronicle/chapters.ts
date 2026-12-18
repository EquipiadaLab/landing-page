// Cada linha de story vira um parágrafo. Os comentários indicam as cenas
// provisórias para trocar pelas lembranças reais da equipe.
export const memories = [
  {
    id: 'escola', period: 'Por volta de 2022', label: 'A escola', tape: '2º ano',
    heading: 'Tudo começou', accent: 'na escola.',
    story: [
      // Provisório — o assunto das conversas no intervalo.
      'Nós quatro nos conhecemos no segundo ano do ensino médio. A amizade começou nos intervalos, entre conversas sobre os jogos que a gente queria fazer.',
      // Provisório — a fase no papel reaparece nos capítulos 2 e 4.
      'Um de nós desenhou uma fase no verso de uma prova. O segundo tentou chegar à saída com a ponta do lápis. O terceiro achou um atalho. O quarto pegou a borracha e apagou o atalho.',
    ],
    scene: 'Quatro amigos com mochilas em frente à escola no fim da tarde.',
  },
  {
    id: 'caminhos', period: 'Depois da escola', label: 'A profissão', tape: 'Novos rumos',
    heading: 'Caminhos', accent: 'cruzados.',
    story: [
      'Depois da escola, alguns de nós seguiram juntos para a faculdade. Outros viraram colegas de trabalho. Ninguém ficou sozinho e os quatro escolheram a mesma profissão.',
      // Provisório — o primeiro protótipo em grupo.
      'Uma noite, alguém mandou no grupo uma foto daquela prova. Passamos o sábado em chamada e, no domingo, já dava para jogar a fase no computador. O atalho estava de volta.',
    ],
    scene: 'Caminhos pela cidade entre a faculdade e o trabalho.',
  },
  {
    id: 'hackathon', period: '2026', label: 'O hackathon', tape: 'Hackathon',
    heading: 'Vitória no', accent: 'hackathon.',
    story: [
      // Provisório — o ensaio, os slides e a demonstração.
      'Em 2026, nós quatro entramos em um hackathon. No primeiro ensaio da apresentação, o tempo acabou antes de abrirmos o protótipo. Cortamos metade dos slides e começamos pela demonstração.',
      // Provisório — a conversa na volta. A vitória e a fundação são reais.
      'Vencemos o hackathon. No caminho de volta, já estávamos discutindo o próximo projeto. E se a gente reservasse uma noite por semana para criar juntos?',
    ],
    scene: 'Troféu da vitória no hackathon em meio a uma chuva de confetes.',
  },
  {
    id: 'estudio', period: 'Hoje', label: 'O estúdio', tape: 'Equipiada',
    heading: 'Somos a', accent: 'Equipiada.',
    story: [
      'A vitória nos deu o impulso para fundar a Equipiada. Hoje, cerca de quatro anos depois de nos conhecermos, somos um estúdio independente de jogos e experiências interativas.',
      // Provisório — a rodada de testes e a referência à primeira fase.
      'Ao testar o voo da nave em H.E.R.M.E.S., passamos o teclado de mão em mão, como fazíamos com o lápis. Ainda gostamos de ver quem encontra um atalho. Hoje, a borracha fica na gaveta.',
    ],
    scene: 'O mascote da Equipiada e os instrumentos de criação do estúdio.',
  },
]

export function chapterFromHash(hash: string) {
  return Math.max(0, memories.findIndex(m => '#' + m.id === hash))
}

export function visitChapter(prior: number, chapter: number) {
  const all = (1 << memories.length) - 1
  const known = Number.isSafeInteger(prior) && prior > 0 ? prior & all : 0
  const seen = known | (1 << chapter)
  return { seen, complete: seen === all }
}

