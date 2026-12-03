# Agenda Studio R.A

Agenda on-line do Studio R.A (Robervania Porto e Rosilene Leal). Site estático (HTML/CSS/JS) em `docs/`, banco e login no Supabase. Tudo no plano gratuito.

```
docs/            site (hospedado no GitHub Pages), ícones, manifesto e imagem de prévia
supabase/        schema.sql: tabelas, regras de segurança e dados iniciais
```

## Ver agora, sem configurar nada (modo demonstração)
Abra `docs/index.html` pelo GitHub Pages (ou `python3 -m http.server -d docs`). Com `docs/config.js` vazio o site roda com dados só no aparelho.
Login de teste do painel (`/#adm`): `rosilene@demo.com` ou `robervania@demo.com`, senha `demo`.

## Situação atual
- Banco criado no Supabase: projeto `studio-ra` (região São Paulo), com tabelas, regras de segurança, tempo real e cadastro aberto desligado.
- `docs/config.js` já aponta para esse projeto. A biblioteca do Supabase fica em `docs/vendor/` (versão 2.45.4), sem depender de CDN.
- Falta: criar os logins da Rosilene e da Robervania e ligar o GitHub Pages.

### Logins das profissionais
No Supabase: **Authentication > Users > Add user > Create new user**, com o e-mail dela, uma **senha provisória** e "Auto Confirm User" marcado. Em **User Metadata** (se aparecer) coloque `{"must_change": true}` para o painel pedir a troca no primeiro acesso. Depois, no **SQL Editor**:

```sql
insert into staff (email, professional_id) values
  (lower('EMAIL-DA-ROSILENE'), 'rosilene'),
  (lower('EMAIL-DA-ROBERVANIA'), 'robervania');
```

Cada uma troca a senha em **Ajustes > Trocar senha**. O e-mail gratuito do Supabase só entrega para membros da equipe do projeto; para "Esqueci minha senha" funcionar para elas, configure um SMTP próprio em Authentication > Emails (ex.: Resend, plano grátis).

## Colocar no ar de verdade (cerca de 15 minutos)

### 1. Banco e login (Supabase, grátis)
1. Crie uma conta em supabase.com e um projeto novo (região São Paulo).
2. **Authentication > Users > Add user**: crie o login da Rosilene e o da Robervania (e-mail e senha de cada uma). Marque "Auto Confirm User".
3. Abra `supabase/schema.sql`, troque `rosilene@EXEMPLO.com` e `robervania@EXEMPLO.com` (final do arquivo) pelos e-mails criados no passo 2.
4. **SQL Editor > New query**: cole o arquivo inteiro e clique **Run**.
5. **Project Settings > API**: copie a **Project URL** e a **anon public key** para `docs/config.js`.

A anon key é pública por desenho. Quem protege os dados são as regras do banco (RLS): a cliente só consegue criar reserva e ver quais horários estão ocupados, nunca nomes ou telefones; cada profissional lê e altera só a própria agenda.

### 2. Hospedagem (GitHub Pages, grátis)
No GitHub: **Settings > Pages > Build and deployment > Deploy from a branch**, branch `main`, pasta `/docs`. O endereço fica `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`. O painel é esse endereço terminando em `/#adm`.
(Depois dá para ligar um domínio próprio nas mesmas configurações.)


### 3. Prévia do link no WhatsApp
Para a imagem do Studio aparecer quando o link for compartilhado, abra `docs/index.html` e troque `content="og.png"` pelo endereço completo, por exemplo `content="https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/og.png"`.

### 4. Instalar como app no celular
O site já vem com ícone e manifesto. No Android (Chrome): menu ⋮ > **Adicionar à tela inicial**. No iPhone (Safari): **Compartilhar > Adicionar à Tela de Início**. Vale para clientes e para o painel das profissionais.

## Como funciona
- **Cliente:** escolhe profissional, serviço, dia e horário; informa nome, telefone e forma de pagamento (sem cadastro). A reserva é gravada no banco na hora, o horário some para as outras clientes (o banco impede reserva dupla) e aparece um botão para avisar a profissional no WhatsApp com a mensagem pronta.
- **Painel (`/#adm`):** cada profissional entra com o próprio e-mail e senha. Agenda ao vivo por horário (confirmar, concluir, cancelar, agendar manualmente, bloquear), serviços e valores, dias e horários de atendimento, folgas, WhatsApp e formas de pagamento.
- **Preço e status:** o banco ignora preço e status enviados pelo navegador da cliente e usa os cadastrados.

## Limites a saber
- **Aviso automático no WhatsApp:** o WhatsApp só permite envio automático pela API paga (Meta ou provedores). No plano gratuito, a cliente toca no botão e envia a mensagem pronta; a profissional também vê o pedido chegar ao vivo no painel.
- **Senha esquecida:** redefina em Supabase > Authentication > Users.
- **Plano gratuito do Supabase:** o projeto pausa após 7 dias sem nenhum acesso. Com uso normal não pausa.
- Não há proteção contra robôs no formulário. Se começar a receber reservas falsas, o próximo passo é incluir um captcha (Cloudflare Turnstile, grátis).
