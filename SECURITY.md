# Implementação de Segurança - Formulário RSVP

## 📋 Resumo das Melhorias

Este documento descreve as boas práticas de segurança implementadas para proteger o formulário RSVP público contra spam, abuso e vulnerabilidades comuns.

---

## 🛡️ Medidas de Segurança Implementadas

### 1. **Rate Limiting**
- **Limite**: 3 submissões por IP por hora
- **Implementação**: Tabela `rate_limits` no Supabase
- **Comportamento**: IPs que excedem o limite são bloqueados por 1 hora
- **Resposta HTTP**: 429 (Too Many Requests)

### 2. **Detecção de Spam**
Análise heurística de padrões maliciosos:
- 🔗 Detecção de URLs
- ⚠️ Caracteres especiais excessivos
- 🔁 Padrões repetitivos (aaaaa)
- 🚫 Palavras-chave de spam conhecidas
- 📧 Padrões de injeção SQL simples

**Spam Score**: 0-1 (onde 1 é definitivamente spam)
- Score > 0.5: Registra como atividade suspeita
- Score > 0.8: Registra com severidade "high"

### 3. **Validação de Entrada**
- Rejeita nomes com apenas números
- Detecta e bloqueia tags HTML/JavaScript
- Valida caracteres especiais em nomes curtos
- Suporta acentos (nomes brasileiros)

### 4. **Headers de Segurança HTTP**
```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=(), microphone=(), camera=()
Content-Security-Policy: [política restritiva]
```

### 5. **Logging de Segurança**
Tabela `security_logs` para rastreamento:
- Submissões suspeitas
- Tentativas de bloqueio
- Spam score de cada submissão
- IP de origem
- Severidade (low, medium, high)

---

## 🚀 Próximos Passos (Recomendado)

### 1. **Executar Script de Segurança no Supabase**
```sql
-- Execute o arquivo supabase/security.sql no SQL Editor do seu projeto Supabase
-- Isso criará as tabelas necessárias
```

**Instrução passo a passo:**
1. Acesse seu projeto Supabase
2. Vá para **SQL Editor**
3. Clique em **New Query**
4. Copie e cole o conteúdo de [`supabase/security.sql`](supabase/security.sql)
5. Clique em **Run**
6. Verifique se as tabelas foram criadas em **Table Editor**

### 2. **Adicionar reCAPTCHA v3 (Opcional, Recomendado)**

Se desejar adicionar reCAPTCHA v3 (invisível, sem cliques do usuário):

