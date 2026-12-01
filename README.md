# Personalise.AI — seu personal de bolso

App web (Next.js, deploy automático no Vercel a cada push na `main`).

## O que faz

| Página | O que é |
| --- | --- |
| `/` | Landing page |
| `/perfil` | Perfil do aluno (fica salvo no celular) → a IA monta **pelo menos 3 fichas**. O aluno escolhe a divisão (Empurrar/Pernas/Puxar, ABC, Superior/Inferior, Corpo inteiro, ABCD) ou deixa a IA escolher e explicar a melhor lógica. |
| `/fichas` | Fichas em abas, com prescrição, dicas e chat de dúvidas |
| `/exercicio/[slug]` e `/exercicio/livre?nome=` | Animação do movimento gerada por IA (boneco), vídeos do YouTube encontrados pela IA, passo a passo, erros comuns, dicas para o perfil e chat |
| `/foto` | Foto(s) da ficha da academia → a IA transcreve, explica e responde dúvidas. Os exercícios ganham as mesmas páginas de execução. |
| `/aparelhos` | Foto dos aparelhos → o que é, como ajustar e as melhores opções de exercício para o perfil |
| `/treino` | Modo treino ao vivo: cronômetro de descanso (som e vibração), registro de carga e repetições por série, histórico e sugestão de carga na próxima vez (progressão dupla) |
| `/compartilhar#…` | Abre uma ficha recebida pelo WhatsApp (a ficha vai comprimida dentro do link, nada fica em servidor) |

Também: comandos rápidos que ajustam a ficha com IA ("só tenho 30 min", "aparelho ocupado", "estou com dor"…), com opção de treinar assim só hoje ou salvar na ficha, e desfazer; perguntas por voz e leitura das respostas em voz alta; app instalável no celular (PWA) com as telas funcionando sem internet.

## Configuração

- **Chave da IA:** variável de ambiente `ClaudeKEY` no Vercel (Settings → Environment Variables). `ANTHROPIC_API_KEY` também é aceita. **Nunca coloque a chave no código**: este repositório é público.
- Modelo: `claude-opus-5-5`. Vídeos: ferramenta de busca na web da própria IA, restrita a youtube.com, com conferência de cada vídeo pelo oEmbed do YouTube.
- Limite: 40 chamadas de IA por hora por IP (protótipo aberto).

## Rodar localmente

```bash
npm install
npm run dev
```

Para a IA funcionar localmente, crie `.env.local` com `ClaudeKEY=...` (o arquivo é ignorado pelo Git).

Conteúdo informativo: não substitui a orientação de um profissional de Educação Física nem avaliação médica.
