export const email = 'equipiada00@gmail.com'

export const chapters = [
  {
    title: 'Quatro pessoas, uma ideia',
    text: 'A Equipiada é um estúdio independente formado por quatro pessoas. Depois de tantas partidas discutindo o que mudaríamos nos jogos dos outros, resolvemos criar os nossos.',
  },
  {
    title: 'O primeiro teste',
    text: 'Hoje, começamos com uma versão pequena e colocamos alguém de fora para testar. Ver onde a pessoa hesita, o que tenta de novo e até o que ignora muda a direção do projeto.',
  },
  {
    title: 'Além dos jogos',
    text: 'Levamos esse jeito de criar para a web. Em Frequência, dá para compor uma batida com poucos toques. Em Órbita, o gesto de mover o cursor vira desenho. Quem entra na página decide o resultado.',
  },
]

interface Member {
  name: string
  role: string
  photo: string
  bio: string
  skills: string[]
  project: Experiment
  contribution: string
  link?: string
}

// Perfis de exemplo. Substitua os textos e indique a foto em ./equipe/nome.webp.
// Deixe photo vazio para usar o retrato vetorial. link aceita uma URL de portfólio.
export const team: Member[] = [
  {
    name: 'Player 01',
    role: 'Game design',
    photo: '',
    bio: 'Meu trabalho começa com papel, caneta e alguém disposto a testar. Gosto de descobrir quantas regras dá para tirar de uma ideia antes que ela perca a graça.',
    skills: ['Mecânicas', 'Prototipagem', 'Testes'],
    project: 'memory',
    contribution: 'O tempo que duas cartas ficam abertas faz parte da dificuldade. Ajustei essa pausa para dar tempo de memorizar as figuras sem quebrar o ritmo da partida.',
  },
  {
    name: 'Player 02',
    role: 'Programação',
    photo: '',
    bio: 'Escrevo o código por trás das interações. Gosto de transformar uma ideia desenhada no caderno em algo que responde bem ao mouse, ao toque e ao teclado.',
    skills: ['Desenvolvimento web', 'SVG', 'Animação'],
    project: 'orbit',
    contribution: 'Liguei a posição do cursor à inclinação e à largura de cada elipse. O desafio foi manter o desenho contínuo mesmo quando o gesto muda de direção.',
  },
  {
    name: 'Player 03',
    role: 'Arte e animação',
    photo: '',
    bio: 'Desenho personagens e penso em como eles se movem. Antes de escolher as cores, testo a silhueta. Se a pose funciona toda em preto, já tenho por onde começar.',
    skills: ['Ilustração', 'Identidade visual', 'Motion design'],
    project: 'memory',
    contribution: 'Trabalhei com formas fáceis de distinguir em tamanho pequeno. A caveira e o coração precisam ser reconhecidos mesmo quando aparecem por menos de um segundo.',
  },
  {
    name: 'Player 04',
    role: 'Design de som',
    photo: '',
    bio: 'Crio ritmos, timbres e pequenos sons de interface. Testo cada detalhe em repetição, porque um clique agradável na primeira vez precisa continuar assim na centésima.',
    skills: ['Composição', 'Síntese', 'Áudio interativo'],
    project: 'beat',
    contribution: 'Combinei bumbo, caixa, chimbal e baixo em oito passos. Cada faixa ocupa um espaço diferente para que os quatro sons continuem claros quando tocam juntos.',
  },
]

export const projects = [
  { id: 'memory', title: 'Memória RAM', category: 'Jogo de memória' },
  { id: 'beat', title: 'Frequência', category: 'Sequenciador musical' },
  { id: 'orbit', title: 'Órbita', category: 'Arte generativa' },
] as const

export type Experiment = typeof projects[number]['id']
export type Activity = Experiment | 'arcade'
