# ✅ Checklist de Implementação de Segurança

## IMEDIATO (Necessário para funcionar)

- [ ] **1. Executar SQL Script no Supabase**
  - [ ] Abrir https://supabase.com e acessar seu projeto
  - [ ] Ir para **SQL Editor** → **New Query**
  - [ ] Copiar e colar todo o conteúdo de [`supabase/security.sql`](supabase/security.sql)
  - [ ] Clicar em **Run**
  - [ ] Verificar em **Table Editor** se as tabelas aparecem:
    - [ ] `rate_limits`
    - [ ] `security_logs`
  - ⏱️ Tempo: 2 minutos

- [ ] **2. Deploy da Aplicação**
  - [ ] Fazer commit das mudanças
  - [ ] Fazer push para o repositório
  - [ ] Verificar se o build passou no CI/CD
  - [ ] Deploy em produção
  - ⏱️ Tempo: 5-15 minutos (depende do seu setup)

## VERIFICAÇÃO (Testar se tudo está funcionando)

- [ ] **3. Teste Local**
  ```bash
  npm test          # Deve passar 23 testes
  npm run lint      # 0 erros
  npm run build     # Build bem-sucedido
  npm run dev       # Servidor rodando em http://localhost:3000
  ```
  - [ ] Todos os testes passam
  - [ ] Sem erros de lint
  - [ ] Build completa
  - ⏱️ Tempo: 2 minutos

- [ ] **4. Teste de Envio Normal**
  - [ ] Abrir http://localhost:3000
  - [ ] Preencher o formulário com nome normal (ex: "João Silva")
  - [ ] Enviar
  - ✅ Resultado esperado: "Resposta registrada!"
  - ⏱️ Tempo: 1 minuto

- [ ] **5. Teste de Spam Detection**
  - [ ] Preencher com nome suspeito (ex: "BUY NOW www.scam.com")
  - [ ] Enviar
  - ✅ Resultado esperado: "Nome contém padrões suspeitos de spam."
  - ⏱️ Tempo: 1 minuto

- [ ] **6. Teste de Rate Limiting**
  - [ ] Enviar 3 formulários normais do mesmo IP (mesma máquina) em rápida sucessão
  - [ ] 4º envio
  - ✅ Resultado esperado: "Muitos envios detectados. Tente novamente mais tarde."
  - ⏱️ Tempo: 2 minutos

- [ ] **7. Verificar Logs**
  ```sql
  -- No Supabase SQL Editor, executar:
  SELECT * FROM public.security_logs LIMIT 10;
  SELECT * FROM public.rate_limits LIMIT 10;
  ```
  - [ ] `security_logs` tem registros
  - [ ] `rate_limits` tem registros do seu IP
  - ⏱️ Tempo: 1 minuto

## RECOMENDADO (Melhorar proteção)

- [ ] **8. Adicionar reCAPTCHA v3** (Invisível, sem cliques)
  - [ ] Ir para https://www.google.com/recaptcha/admin
  - [ ] Criar novo site com reCAPTCHA v3
  - [ ] Copiar **Site Key** e **Secret Key**
  - [ ] Adicionar ao `.env.local`:
    ```
    NEXT_PUBLIC_RECAPTCHA_SITE_KEY=sua_site_key
    RECAPTCHA_SECRET_KEY=sua_secret_key
    ```
  - [ ] Descomente código reCAPTCHA em `src/lib/security.ts` (quando estiver pronto)
  - ⏱️ Tempo: 10 minutos

- [ ] **9. Configurar Monitoramento**
  - [ ] Adicionar query ao painel `/admin` para mostrar:
    - [ ] Contagem de bloqueios por rate limit
    - [ ] Contagem de spam detectado
    - [ ] IPs mais ativos
  - ⏱️ Tempo: 20 minutos (opcional, pode fazer depois)

- [ ] **10. Configurar Alertas** (Opcional)
  - [ ] Se spam score > 0.8, enviar email para o anfitrião
  - [ ] Se mais de 10 bloqueios/hora, alertar
  - ⏱️ Tempo: 30 minutos (pode usar Supabase Functions + SendGrid)

## MONITORAMENTO CONTÍNUO

- [ ] **Diariamente** (nos primeiros dias)
  ```sql
  SELECT * FROM public.security_logs
  WHERE created_at > now() - interval '24 hours'
  ORDER BY created_at DESC;
  ```

- [ ] **Responder a Incidentes**
  - [ ] Se muitos bloqueios: Aumentar `RATE_LIMIT_PER_IP_HOUR`
  - [ ] Se muito spam: Adicionar mais palavras-chave
  - [ ] Se ataque coordenado: Bloquear IP manualmente no Supabase

---

## 📊 Sumário do que foi Implementado

| Medida | Status | Prioridade |
|--------|--------|-----------|
| Rate Limiting (3/hora) | ✅ Pronto | 🔴 Crítica |
| Detecção de Spam | ✅ Pronto | 🔴 Crítica |
| Logging de Segurança | ✅ Pronto | 🟡 Alta |
| Headers HTTP | ✅ Pronto | 🟡 Alta |
| Validação de Entrada | ✅ Pronto | 🟢 Média |
| reCAPTCHA v3 | ⏳ Estrutura pronta | 🟢 Média |
| Alertas por Email | ⏳ Não implementado | 🟢 Média |
| Painel de Monitoramento | ⏳ Não implementado | 🟢 Baixa |

---

## 🎯 Resultado Final

✅ **Depois de seguir este checklist:**
- Formulário protegido contra spam e abuso
- Rate limiting de 3 envios por IP/hora
- Detecção de padrões maliciosos
- Logging de atividades suspeitas
- Headers de segurança em todas as respostas
- 23 testes automatizados passando
- 100% testado e validado

🚀 **Você está pronto para lançar a festa de forma segura!**

---

## 💡 Dicas

- Se receber spam coordenado, aumente `RATE_LIMIT_PER_IP_HOUR` para 1-2
- Use `SELECT * FROM public.rate_limits WHERE blocked = true` para ver IPs bloqueados
- Para desbloquear alguém: `UPDATE public.rate_limits SET blocked = false WHERE ip_address = 'xxx'`
- Se quiser ser mais rigoroso: Mude `spamScore > 0.5` para `spamScore > 0.3` em `src/app/api/security-check/route.ts`

---

## 📞 Precisa de ajuda?

1. Leia [SECURITY.md](SECURITY.md) para instruções completas
2. Leia [SECURITY-IMPLEMENTATION.md](SECURITY-IMPLEMENTATION.md) para overview técnico
3. Verifique os testes em [tests/security.test.ts](tests/security.test.ts) para exemplos
4. Consulte a seção FAQ em [SECURITY.md](SECURITY.md) para cenários comuns
