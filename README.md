# Uma noite de brasilidades

Convite e RSVP em Next.js + Supabase. O formulário é público; o painel `/admin` usa Supabase Auth e RLS para restringir a leitura das respostas.

## Configuração

Use Node.js 24 LTS (os testes executam TypeScript diretamente no Node).

1. Crie um projeto Supabase e execute [`supabase/schema.sql`](supabase/schema.sql) no SQL Editor de um banco novo. Em seguida, execute uma única vez [`supabase/migrations/20261203183000_guest_list.sql`](supabase/migrations/20261203183000_guest_list.sql) e [`supabase/migrations/20261204154700_expenses.sql`](supabase/migrations/20261204154700_expenses.sql). Os scripts criam as tabelas e políticas; não os execute novamente sobre tabelas existentes.
2. Copie `.env.example` para `.env.local` e preencha `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` com a URL e a chave **publishable** (ou a chave legada `anon`) do projeto. Nunca use a chave `service_role` no navegador.
3. Em Authentication > Users, crie ou use o usuário do anfitrião. No SQL Editor, autorize seu UUID:

   ```sql
   insert into public.admin_users (user_id) values ('UUID-DO-USUARIO');
   ```

4. Em Authentication > URL Configuration, adicione `http://localhost:3000/admin` e a URL publicada do painel (por exemplo, `https://niver-vini.vercel.app/admin`) às Redirect URLs. Ative o login por e-mail em Authentication > Sign In / Providers e mantenha o template Magic Link configurado com `{{ .ConfirmationURL }}`.
5. Execute `npm install` e `npm run dev`. Acesse `http://localhost:3000/admin`, informe o e-mail do usuário autorizado e abra o link recebido para entrar. O painel não cria usuários automaticamente.

No deploy, configure as mesmas variáveis de ambiente públicas **antes do build**. Login não concede acesso automaticamente: a conta também precisa constar em `admin_users`. O Supabase aplica a autorização no banco, não apenas na interface.

No painel, o anfitrião pode cadastrar uma resposta de presença em nome de outra pessoa, com uma sugestão de música opcional. O cadastro manual não utiliza o limite de envios do formulário público.

Para bancos já existentes, execute as migrações de convidados e despesas mencionadas acima caso ainda não tenham sido aplicadas e execute uma única vez [`supabase/migrations/20261205100000_admin_edit_rsvps.sql`](supabase/migrations/20261205100000_admin_edit_rsvps.sql) para permitir a edição de confirmações por administradores. No painel, abra a lista para adicionar ou remover convidados e vincular respostas manualmente. Os nomes semelhantes são apenas sugestões; uma resposta pode ser vinculada a um convidado por vez. Remover um convidado ou desfazer um vínculo não apaga a resposta. Use “Editar” na tabela para corrigir a confirmação e “Adicionar pessoa” para criar outro registro com a mesma presença, por exemplo, ao separar dois nomes agrupados.

No controle de custos, registre o tipo, o valor e uma descrição opcional de cada despesa. O painel soma os valores automaticamente; somente administradores autorizados podem consultar e alterar esses dados.

No painel, copie para o WhatsApp a lista completa de convidados, separada por grupo, ou a lista de confirmados (todas as respostas com presença "sim", inclusive sem vínculo). A busca e o filtro de convidados não alteram a lista copiada. Se a cópia automática não estiver disponível, abra o texto e copie-o manualmente.

A CSP permite conexões apenas com a origem configurada em `NEXT_PUBLIC_SUPABASE_URL`. Após alterar a URL, reinicie o servidor de desenvolvimento ou gere um novo build.

A playlist da festa usa o player incorporado do Spotify. Para trocá-la, atualize o link e a URL do player em `src/app/page.tsx`; a playlist precisa estar disponível publicamente.

## Medidas de Segurança

- **Rate Limiting**: 3 submissões por IP por hora (bloqueia por 1h após limite)
- **Detecção de Spam**: Análise de padrões maliciosos (URLs, keywords de spam, caracteres suspeitos)
- **Logging de Segurança**: Registra atividades suspeitas com score de spam
- **Headers de Segurança**: CSP, X-Frame-Options, X-XSS-Protection
- **Validação de Entrada**: Rejeita HTML/JavaScript, números-apenas, padrões maliciosos

Veja [`SECURITY.md`](SECURITY.md) para instruções completas de setup e monitoramento.

## Antes de divulgar

- O endereço e o texto da história aparecem publicamente; confirme se deseja publicá-los. Inclua cidade/estado no endereço em `src/app/page.tsx` para evitar ambiguidades.
- O formulário foi protegido com **rate limiting e detecção de spam**. Monitore o painel `/admin` para atividades suspeitas.
- O formulário de RSVP não envia e-mails, WhatsApp ou QR codes. Não coleta contato; a resposta na tela é a confirmação de envio. O Supabase envia o link de acesso ao painel por e-mail.
- Revise o texto, os dados do evento e as práticas de privacidade/retenção antes de publicar.
- Para maior proteção, considere adicionar **reCAPTCHA v3** (veja [`SECURITY.md`](SECURITY.md)).

## Verificação

Execute `npm run lint`, `npm test` e `npm run build`. Para validar a integração, configure um projeto Supabase de teste, envie respostas e confirme que uma conta autorizada consegue lê-las e que uma conta não autorizada não consegue.
