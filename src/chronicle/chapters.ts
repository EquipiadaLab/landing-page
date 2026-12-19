import type { Illustration } from './Scenes'

export interface AlbumPhoto {
  src: string
  caption: string
  alt?: string
  illustration?: Illustration
}

interface Moment {
  date: string
  title: string
  story: string[]
  photos: AlbumPhoto[]
}

export interface Chapter {
  id: string
  period: string
  label: string
  tape: string
  heading: string
  accent: string
  intro: string
  channel: Illustration
  scene: string
  moments: Moment[]
}

// Provisório — os anos de escola são aproximados. Os episódios, diálogos e
// legendas abaixo são rascunhos para substituir pelas lembranças do grupo.
// Para usar uma foto, preencha src com './historia/nome.webp' e acrescente alt.
export const memories: Chapter[] = [
  {
    id: 'escola', period: '2022 – 2023', label: 'A escola', tape: '2º ano',
    heading: 'Tudo começou', accent: 'na escola.',
    intro: 'Nós nos conhecemos no segundo ano do ensino médio. A primeira fase que criamos juntos coube no verso de uma prova.',
    channel: 'school',
    scene: 'Uma turma de amigos com mochilas em frente à escola no fim da tarde.',
    moments: [
      {
        date: '2022 · Segundo ano',
        title: 'A mesa do fundo',
        story: [
          'No começo, a gente só se conhecia de vista. Tinha gente que sentava perto da janela, gente que chegava em cima do sinal e alguém que sempre carregava uma extensão na mochila. Foi por causa de uma tomada que a turma acabou na mesma mesa, no fundo da sala de informática.',
          'O trabalho daquele dia ficou pronto cedo. Sobrou tempo para uma discussão sobre qual era a fase mais difícil de um jogo que todos conheciam. No intervalo seguinte, a gente ainda estava discutindo. Quando percebemos, já guardávamos lugar uns para os outros na cantina.',
        ],
        photos: [
          { src: '', caption: 'A turma depois da aula', illustration: 'school' },
          { src: '', caption: 'A mesa do fundo' },
          { src: '', caption: 'Hora do intervalo' },
        ],
      },
      {
        date: '2023 · Último ano',
        title: 'Uma fase a lápis',
        story: [
          'Um dia, enquanto esperávamos a correção de uma prova, um de nós desenhou um labirinto no verso da folha. Quem recebia o papel precisava chegar à saída sem levantar o lápis. Cada pessoa podia acrescentar uma regra antes de passar a vez.',
          'O terceiro a jogar descobriu que dava para sair pela margem. O quarto pegou a borracha e fechou o atalho. A reclamação foi tão grande que desenhamos duas saídas, uma para quem seguisse o caminho e outra para quem soubesse onde procurar. No último dia de aula, tiramos uma foto da folha antes de guardar os cadernos.',
        ],
        photos: [
          { src: '', caption: 'O mapa no verso da prova', illustration: 'paper' },
          { src: '', caption: 'Teste no pátio' },
          { src: '', caption: 'Último dia de aula' },
        ],
      },
    ],
  },
  {
    id: 'caminhos', period: '2024 – 2025', label: 'A profissão', tape: 'Novos rumos',
    heading: 'Caminhos', accent: 'cruzados.',
    intro: 'A turma se dividiu entre faculdades e trabalho. Ninguém seguiu sozinho e, por caminhos diferentes, todos escolheram a mesma profissão.',
    channel: 'city',
    scene: 'Caminhos pela cidade entre a faculdade e o trabalho.',
    moments: [
      {
        date: '2024 · Depois da escola',
        title: 'Horários cruzados',
        story: [
          'Em fevereiro, alguém mandou uma foto do horário das aulas no grupo. Vieram fotos de outras turmas e até uma escala de trabalho. Pela primeira vez em dois anos, era difícil encontrar uma tarde livre em comum.',
          'Mesmo assim, a gente continuou se encontrando em pequenos grupos. Alguns foram juntos para a faculdade, outros passaram a dividir o trajeto até o trabalho. Sempre tinha alguém por perto para revisar um código, emprestar o carregador ou esperar o ônibus junto. Aos poucos, os assuntos das aulas e do expediente foram ficando parecidos. Todos nós tínhamos escolhido desenvolver software.',
        ],
        photos: [
          { src: '', caption: 'O reencontro de sábado', illustration: 'city' },
          { src: '', caption: 'Entre duas aulas' },
          { src: '', caption: 'Depois do trabalho' },
        ],
      },
      {
        date: '2025 · Fins de semana',
        title: 'O atalho voltou',
        story: [
          'Procurando uma foto da formatura, alguém encontrou o labirinto da prova e mandou no grupo. “Quanto tempo levaria para fazer isso rodar?” A primeira estimativa foi de duas horas. Na manhã de domingo, ainda estávamos em chamada, discutindo o tamanho da porta.',
          'Enquanto dois cuidavam das colisões e dos controles, os outros gravavam sons e desenhavam as paredes. À noite, passamos o link para uma amiga da escola. Ela andou até a borda da tela e atravessou o cenário em poucos segundos. A gente tinha esquecido de fechar a margem. Desta vez, deixamos como estava.',
        ],
        photos: [
          { src: '', caption: 'A primeira versão jogável', illustration: 'prototype' },
          { src: '', caption: 'Domingo em chamada' },
          { src: '', caption: 'O teste da margem' },
        ],
      },
    ],
  },
  {
    id: 'hackathon', period: '2026', label: 'O hackathon', tape: 'Hackathon',
    heading: 'Vitória no', accent: 'hackathon.',
    intro: 'No hackathon da BBTS, tivemos 24 horas para criar o Pent.IA. Foi a primeira vez que saímos de uma apresentação pensando no futuro da equipe.',
    channel: 'win',
    scene: 'Troféu da vitória no hackathon em meio a uma chuva de confetes.',
    moments: [
      {
        date: '2026 · Hackathon da BBTS',
        title: '24 horas no relógio',
        story: [
          'Quando abrimos as inscrições, um campo do formulário nos fez parar. Precisávamos de um nome para a equipe. Depois de uma lista que é melhor deixar no histórico do grupo, digitamos Equipiada. O nome cabia no crachá e todo mundo respondeu quando chamaram.',
          'Nosso desafio era tornar uma avaliação de segurança web mais fácil de acompanhar. Espalhamos papéis sobre a mesa, cada um com uma decisão que a pessoa teria de tomar. Vistos de cima, pareciam peças em um tabuleiro. Assim nasceu o Pent.IA. A inteligência artificial sugere um lance, a pessoa decide se autoriza e a partida pode ser revista depois.',
        ],
        photos: [
          { src: '', caption: 'Nossa bancada na BBTS', illustration: 'workbench' },
          { src: '', caption: 'Nossos crachás' },
          { src: '', caption: 'Esboço do Pent.IA' },
        ],
      },
      {
        date: '2026 · A apresentação',
        title: 'Direto para a demo',
        story: [
          'No primeiro ensaio, o cronômetro apitou e a gente ainda estava nos slides. Ninguém tinha visto o Pent.IA funcionando. Cortamos a introdução e começamos pela decisão mais interessante da partida. O que acontece se a pessoa recusar o lance sugerido?',
          'Na apresentação, foi justamente essa escolha que rendeu a conversa mais longa com a banca. Depois veio a espera. A única foto que temos do anúncio da vitória ficou tremida porque quem segurava o celular também levantou para comemorar. Na volta, entre uma mensagem e outra de parabéns, já estávamos combinando quando nos reunir de novo.',
        ],
        photos: [
          { src: '', caption: 'A foto que saiu tremida', illustration: 'win' },
          { src: '', caption: 'Antes do palco' },
          { src: '', caption: 'O time na volta' },
        ],
      },
    ],
  },
  {
    id: 'estudio', period: 'Hoje', label: 'O estúdio', tape: 'Equipiada',
    heading: 'Somos a', accent: 'Equipiada.',
    intro: 'Depois da vitória, criamos a Equipiada Interactive. Hoje, sete de nós trabalham no estúdio. Os outros três fazem parte da Equipiada Family, os amigos da turma que seguem com a gente fora da startup.',
    channel: 'studio',
    scene: 'O mascote da Equipiada e os instrumentos de criação do estúdio.',
    moments: [
      {
        date: '2026 · Depois da vitória',
        title: 'A primeira reunião',
        story: [
          'Na semana seguinte ao hackathon, nos encontramos com os mesmos computadores e uma mesa bem menor. Dessa vez, ninguém tinha trazido um desafio pronto. Cada um escreveu em um papel o que gostaria de fazer com o grupo se pudesse reservar uma noite por semana.',
          'Vários papéis falavam de jogos. Um propunha guardar em um só lugar tudo o que a gente já tinha jogado. O último dizia “terminar alguma das coisas que a gente começa”. Foi nessa noite que decidimos levar a Equipiada adiante como estúdio. Saímos com um calendário, uma pasta compartilhada e a chave da sala que tínhamos esquecido de devolver.',
        ],
        photos: [
          { src: '', caption: 'A primeira noite de estúdio', illustration: 'studio' },
          { src: '', caption: 'Ideias na mesa' },
          { src: '', caption: 'Rascunhos da marca' },
        ],
      },
      {
        date: 'Hoje · Equipiada Interactive',
        title: 'De mão em mão',
        story: [
          'Na última rodada de testes de H.E.R.M.E.S., passamos o teclado de mão em mão. Um de nós atravessou o primeiro setor quase sem sair do canto da tela. O resto da equipe puxou as cadeiras para ver como ele tinha feito. Por alguns minutos, estávamos de volta àquela mesa da escola.',
          'Essa curiosidade também guia o que criamos fora dos jogos. No Game LoGG, por exemplo, passamos uma noite comparando as notas que cada um daria à trilha sonora de um mesmo título.',
          'Quando os três amigos da Equipiada Family chegam, os sete da Interactive puxam mais três cadeiras. Cerca de quatro anos depois de nos conhecermos, a mesa da Equipiada tem dez lugares. E a borracha continua na gaveta.',
        ],
        photos: [
          { src: '', caption: 'Teste de voo da nave de Lara', illustration: 'flight' },
          { src: '', caption: 'Nosso Game LoGG' },
          { src: '', caption: 'Nós dez, hoje' },
        ],
      },
    ],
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

