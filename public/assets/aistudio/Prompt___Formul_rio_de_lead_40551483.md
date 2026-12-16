# Prompt — Criar formulário de captura de lead no site Vertex Web

Copie e cole este prompt inteiro num agente de código / desenvolvedor, junto com o repositório do site. Este prompt é independente do prompt de ajustes gerais: pode ser aplicado sozinho.

## Contexto

Site: https://vertexwebsite.com.br/
Repositório: `Ualef/VERTEX-WEB`
Arquivos principais: `index.html`, `style.css`, `script.js`
Negócio: Vertex Web vende sites profissionais sob medida (landing pages e sites institucionais).
WhatsApp atual: `556174012179` — (61) 7401-2179
Problema: hoje 100% da conversão depende do WhatsApp. Quem está no desktop sem WhatsApp, ou não quer conversar na hora, abandona o site sem deixar nenhum contato — é lead perdido.
Objetivo: capturar o lead dentro do site, sem remover os CTAs de WhatsApp existentes.

Regras gerais:
- Não crie backend, banco de dados nem envio de e-mail. Não há servidor para receber os dados — o formulário deve funcionar só com front-end.
- Não invente preços, prazos ou promessas. Use apenas os textos já existentes no site.
- Mantenha a identidade visual do site (cores, fontes Montserrat e JetBrains Mono, cards escuros, bordas e estilo dos botões atuais).
- Funcione em desktop (1920 px) e mobile (500 px), sem rolagem horizontal.
- Não envie nenhuma mensagem real de WhatsApp nem submeta dados reais durante os testes — use apenas simulação/preview.

## O que criar

### 1. Nova seção de formulário
- Crie uma nova seção com `id="proposta"`, posicionada logo após o simulador (`#simulador`) e antes da seção de diferenciais (`#diferenciais`).
- Título sugerido: "Peça sua proposta"
- Subtítulo sugerido: "Conte em 30 segundos o que você precisa. A gente responde no WhatsApp com uma proposta sob medida — sem compromisso."
- A seção deve ter o mesmo padrão visual das demais seções (título, subtítulo, card escuro, espaçamento).

### 2. Campos do formulário (`id="lead-form"`)
Crie um `<form id="lead-form">` com os seguintes campos, todos com `<label>` visível:

1. **Nome** — `name="nome"`, tipo texto, obrigatório, placeholder "Seu nome".
2. **WhatsApp** — `name="whatsapp"`, tipo `tel`, obrigatório, placeholder "(61) 99999-9999". Aplique máscara automática `(00) 00000-0000` enquanto digita e valide que tem 10 ou 11 dígitos.
3. **Segmento** — `name="segmento"`, `<select>` obrigatório, opções: "Estética / Saúde", "Barbearia / Cuidados pessoais", "Consultoria / B2B", "Comércio / Loja", "Serviços", "Outro".
4. **Objetivo** — `name="objetivo"`, `<select>` obrigatório, opções: "Quero um site novo", "Quero refazer meu site atual", "Quero uma landing page para vender mais", "Quero só o Link na Bio", "Ainda estou avaliando".
5. **Mensagem (opcional)** — `name="mensagem"`, `<textarea>`, placeholder "Conte em uma frase o que você precisa (opcional)".
6. **Consentimento LGPD** — checkbox obrigatório, `name="lgpd"`, com o texto: "Autorizo o contato pelo WhatsApp para receber minha proposta."

Botão de envio: "Enviar e receber proposta no WhatsApp" (mesmo estilo visual dos CTAs atuais do site).

Validação:
- Não deixe enviar com campo obrigatório vazio, WhatsApp inválido ou LGPD desmarcado.
- Mostre a mensagem de erro abaixo do campo com problema, em texto legível, e leve o foco para o primeiro campo com erro.
- Desabilite o botão durante o envio simulado para evitar duplo clique.

### 3. Comportamento ao enviar (sem backend)
Ao enviar, com os dados válidos:
1. Monte uma mensagem pré-preenchida para o WhatsApp, neste formato exato:
   ```
   Olá! Quero um site profissional para minha empresa e gostaria de solicitar uma proposta.
   Nome: [nome]
   WhatsApp: [whatsapp]
   Segmento: [segmento]
   Objetivo: [objetivo]
   Mensagem: [mensagem ou "-"]
   ```
2. Codifique a mensagem com `encodeURIComponent` e abra em nova aba: `https://wa.me/556174012179?text=[mensagem codificada]`.
3. Na mesma página, sem recarregar, mostre o estado de sucesso dentro da seção do formulário: "Recebemos seus dados! Toque no botão abaixo se o WhatsApp não abriu." + botão "Abrir WhatsApp novamente" (que reabre o mesmo link) + botão "Enviar outra proposta" (que limpa o formulário e volta ao estado inicial).
4. Não salve os dados em nenhum servidor. Opcional: salve apenas em `localStorage` para pré-preencher o formulário numa próxima visita — e, se fizer isso, explique no código com um comentário.

### 4. Integração com o restante do site (sem remover nada)
- Não remova nem altere os CTAs de WhatsApp existentes.
- Adicione um link "Peça sua proposta" no menu principal (`#site-header`), apontando para `#proposta`.
- Adicione um botão secundário "Prefiro preencher o formulário" na seção final (`#oferta-final`), apontando para `#proposta`, como alternativa ao WhatsApp.
- Garanta que a âncora `#proposta` não fique escondida atrás do header fixo (use `scroll-margin-top`, igual às demais seções).

### 5. Acessibilidade e mobile
- Todos os campos com `label` associado (`for`/`id`), foco visível ao navegar por teclado e contraste legível.
- No mobile, os campos ocupam a largura total, com altura de toque confortável, e o teclado correto abre para o campo de WhatsApp (`inputmode="tel"`).

## Entrega esperada

1. Seção `#proposta` e formulário `#lead-form` funcionando em `index.html`, `style.css` e `script.js`.
2. Link no menu e botão secundário na seção final, sem quebrar o layout.
3. Checklist de testes: envio com todos os campos, envio com campo vazio, WhatsApp inválido, LGPD desmarcado, abertura do link `wa.me` com a mensagem codificada correta, estado de sucesso, "Enviar outra proposta", desktop 1920 px e mobile 500 px.
