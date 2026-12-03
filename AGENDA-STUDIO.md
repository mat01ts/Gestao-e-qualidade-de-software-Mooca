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
- Falta só ligar o GitHub Pages (passo 2 abaixo).

### Login das profissionais
No painel (`/#adm`) cada uma toca no próprio nome e digita a senha. A senha não fica no código nem neste repositório (ele é público): só no Supabase. Cada uma pode trocar em **Ajustes > Trocar senha**; se alguém esquecer, redefina em Supabase > Authentication > Users.
Por baixo, o Supabase usa contas internas que nunca aparecem na tela, ligadas às agendas na tabela `staff`.

## Colocar no ar de verdade (cerca de 15 minutos)

### 1. Banco e login (Supabase, grátis)
1. Crie uma conta em supabase.com e um projeto novo (região São Paulo).
2. **Authentication > Users > Add user**: crie o login da Rosilene e o da Robervania (e-mail e senha de cada uma). Marque "Auto Confirm User".
3. Abra `supabase/schema.sql`, troque `rosilene@EXEMPLO.com` e `robervania@EXEMPLO.com` (final do arquivo) pelos e-mails criados no passo 2.
4. **SQL Editor > New query**: cole o arquivo inteiro e clique **Run**.
5. **Project Settings > API**: copie a **Project URL** e a **anon public key** para `docs/config.js`.

A anon key é pública por desenho. Quem protege os dados são as regras do banco (RLS): a cliente só consegue criar reserva e ver quais horários estão ocupados, nunca nomes ou telefones; cada profissional lê e altera só a própria agenda.

### 2. Hospedagem (GitHub Pages, grátis)
No GitHub: **Settings > Pages > Build and deployment > Deploy from a branch**, branch `main`, pasta `/docs`. Endereço atual: `https://mat01ts.github.io/studio-ra/` (o painel é esse endereço terminando em `#adm`). O Pages publica a raiz da branch; `index.html` da raiz redireciona para `docs/`.
(Depois dá para ligar um domínio próprio nas mesmas configurações.)


### 3. Prévia do link no WhatsApp
Já configurada com o endereço completo da imagem (`docs/og.png`). Se o endereço do site mudar (ex.: domínio próprio), atualize `og:image` em `index.html` e `docs/index.html`.

### 4. Instalar como app no celular
O site já vem com ícone e manifesto. No Android (Chrome): menu ⋮ > **Adicionar à tela inicial**. No iPhone (Safari): **Compartilhar > Adicionar à Tela de Início**. Vale para clientes e para o painel das profissionais.

## Segurança
O repositório é público e isso é seguro: não há senhas, tokens nem a chave de administrador do banco no código ou no histórico. A única chave no site (`anon`) é pública por desenho.

O que protege os dados (testado atacando o banco com a chave pública):
- A cliente só cria reserva e vê quais horários estão ocupados; não lê nomes, telefones nem logins.
- Ninguém sem login altera ou apaga reservas, serviços, WhatsApp, folgas ou formas de pagamento.
- Cadastro aberto desligado: só existem as contas criadas pelo dono.
- Preço e status vêm do banco, não do navegador. Telefone obrigatório.
- Contra robôs: no máximo 2 pedidos aguardando por telefone e 12 pedidos novos por hora por profissional (`supabase/seguranca.sql`).
- O site só carrega código dele mesmo (política de segurança no `docs/index.html`), e nomes digitados nunca viram código no painel.

Cuidados que dependem de vocês:
- Cada profissional deve usar uma senha forte e só dela (Ajustes > Trocar senha).
- Não colar tokens ou senhas em chats; o token usado na instalação deve ser apagado em Supabase > Account > Access Tokens.
- LGPD: as reservas guardam nome e telefone. Apague reservas antigas de tempos em tempos (SQL Editor: `delete from bookings where day < current_date - 180;`).

## Como funciona
- **Cliente:** escolhe profissional, serviço, dia e horário; informa nome, telefone e forma de pagamento (sem cadastro). A reserva é gravada no banco na hora, o horário some para as outras clientes (o banco impede reserva dupla) e aparece um botão para avisar a profissional no WhatsApp com a mensagem pronta.
- **Painel (`/#adm`):** cada profissional entra com o próprio e-mail e senha. Agenda ao vivo por horário (confirmar, concluir, cancelar, agendar manualmente, bloquear), serviços e valores, dias e horários de atendimento, folgas, WhatsApp e formas de pagamento.
- **Preço e status:** o banco ignora preço e status enviados pelo navegador da cliente e usa os cadastrados.

## Limites a saber
- **Aviso automático no WhatsApp:** o WhatsApp só permite envio automático pela API paga (Meta ou provedores). No plano gratuito, a cliente toca no botão e envia a mensagem pronta; a profissional também vê o pedido chegar ao vivo no painel.
- **Senha esquecida:** redefina em Supabase > Authentication > Users.
- **Plano gratuito do Supabase:** o projeto pausa após 7 dias sem nenhum acesso. Com uso normal não pausa.
- Não há proteção contra robôs no formulário. Se começar a receber reservas falsas, o próximo passo é incluir um captcha (Cloudflare Turnstile, grátis).
