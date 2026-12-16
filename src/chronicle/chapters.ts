export const memories = [
  {
    id: 'escola', period: 'Por volta de 2022', label: 'A escola', tape: '2º ano',
    heading: 'Tudo começou', accent: 'na escola.',
    story: 'Nós quatro nos conhecemos no segundo ano do ensino médio. A amizade que começou naquela sala de aula já dura cerca de quatro anos.',
    scene: 'Quatro amigos com mochilas em frente à escola no fim da tarde.',
  },
  {
    id: 'caminhos', period: 'Depois da escola', label: 'A profissão', tape: 'Novos rumos',
    heading: 'Caminhos', accent: 'cruzados.',
    story: 'Uns seguiram juntos para a faculdade. Outros viraram colegas de trabalho. Ninguém ficou sozinho e os quatro escolheram a mesma profissão.',
    scene: 'Caminhos pela cidade entre a faculdade e o trabalho.',
  },
  {
    id: 'hackathon', period: '2026', label: 'O hackathon', tape: 'Hackathon',
    heading: 'Vitória no', accent: 'hackathon.',
    story: 'Em 2026, vencemos um hackathon. A vitória nos deu o impulso para levar a parceria adiante. Foi quando decidimos fundar a Equipiada.',
    scene: 'Troféu da vitória no hackathon em meio a uma chuva de confetes.',
  },
  {
    id: 'estudio', period: 'Hoje', label: 'O estúdio', tape: 'Equipiada',
    heading: 'Somos a', accent: 'Equipiada.',
    story: 'Hoje somos um estúdio independente de quatro amigos. Juntamos arte, código e som para criar jogos e experiências interativas para a web.',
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

