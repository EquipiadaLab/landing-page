export const email = 'equipiada00@gmail.com'

// Troque '#' pelo endereço do perfil para ativar o link. Uma url vazia oculta o canal.
export const redesEVitrines = [
  { nome: 'GitHub', descricao: '@EquipiadaLab', url: 'https://github.com/EquipiadaLab' },
  { nome: 'Instagram', descricao: 'Bastidores do estúdio', url: '#' },
  { nome: 'LinkedIn', descricao: 'Novidades da equipe', url: '#' },
  { nome: 'YouTube', descricao: 'Vídeos da Equipiada', url: '' },
  { nome: 'itch.io', descricao: 'Jogos independentes', url: '#' },
  { nome: 'Steam', descricao: 'Página do estúdio', url: '#' },
  { nome: 'Portfólio', descricao: 'Projetos do estúdio', url: '#projetos' },
]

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
    title: 'Quem decide o próximo passo?',
    text: 'No Pent.IA, queríamos que a pessoa acompanhasse cada decisão da IA. O xadrez nos deu uma linguagem para isso. Antes de avançar, você analisa o lance sugerido e decide se ele faz sentido.',
    link: 'projeto-pent-ia', action: 'Conhecer o Pent.IA',
  },
  {
    name: 'Protótipo',
    model: 'Controle da Equipiada',
    title: 'O que vale a pena testar primeiro?',
    text: 'Começamos pela mecânica central. Em H.E.R.M.E.S., a nave dispara sozinha. Para testar se a pilotagem funciona, basta uma onda de inimigos e uma escolha entre fugir e arriscar uma manobra para coletar gemas.',
    link: 'projeto-hermes', action: 'Conhecer H.E.R.M.E.S.',
  },
  {
    name: 'Refinamento',
    model: 'Fita cassete da Equipiada',
    title: 'Quando um jogo termina?',
    text: 'Para algumas pessoas, nos créditos finais. Para outras, na última conquista. No Game LoGG, separamos os jogos zerados dos platinados para que a biblioteca reflita como cada pessoa joga.',
    link: 'projeto-game-logg', action: 'Conhecer o Game LoGG',
  },
]

interface Member {
  name: string
  role: string
  photo: string
  bio: string
  skills: string[]
  contribution?: string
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
    contribution: 'Observo as primeiras partidas sem explicar as regras. A primeira dúvida de quem joga costuma mostrar onde o design precisa de atenção.',
  },
  {
    name: 'Player 02',
    role: 'Programação',
    photo: '',
    bio: 'Escrevo o código por trás das interações. Gosto de transformar uma ideia desenhada no caderno em algo que responde bem ao mouse, ao toque e ao teclado.',
    skills: ['Desenvolvimento web', 'SVG', 'Animação'],
    contribution: 'Monto protótipos que a equipe consegue testar e ajustar, do tempo de resposta de um botão ao movimento de um personagem.',
  },
  {
    name: 'Player 03',
    role: 'Arte e animação',
    photo: '',
    bio: 'Desenho personagens e penso em como eles se movem. Antes de escolher as cores, testo a silhueta. Se a pose funciona toda em preto, já tenho por onde começar.',
    skills: ['Ilustração', 'Identidade visual', 'Motion design'],
    contribution: 'Experimento poses e expressões em esboços rápidos. Depois, ajusto o ritmo da animação para cada gesto ficar legível até em uma tela pequena.',
  },
  {
    name: 'Player 04',
    role: 'Design de som',
    photo: '',
    bio: 'Crio ritmos, timbres e pequenos sons de interface. Testo cada detalhe em repetição, porque um clique agradável na primeira vez precisa continuar assim na centésima.',
    skills: ['Composição', 'Síntese', 'Áudio interativo'],
    contribution: 'Crio sons para orientar quem joga. Uma nota curta pode confirmar uma escolha, indicar um erro ou avisar que algo está por perto.',
  },
]

export type Activity = 'memory' | 'arcade' | 'circuit' | 'airmail'