1. **Obtenha as chaves:**
   - Acesse [Google reCAPTCHA Admin Console](https://www.google.com/recaptcha/admin)
   - Clique em **Create**
   - Escolha **reCAPTCHA v3**
   - Adicione seu domínio (ex: `example.com`)
   - Aceite os termos e clique em **Submit**
   - Copie as chaves (Site Key e Secret Key)

2. **Configure no `.env.local`:**
   ```
   NEXT_PUBLIC_RECAPTCHA_SITE_KEY=sua_site_key_aqui
   RECAPTCHA_SECRET_KEY=sua_secret_key_aqui
   ```

3. **Integre no formulário:**
   - A estrutura está pronta em `src/lib/security.ts`
   - Apenas descomente o código relacionado a reCAPTCHA quando estiver pronto

### 3. **Monitorar o Painel de Administrador**

A nova seção **Segurança** no painel `/admin` mostrará:
- Logs de atividades suspeitas
- IPs bloqueados
- Contagem de submissões por hora
- Taxa de spam detectado

---

## 📊 Arquivos Modificados

### Novos Arquivos
- **[`src/lib/security.ts`](src/lib/security.ts)** - Utilitários de segurança
- **[`src/app/api/security-check/route.ts`](src/app/api/security-check/route.ts)** - API de verificação
- **[`supabase/security.sql`](supabase/security.sql)** - Esquema do banco de dados
- **[`tests/security.test.ts`](tests/security.test.ts)** - Testes de segurança

### Arquivos Modificados
- **[`src/components/rsvp-form.tsx`](src/components/rsvp-form.tsx)** - Integração de verificação de segurança
- **[`next.config.ts`](next.config.ts)** - Headers de segurança

---

## 🧪 Testes

Todos os testes de segurança estão em [`tests/security.test.ts`](tests/security.test.ts).

Execute com:
```bash
npm test
```

Cobertura:
- ✅ Detecção de spam patterns
- ✅ Validação de entrada
- ✅ Extração de IP
- ✅ Headers de segurança

---

## ⚙️ Configuração Avançada

### Ajustar Limite de Rate Limiting

Edite `src/app/api/security-check/route.ts`:
```typescript
const RATE_LIMIT_PER_IP_HOUR = 3; // Mude este valor
```

### Ajustar Limiares de Spam

Edite `src/lib/security.ts`:
```typescript
// Mude os scores se necessário
if (validation.spamScore > 0.5) { // Mude 0.5 para ser mais/menos rigoroso
  // ...
}
```

### Palavras-chave de Spam Customizadas

Edite `detectSpamPatterns()` em `src/lib/security.ts`:
```typescript
const spamKeywords = [
  "palavra1",
  "palavra2",
  // ...
];
```

---

## 🔍 Monitoramento e Alertas

### Verificar Atividades Suspeitas

No Supabase SQL Editor:
```sql
-- Ver últimas atividades suspeitas
select * from public.security_logs
where created_at > now() - interval '24 hours'
order by created_at desc;

-- Ver IPs bloqueados
select * from public.rate_limits
where blocked = true;

-- Contar submissões por IP (últimas 24h)
select ip_address, count(*) as submissions
from public.rate_limits
where last_submission > now() - interval '24 hours'
group by ip_address
order by submissions desc;
```

### Desbloquear um IP Manualmente

```sql
-- Desbloquear um IP específico
update public.rate_limits
set blocked = false, block_reason = null
where ip_address = 'xxx.xxx.xxx.xxx';
```

---

## 🚨 Resposta a Incidentes

### Muitos Spam Detectados?

1. **Verificar logs:**
   ```sql
   select * from public.security_logs
   where severity = 'high'
   and created_at > now() - interval '1 hour';
   ```

2. **Bloquear IP manualmente:**
   ```sql
   insert into public.rate_limits (ip_address, blocked, block_reason)
   values ('attacker_ip', true, 'Manual block due to spam campaign');
   ```

3. **Aumentar rate limit temporariamente:**
   - Edite `RATE_LIMIT_PER_IP_HOUR` em `src/app/api/security-check/route.ts`
   - Redeploy a aplicação

4. **Adicionar reCAPTCHA:**
   - Se o spam continuar, implemente reCAPTCHA v3

---

## 📝 Notas de Privacidade

- IPs são armazenados apenas para rate limiting
- Nenhum dado pessoal além do nome, presença e música é coletado
- Logs de segurança são mantidos por razões de segurança apenas
- Dados de RSVP legítimos permanecem privados (apenas admins podem ler)

---

## ❓ FAQ

**P: Os usuários legítimos podem ser bloqueados?**
R: Sim, se superarem 3 submissões em 1 hora pelo mesmo IP. Eles podem tentar de outro dispositivo/rede ou aguardar 1 hora.

**P: Como o usuário sabe se foi bloqueado?**
R: Recebe mensagem: "Muitos envios detectados. Tente novamente mais tarde."

**P: O reCAPTCHA é obrigatório?**
R: Não. O sistema atual funciona bem com rate limiting + spam detection. reCAPTCHA é uma camada adicional opcional.

**P: Como verificar se a segurança está funcionando?**
R: Teste com um nome suspeito como "BUY NOW" ou envie múltiplas submissões do mesmo IP.

---

## 📞 Suporte

Se encontrar problemas:
1. Verifique os logs: `select * from public.security_logs`
2. Verifique o status do rate limiting: `select * from public.rate_limits`
3. Execute `npm test` para validar a lógica
4. Consulte o console do navegador para erros de cliente
