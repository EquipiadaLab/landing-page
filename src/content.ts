export const email = 'equipiada00@gmail.com'

export const contactIdeas = [
  {
    label: 'Projeto', subject: 'Novo projeto', prompt: 'O que você quer criar e para quem? Já tem um prazo em mente?',
    title: 'Apresentar uma ideia',
    text: 'Conte o que você quer que as pessoas façam, onde a experiência vai acontecer e quem vai participar. Se houver uma data importante, inclua na mensagem.',
    draft: 'Quero criar [ideia] para [público]. A experiência vai acontecer em [lugar ou plataforma]. O prazo que tenho em mente é [data].',
  },
  {
    label: 'Parceria', subject: 'Proposta de parceria', prompt: 'Apresente sua equipe e conte como imagina a colaboração.',
    title: 'Propor uma parceria',
    text: 'Apresente sua equipe, mostre algo que vocês já fizeram e explique qual parte do projeto gostariam de construir com a Equipiada.',
    draft: 'Faço parte de [equipe]. Trabalhamos com [área] e nosso portfólio está em [link]. Gostaríamos de colaborar com a Equipiada em [proposta].',
  },
  {
    label: 'Outro', subject: 'Contato pelo site', prompt: 'Sobre o que você gostaria de conversar?',
    title: 'Relatar um problema',
    text: 'Indique qual experiência você abriu, o dispositivo usado e o que aconteceu. Uma sequência curta de passos ajuda a gente a reproduzir o problema.',
    draft: 'Testei [experiência] em [dispositivo e navegador]. Quando fiz [passos], aconteceu [resultado]. Eu esperava [comportamento esperado].',
  },
]

export const chapters = [
  {
    title: 'Jogos',
    text: 'Somos quatro amigos que desenvolvem jogos independentes. Desenhamos regras, personagens e mundos, e colocamos cada ideia à prova com quem joga.',
  },
  {
    title: 'Experiências interativas',
    text: 'Também criamos para a web. Uma página pode ser um instrumento, uma história que muda de rumo ou uma ilustração que responde ao toque.',
  },
  {
    title: 'Arte e som',
    text: 'Criamos ilustrações, animações e sons que dão identidade ao projeto. Um movimento curto ou uma nota podem mostrar o resultado de uma escolha antes de qualquer texto aparecer.',
  },
]

export const historyChapters = [
  {
    title: 'O segundo ano',
    text: 'A gente se conheceu no segundo ano do ensino médio. Foi ali que começou uma amizade que já dura cerca de quatro anos.',
  },
  {
    title: 'Caminhos que se cruzam',
    text: 'Depois da escola, alguns de nós foram para a faculdade juntos. Outros passaram a trabalhar lado a lado. Ninguém ficou sozinho. E os quatro acabaram escolhendo a mesma profissão.',
  },
  {
    title: 'A vitória no hackathon',
    text: 'Em 2026, vencemos um hackathon. Foi o impulso que faltava para transformar o grupo de amigos em um estúdio independente. Nascia a Equipiada.',
  },
]

export const processSteps = [
  {
    name: 'Conceito',
    model: 'Cartucho da Equipiada',
    title: 'O que a pessoa vai fazer?',
    text: 'Começamos com um gesto. Em Órbita, a ideia era desenhar com o movimento do cursor. Antes das cores e dos efeitos, precisávamos descobrir como uma curva podia seguir a mão.',
    link: 'projeto-orbit', action: 'Ver o estudo de Órbita',
  },
  {
    name: 'Protótipo',
    model: 'Controle da Equipiada',
    title: 'O primeiro teste',
    text: 'Montamos uma versão pequena para testar a mecânica. Em Memória RAM, o tempo que duas cartas ficam abertas muda o que dá para memorizar. É uma decisão que pede algumas partidas.',
    link: 'projeto-memory', action: 'Ver o teste de Memória RAM',
  },
  {
    name: 'Refinamento',
    model: 'Fita cassete da Equipiada',
    title: 'O ajuste de ritmo',
    text: 'Com a interação funcionando, ajustamos o que se vê e o que se ouve. Em Frequência, a luz que percorre os oito passos da sequência acompanha a batida e mostra onde entra cada som.',
    link: 'projeto-beat', action: 'Ver o ritmo de Frequência',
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
