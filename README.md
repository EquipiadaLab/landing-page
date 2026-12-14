# Equipiada Interactive

Landing page em React e TypeScript com Vite, Framer Motion, Three.js e Web Audio. As fontes, os vetores e o código dos jogos acompanham o projeto.

## Rodar localmente

Use Node.js 22.13 ou mais recente da série 22 e npm. Na pasta do projeto, execute `npm ci` e depois `npm run dev`. Abra o endereço que o Vite exibir.

| Comando | Resultado |
| --- | --- |
| `npm test` | Testa a física, a pontuação e partidas completas de Fuga do prazo |
| `npm run build` | Verifica os tipos e gera o site estático em `dist/` |
| `npm run preview` | Serve o último build para revisão local |

Para publicar, envie o conteúdo de `dist/` a uma hospedagem estática. O site não depende de um servidor de aplicação.

## Personalização

Edite [src/content.ts](src/content.ts) para atualizar o e-mail, os três capítulos da jornada, os títulos dos experimentos e os quatro perfis em `team`. Os nomes, as funções, as biografias e as contribuições são exemplos. Revise também a história do estúdio antes de publicar.

Coloque as fotos em [public/equipe](public/equipe). Uma imagem quadrada com o rosto centralizado funciona bem. Use este formato para cada ficha.

```ts
{
  name: 'Nome da pessoa',
  role: 'Área de atuação',
  photo: './equipe/nome.webp',
  bio: 'Uma breve apresentação em primeira pessoa.',
  skills: ['Especialidade 1', 'Especialidade 2'],
  project: 'memory',
  contribution: 'Uma decisão de criação que tomei neste projeto e por quê.',
  link: 'https://example.com/'
}
```

Deixe `photo` vazio para usar o avatar vetorial. O campo `link` é opcional. Se usado, o link do portfólio aparece abaixo da contribuição.

O campo `project` conecta o perfil às notas de criação e inclui a pessoa nos créditos daquele projeto. Use `memory` para Memória RAM, `beat` para Frequência ou `orbit` para Órbita. Os textos das notas e os diagramas ficam em [src/Portfolio.tsx](src/Portfolio.tsx).

Cada perfil tem um endereço direto de acordo com sua posição na lista, de `#equipe-1` a `#equipe-4`. Para compartilhar as notas de criação, use `#projeto-memory`, `#projeto-beat` ou `#projeto-orbit` no fim da URL.

As cores e a tipografia ficam em [src/style.css](src/style.css). As duas versões originais da logo estão em [logos](logos). O mascote animado está em [src/art/Mascot.tsx](src/art/Mascot.tsx) e o console 3D em [src/art/handheld.ts](src/art/handheld.ts).

## Interações

- Clique no título de um capítulo para abrir ou fechar a história. O console 3D avança para o próximo capítulo. Sem WebGL, entra uma versão em SVG.
- Os projetos abrem um jogo da memória, um sequenciador de oito passos e uma experiência de arte generativa. O botão de som ativa os efeitos do site. O sequenciador tem reprodução própria.
- Em Bastidores, mova a divisória para comparar o estudo vetorial e a arte final do mascote. As setas do teclado e os botões também funcionam.
- Escolha o integrante pelas miniaturas e setas ou arraste o retrato para os lados. Com uma miniatura em foco, use as setas, Home ou End.
- O contato prepara uma mensagem com assunto e texto pelo protocolo `mailto:`. A revisão e o envio acontecem no aplicativo de e-mail do visitante. O site não grava a mensagem.
- A tecla Esc fecha uma experiência. A página respeita a preferência do sistema por movimento reduzido.

<details>
<summary>Guia dos segredos para a equipe</summary>

1. Clique no mascote para abrir Fuga do prazo. Desvie dos calendários por 30 segundos. Toque na pista ou use espaço ou seta para cima. Repita no ar para dar um salto duplo. A tecla P pausa e retoma.
2. Clique nos três corações até perder todas as vidas.
3. Clique cinco vezes seguidas na logo do topo para alternar o modo rockstar. A sequência ↑ ↑ ↓ ↓ ← → ← → B A também funciona.

O rodapé mostra as pistas e o progresso. As chaves `equipiada-secrets` e `equipiada-record` guardam somente os segredos encontrados e o recorde no navegador local.

</details>
