export interface Projeto {
  id: string
  titulo: string
  categoria: string
  resumo: string
  status?: 'Em desenvolvimento' | 'Em breve' | 'Lançado' | 'Disponível' | 'Protótipo'
  capa?: string
  plataformas?: string[]
  bastidores?: string
  link?: string
  botao?: string
  equipe?: number[]
}

// Duplique o bloco abaixo para cada trabalho. A ordem aqui é a ordem no site.
// Os quatro primeiros campos são obrigatórios. Remova os demais se não se aplicarem.
// Use um id único, sem espaços ou acentos. O endereço será #projeto-nome-do-projeto.
// Os ids memory, beat e orbit já pertencem ao laboratório.
export const projetos: Projeto[] = [
  /*
  {
    id: 'nome-do-projeto',
    titulo: 'Nome do projeto',
    categoria: 'Jogo de aventura',
    resumo: 'Em uma ou duas frases, explique o que a pessoa faz durante a experiência.',
    status: 'Em desenvolvimento',
    capa: './projetos/nome-do-projeto.webp', // Arquivo em public/projetos, formato 16:9.
    plataformas: ['PC', 'Web'],
    bastidores: 'Conte uma decisão de criação e como ela mudou a experiência.',
    link: 'https://example.com/',
    botao: 'Ver trailer',
    equipe: [0, 2], // Posições em team de src/content.ts, a partir de zero.
  },
  */
]
