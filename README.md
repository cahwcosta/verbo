# 📚 Verbo · Caderno de vocabulário

Uma site para estudo de inglês, feito para a matéria de Front-end do MBA em Engenharia de Software da FIAP. Ao abrir a página, o Verbo busca a primeira coleção de palavras no BFF do grupo. Selecione uma palavra ou use as setas para ler seu significado e um exemplo. Para trocar a coleção, escolha a origem no seletor e clique em **Buscar novas palavras**.

## Integrantes do grupo

- Ana Carolina Wichinieski da Costa
- Gabriela Chaves da Silva
- Jhonatan Pereira da Silva
- Pedro Henrique Panegossi Toniolo

## Links úteis

- Site em produção: [link da Vercel](https://verbo-delta.vercel.app/).
- Código da API desenvolvida pelo grupo: [repositório verbo-bff](https://github.com/cahwcosta/verbo-bff).
- Figma com layout: [link do protótipo](https://www.figma.com/design/vaO2fF4eEpEJybmLFvRN34/Verbo---Entrega-MBA-Front-end?node-id=0-1&t=EMmnS3PBkSfVboNP-1).

## Como Executar

Use a versão de Node de `.nvmrc` e o pnpm indicado em `package.json`. Com nvm e Corepack disponíveis:

```sh
nvm install
corepack enable
pnpm install --frozen-lockfile
cp .env.example .env.local
pnpm dev
```

O Vite imprime a URL local no terminal. Para carregar a coleção inicial no ambiente local, inicie o projeto irmão verbo-BFF na porta 3000 com a configuração da Groq descrita no README dele. O frontend local usa http://localhost:3000 como base. O seletor também permite consultar a [API publicada pelo professor](https://one1aojr-bff.onrender.com/ask).

## Estrutura e verificações

React e TypeScript compõem a página, Vite publica o bundle, CSS Modules com Sass fica responsável pela estilização e Axios busca os dados.

Para rodar comandos de verificação:

```sh
pnpm format:check
pnpm lint
pnpm build
pnpm preview
```

## Publicação e avaliação

1. Criar o repositório público na conta GitHub e publicar a branch main.
2. Importar o repositório na Vercel com preset Vite, comando pnpm build e diretório dist.
3. Definir VITE_CLASS_API_URL com a origem do BFF do professor e VITE_API_URL com a origem HTTPS do BFF do grupo, ambas sem /ask.
4. Refazer o build após alterar as variáveis.
5. Autorizar a origem Vercel em ALLOWED_ORIGINS no Render e testar uma busca em cada fonte.

## Lighthouse e Web Vitals

Em 17/12/2026, o Lighthouse CLI 13.8.0 avaliou o [Verbo em produção](https://verbo-delta.vercel.app/). Foram duas auditorias de navegação no tema claro, uma por perfil, com Chrome 159, perfil limpo e extensões desativadas. As duas medições começaram às 15h06, no horário de Brasília.

| Categoria             |     Mobile |    Desktop |
| --------------------- | ---------: | ---------: |
| Desempenho            | **99/100** | **94/100** |
| Acessibilidade        |    100/100 |    100/100 |
| Práticas recomendadas |    100/100 |    100/100 |
| SEO                   |    100/100 |    100/100 |
| Navegação agêntica    |        2/2 |        2/2 |

Nos dois perfis, o navegador fez uma única chamada ao BFF do grupo em `GET /ask` e carregou `/favicon.ico`. Ambos os recursos retornaram HTTP 200. O Lighthouse não registrou erros de console.

### Condições simuladas e capturas

- **Mobile** · Moto G Power emulado, 412 × 823 px, rede de 1,64 Mbit/s com RTT de 150 ms e CPU 4× mais lenta.
- **Desktop** · 1350 × 940 px, rede de 10,24 Mbit/s com RTT de 40 ms e CPU sem desaceleração.

<details>
<summary>Mobile · auditoria completa</summary>

![Lighthouse Mobile com as cinco categorias e as métricas de carregamento](docs/lighthouse/4e60c32-mobile.png)

</details>

<details>
<summary>Desktop · auditoria completa</summary>

![Lighthouse Desktop com as cinco categorias e as métricas de carregamento](docs/lighthouse/4e60c32-desktop.png)

</details>
