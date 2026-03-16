# 🚀 GUIA DE PUBLICAÇÃO — IRPF 2026
## Sócrates de Sousa Lelis | CRC/BA 029309

---

## O QUE VOCÊ TEM NESTA PASTA

```
irpf2026/
├── public/
│   └── index.html        ← site que seus clientes acessam
├── api/
│   └── index.js          ← backend seguro (roda no Vercel)
├── vercel.json           ← configuração do Vercel
├── package.json          ← informações do projeto
└── GUIA.md               ← este arquivo
```

---

## PASSO 1 — Criar conta no GitHub (5 min)

1. Acesse **github.com** e clique em **Sign up**
2. Use o e-mail **socrateslelis27@gmail.com**
3. Escolha um nome de usuário (ex.: `socrateslelis`)
4. Confirme o e-mail que chegou na sua caixa

---

## PASSO 2 — Subir o projeto no GitHub (3 min)

1. Faça login no GitHub
2. Clique no **+** no canto superior direito → **New repository**
3. Nome do repositório: `irpf2026`
4. Deixe como **Public**
5. Clique em **Create repository**
6. Na próxima tela, clique em **uploading an existing file**
7. Arraste TODOS os arquivos desta pasta (mantendo a estrutura de pastas)
8. Clique em **Commit changes**

---

## PASSO 3 — Criar conta no Vercel (3 min)

1. Acesse **vercel.com**
2. Clique em **Sign Up**
3. Escolha **Continue with GitHub** (faz login com a mesma conta do GitHub)
4. Autorize o Vercel a acessar seus repositórios

---

## PASSO 4 — Fazer o deploy (5 min)

1. No painel do Vercel, clique em **Add New → Project**
2. Selecione o repositório `irpf2026`
3. Clique em **Deploy**
4. Aguarde 1-2 minutos

Pronto! O Vercel vai gerar um link como:
`https://irpf2026.vercel.app`

---

## PASSO 5 — Adicionar a chave de API com segurança ⚠️

Esta é a etapa mais importante. A chave da API fica protegida no servidor.

1. No painel do Vercel, acesse seu projeto `irpf2026`
2. Clique em **Settings** (menu superior)
3. Clique em **Environment Variables** (menu lateral)
4. Adicione as seguintes variáveis uma por uma:

| Nome da variável   | Valor                                                                 |
|--------------------|-----------------------------------------------------------------------|
| `ASAAS_API_KEY`    | `$aact_hmlg_000MzkwODA2MWY2OGM3MWRlMDU2NWM3MzJlNzZmNGZhZGY6OjE2MzUxZWU5LTQ1MWUtNGZhMS04OTk2LTBhMjk1OWRmZWIzODo6JGFhY2hfODkzYWVhNjItMzlhMy00YmYyLWJlOGYtZGI4YThiZTJiYTJh` |
| `FRONTEND_URL`     | `https://irpf2026.vercel.app` (o link gerado no passo 4)             |

5. Após adicionar, clique em **Deployments** → no deploy mais recente → **Redeploy**

---

## PASSO 6 — Ativar notificações por WhatsApp (5 min)

O sistema usa o **CallMeBot** para te avisar quando um cliente pagar.

1. No seu WhatsApp, adicione o número: **+34 644 25 81 28**
2. Envie a mensagem exata: `I allow callmebot to send me messages`
3. Aguarde a resposta com sua **apikey** (ex.: `123456`)
4. Volte ao Vercel → Settings → Environment Variables
5. Adicione: `CALLMEBOT_APIKEY` = `(o número que te enviaram)`
6. Redeploy novamente

---

## PASSO 7 — Ativar notificações por E-mail (5 min)

O sistema usa o **Resend** para enviar e-mails gratuitos (até 3.000/mês).

1. Acesse **resend.com** e crie uma conta com seu e-mail
2. No painel, clique em **API Keys → Create API Key**
3. Copie a chave gerada
4. No Vercel → Settings → Environment Variables
5. Adicione: `RESEND_API_KEY` = `(a chave do Resend)`
6. Redeploy

---

## PASSO 8 — Configurar Webhook no Asaas (3 min)

O webhook avisa automaticamente quando um pagamento é confirmado.

1. No painel do Asaas → **Configurações → Notificações → Webhooks**
2. Clique em **Adicionar webhook**
3. URL: `https://irpf2026.vercel.app/api?action=webhook`
4. Eventos: marque **PAYMENT_RECEIVED** e **PAYMENT_CONFIRMED**
5. Salvar

---

## PASSO 9 — Testar tudo! ✅

1. Acesse `https://irpf2026.vercel.app`
2. Preencha o formulário com dados de teste
3. Gere uma cobrança Pix
4. Use o QR Code para simular o pagamento no ambiente sandbox do Asaas
   - Asaas Sandbox → Cobranças → encontre a cobrança → **Confirmar recebimento**
5. Verifique se chegou notificação no seu WhatsApp e e-mail

---

## QUANDO QUISER IR PARA PRODUÇÃO

1. No painel do Asaas, gere uma nova chave de **Produção** (começa com `$aact_prod_...`)
2. No Vercel → Environment Variables:
   - Atualize `ASAAS_API_KEY` para a chave de produção
3. No arquivo `api/index.js`, linha 4, troque:
   ```
   "https://api-sandbox.asaas.com/v3"
   ```
   por:
   ```
   "https://api.asaas.com/v3"
   ```
4. Faça o commit no GitHub e o Vercel atualiza automaticamente

---

## SEU LINK FINAL

Após tudo configurado, seu link será algo como:

### 👉 `https://irpf2026.vercel.app`

Compartilhe este link no WhatsApp, Instagram, e-mail ou onde quiser.
Cada cliente que acessar consegue enviar documentos e pagar direto pelo celular.

---

## DÚVIDAS?

Entre em contato ou me manda o erro que apareceu que eu resolvo.
