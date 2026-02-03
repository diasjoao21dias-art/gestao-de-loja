# 📘 Manual de Instalação - DataSense ERP (Windows 10)

Este manual foi criado para ajudar você a instalar e configurar o sistema DataSense ERP no Windows 10, mesmo sem conhecimento técnico prévio. Siga cada passo com atenção.

---

## 📋 Índice
1. [Requisitos do Sistema](#requisitos-do-sistema)
2. [Instalação do Node.js](#1-instalação-do-nodejs)
3. [Instalação do PostgreSQL](#2-instalação-do-postgresql)
4. [Instalação do Git](#3-instalação-do-git)
5. [Configuração do Sistema DataSense](#4-configuração-do-sistema-datasense)
6. [Primeira Execução](#5-primeira-execução)
7. [Solução de Problemas](#6-solução-de-problemas)
8. [Backup e Manutenção](#7-backup-e-manutenção)

---

## Requisitos do Sistema

Antes de começar, verifique se seu computador atende aos requisitos mínimos:

- **Sistema Operacional**: Windows 10 (64-bit)
- **Processador**: Intel Core i3 ou equivalente
- **Memória RAM**: 4 GB (recomendado: 8 GB ou mais)
- **Espaço em Disco**: 5 GB livres
- **Conexão com Internet**: Necessária para instalação

---

## 1. Instalação do Node.js

O Node.js é a plataforma que executa o sistema. Siga os passos abaixo:

### Passo 1.1 - Download do Node.js

1. Abra seu navegador (Chrome, Firefox, Edge, etc.)
2. Acesse o site oficial: **https://nodejs.org/**
3. Na página inicial, você verá dois botões de download:
   - **LTS** (Long Term Support) - **ESCOLHA ESTA OPÇÃO** ✅
   - Current (versão mais recente)
4. Clique no botão **"LTS"** para baixar a versão recomendada
5. O arquivo será salvo na pasta "Downloads" (nome parecido com `node-v20.x.x-x64.msi`)

### Passo 1.2 - Instalação do Node.js

1. Vá até a pasta **Downloads** do seu computador
2. Dê um **duplo clique** no arquivo baixado (`node-v20.x.x-x64.msi`)
3. Se aparecer um aviso de segurança, clique em **"Sim"** ou **"Executar"**
4. O instalador será aberto. Siga os passos:
   - Clique em **"Next"** (Avançar)
   - Aceite os termos de licença e clique em **"Next"**
   - Mantenha o local de instalação padrão e clique em **"Next"**
   - Mantenha todas as opções marcadas (incluindo "Add to PATH") e clique em **"Next"**
   - Clique em **"Install"** (Instalar)
   - Aguarde a instalação (pode demorar alguns minutos)
   - Clique em **"Finish"** (Concluir)

### Passo 1.3 - Verificar a Instalação

1. Pressione as teclas **Windows + R** juntas
2. Digite `cmd` e pressione **Enter**
3. Uma janela preta (Prompt de Comando) será aberta
4. Digite o seguinte comando e pressione **Enter**:
   ```
   node --version
   ```
5. Você deve ver algo como `v20.x.x` (o número exato pode variar)
6. Digite outro comando e pressione **Enter**:
   ```
   npm --version
   ```
7. Você deve ver um número de versão (exemplo: `10.x.x`)

✅ **Se você viu os números de versão, o Node.js foi instalado corretamente!**

❌ **Se aparecer "comando não reconhecido"**, reinicie o computador e tente novamente.

---

## 2. Instalação do PostgreSQL

O PostgreSQL é o banco de dados que armazena todas as informações do sistema.

### Passo 2.1 - Download do PostgreSQL

1. Abra seu navegador
2. Acesse: **https://www.postgresql.org/download/windows/**
3. Clique no botão **"Download the installer"**
4. Você será redirecionado para o site da EnterpriseDB
5. Na tabela, procure a linha **"PostgreSQL 16.x"** (versão mais recente)
6. Clique no link **"Windows x86-64"** para baixar
7. O arquivo será salvo na pasta "Downloads" (nome parecido com `postgresql-16.x-windows-x64.exe`)

### Passo 2.2 - Instalação do PostgreSQL

1. Vá até a pasta **Downloads**
2. Dê um **duplo clique** no arquivo baixado (`postgresql-16.x-windows-x64.exe`)
3. Se aparecer um aviso de segurança, clique em **"Sim"** ou **"Executar"**
4. O instalador será aberto. Siga os passos:

   **Tela 1 - Welcome (Boas-vindas)**
   - Clique em **"Next"**

   **Tela 2 - Installation Directory (Local de instalação)**
   - Mantenha o local padrão: `C:\Program Files\PostgreSQL\16`
   - Clique em **"Next"**

   **Tela 3 - Select Components (Componentes)**
   - **IMPORTANTE**: Mantenha todas as opções marcadas:
     - ✅ PostgreSQL Server
     - ✅ pgAdmin 4
     - ✅ Stack Builder
     - ✅ Command Line Tools
   - Clique em **"Next"**

   **Tela 4 - Data Directory (Pasta de dados)**
   - Mantenha o local padrão: `C:\Program Files\PostgreSQL\16\data`
   - Clique em **"Next"**

   **Tela 5 - Password (Senha do super usuário)**
   - **MUITO IMPORTANTE**: Você precisará criar uma senha forte
   - Digite uma senha (exemplo: `Admin@2024`)
   - **ANOTE ESTA SENHA EM UM LUGAR SEGURO!** ✏️📝
   - Digite a mesma senha novamente no campo "Retype password"
   - Clique em **"Next"**

   **Tela 6 - Port (Porta)**
   - Mantenha o valor padrão: `5432`
   - Clique em **"Next"**

   **Tela 7 - Locale (Idioma)**
   - Selecione **"Portuguese, Brazil"** ou mantenha **"Default locale"**
   - Clique em **"Next"**

   **Tela 8 - Ready to Install (Pronto para instalar)**
   - Revise as configurações
   - Clique em **"Next"**
   - A instalação começará (pode demorar 5-10 minutos)

   **Tela 9 - Completing Setup (Concluindo)**
   - Desmarque a opção **"Launch Stack Builder at exit"**
   - Clique em **"Finish"**

### Passo 2.3 - Configurar o PostgreSQL

Agora vamos configurar o banco de dados para o sistema.

1. Pressione **Windows + R**
2. Digite `cmd` e pressione **Enter**
3. Na janela preta, digite o seguinte comando (troque `SUA_SENHA` pela senha que você anotou):
   ```
   "C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres
   ```
4. Pressione **Enter**
5. Digite a senha que você criou e pressione **Enter**
6. Você verá algo como `postgres=#` (isso significa que está conectado)

7. Agora vamos criar o banco de dados. Digite o seguinte comando:
   ```sql
   CREATE DATABASE datasense_erp;
   ```
8. Pressione **Enter**
9. Você deve ver a mensagem: `CREATE DATABASE`

10. Agora vamos criar um usuário para o sistema:
    ```sql
    CREATE USER datasense_user WITH PASSWORD 'datasense2024';
    ```
11. Pressione **Enter**
12. Você deve ver: `CREATE ROLE`

13. Vamos dar permissões ao usuário:
    ```sql
    GRANT ALL PRIVILEGES ON DATABASE datasense_erp TO datasense_user;
    ```
14. Pressione **Enter**
15. Você deve ver: `GRANT`

16. Para sair do PostgreSQL, digite:
    ```
    \q
    ```
17. Pressione **Enter**

✅ **Banco de dados configurado com sucesso!**

---

## 3. Instalação do Git

### 🤔 O que é o Git e para que serve?

**Em linguagem simples:**
O Git é como um "gerenciador de versões" para códigos de programação. Pense nele como um "controle de histórico" super avançado.

### 📦 Por que o sistema DataSense usa o Git?

O Git é usado neste sistema por **3 razões principais**:

1. **📥 Baixar o Código do Sistema**
   - O código do DataSense está armazenado em um repositório online (como se fosse uma "nuvem" especializada)
   - O Git permite baixar todo o código do sistema de forma organizada
   - É como fazer "download", mas de forma inteligente e completa

2. **🔄 Receber Atualizações Futuras**
   - Quando o sistema receber melhorias ou correções
   - Você poderá atualizar sua instalação facilmente com um comando
   - O Git baixa apenas o que mudou, economizando tempo e internet

3. **🛡️ Controle de Versão (Segurança)**
   - Se algo der errado após uma atualização
   - O Git permite voltar para a versão anterior que estava funcionando
   - É como um "Ctrl+Z" para todo o sistema

### ⚙️ O Git faz parte do funcionamento do sistema?

**NÃO!** O Git é apenas uma ferramenta de instalação e atualização. Depois que você instalar o sistema:
- O DataSense funciona **independentemente** do Git
- Você não precisa mexer no Git no dia a dia
- É só para instalar e atualizar quando necessário

### 📝 Resumo para leigos:

**Git = Ferramenta para baixar e atualizar o código do sistema de forma inteligente**

Agora vamos instalar:

### Passo 3.1 - Download do Git

1. Abra seu navegador
2. Acesse: **https://git-scm.com/download/win**
3. O download começará automaticamente
4. Se não começar, clique em **"Click here to download manually"**
5. O arquivo será salvo na pasta "Downloads" (nome parecido com `Git-2.x.x-64-bit.exe`)

### Passo 3.2 - Instalação do Git

1. Vá até a pasta **Downloads**
2. Dê um **duplo clique** no arquivo baixado
3. Se aparecer um aviso de segurança, clique em **"Sim"**
4. O instalador será aberto. Siga os passos:
   - Clique em **"Next"** em todas as telas
   - **IMPORTANTE**: Na tela "Choosing the default editor", selecione **"Use Notepad as Git's default editor"**
   - Continue clicando em **"Next"** até chegar em **"Install"**
   - Clique em **"Install"** e aguarde
   - Clique em **"Finish"**

### Passo 3.3 - Verificar a Instalação

1. Pressione **Windows + R**
2. Digite `cmd` e pressione **Enter**
3. Digite:
   ```
   git --version
   ```
4. Pressione **Enter**
5. Você deve ver algo como `git version 2.x.x`

✅ **Git instalado com sucesso!**

---

## 4. Configuração do Sistema DataSense

Agora vamos baixar e configurar o sistema.

### Passo 4.1 - Criar Pasta para o Sistema

1. Abra o **Explorador de Arquivos** (ícone de pasta na barra de tarefas)
2. Vá até **Este Computador** > **Disco Local (C:)**
3. Clique com o botão direito em uma área vazia
4. Selecione **"Novo"** > **"Pasta"**
5. Dê o nome: `DataSense`
6. Pressione **Enter**

### Passo 4.2 - Descompactar o Sistema

1. Localize o arquivo ZIP do sistema que você recebeu (exemplo: `datasense-erp.zip`)
2. Clique com o botão direito no arquivo ZIP
3. Selecione **"Extrair tudo..."**
4. No campo "Os arquivos serão extraídos para esta pasta", clique em **"Procurar"**
5. Navegue até `C:\DataSense`
6. Clique em **"Selecionar pasta"**
7. Clique em **"Extrair"**
8. Aguarde a extração (pode demorar alguns minutos)

### Passo 4.3 - Instalar Ferramentas de Compilação (CRÍTICO! ⚠️)

---

🚨 **ATENÇÃO: ESTE É O PASSO MAIS IMPORTANTE DE TODO O MANUAL!** 🚨

**POR QUE ISSO É NECESSÁRIO?**
O sistema usa a biblioteca "Canvas" para gerar etiquetas, QR Codes e códigos de barras. Esta biblioteca precisa ser **compilada** no seu computador Windows, e para isso precisa de ferramentas especiais que a Microsoft fornece gratuitamente.

**O QUE ACONTECE SE EU PULAR ESTE PASSO?**
❌ As etiquetas NÃO vão funcionar  
❌ Você verá erro ao tentar gerar etiquetas de produtos  
❌ O sistema vai parecer funcionar, mas a função de etiquetas ficará quebrada  

---

#### 🔧 MÉTODO 1: Instalação Automática (Mais Fácil)

Este método instala tudo automaticamente, mas **pode falhar** em alguns computadores.

1. **Abra o Prompt de Comando como Administrador**:
   
   📸 **VEJA AS IMAGENS PASSO A PASSO:**
   
   - Clique no botão **Iniciar** (logo do Windows no canto inferior esquerdo)
   - Digite `cmd` (sem pressionar Enter ainda!)
   - Você verá aparecer **"Prompt de Comando"** nos resultados
   - **CLIQUE COM O BOTÃO DIREITO** em cima de "Prompt de Comando"
   - Selecione **"Executar como administrador"**
   - Uma janela de segurança aparecerá perguntando "Deseja permitir que este app faça alterações?"
   - Clique em **"Sim"**
   - A janela preta do Prompt de Comando será aberta

2. **Instale as ferramentas de compilação:**
   
   - Na janela preta que abriu, digite exatamente isso:
     ```
     npm install -g windows-build-tools
     ```
   - Pressione **Enter**
   
3. **AGUARDE A INSTALAÇÃO (15 a 45 minutos):**
   
   ⏰ **IMPORTANTE**: Este processo demora MUITO! Seja paciente!
   
   Durante a instalação você verá mensagens como:
   - `Downloading Python...`
   - `Downloading Visual Studio Build Tools...`
   - Barras de progresso
   - Muitas mensagens passando na tela
   
   ⚠️ **NÃO FECHE A JANELA!** Mesmo que pareça travado, deixe aberto!
   
4. **VERIFIQUE SE DEU CERTO:**
   
   ✅ Se a instalação funcionou, você verá no final:
   - `Successfully installed Python 2.7`
   - `Successfully installed Visual Studio Build Tools`
   
   ❌ Se der erro ou não aparecer essas mensagens, **VÁ PARA O MÉTODO 2 ABAIXO!**

---

#### 🔧 MÉTODO 2: Instalação Manual (Mais Confiável)

**USE ESTE MÉTODO SE:**
- O Método 1 deu erro
- A instalação travou e não concluiu
- Você quer garantir que vai funcionar

Este método demora mais, mas é **MUITO MAIS CONFIÁVEL**.

1. **Baixe o Visual Studio Build Tools:**
   
   - Abra seu navegador (Chrome, Edge, Firefox, etc.)
   - Acesse este site: **https://visualstudio.microsoft.com/pt-br/downloads/**
   - Role a página para baixo até encontrar a seção **"Ferramentas para Visual Studio"**
   - Procure por **"Build Tools para Visual Studio 2022"** (ou a versão mais recente)
   - Clique no botão **"Download"** ao lado dele
   - Um arquivo chamado `vs_BuildTools.exe` (ou similar) será baixado

2. **Execute o instalador:**
   
   - Vá até a pasta **Downloads**
   - Dê **duplo clique** no arquivo `vs_BuildTools.exe` que você baixou
   - Se aparecer aviso de segurança, clique em **"Sim"** ou **"Executar"**
   - O instalador do Visual Studio será aberto (tela roxa/azul)

3. **Selecione os componentes corretos:**
   
   🎯 **ESTE É O PASSO MAIS IMPORTANTE!**
   
   - Na tela do instalador, você verá várias caixas com opções
   - Procure e **MARQUE** a caixa chamada:
     
     ✅ **"Desenvolvimento para desktop com C++"**
     
   - **NÃO selecione outras opções!** Só essa é necessária.
   - Verifique novamente se a opção está marcada (terá um ✓ ao lado)

4. **Instale:**
   
   - No canto inferior direito da tela, clique no botão **"Instalar"**
   - A instalação começará e pode demorar de **30 a 90 minutos**
   - Você verá barras de progresso e o tamanho do download (pode ser vários GB)
   
   ☕ **DICA**: Vá tomar um café! Este processo é demorado mas é essencial!
   
   ⚠️ **NÃO DESLIGUE O COMPUTADOR!** Deixe a instalação completar.

5. **Finalize:**
   
   - Quando terminar, você verá "Instalação concluída com êxito"
   - Clique em **"Fechar"**
   - **REINICIE O COMPUTADOR** antes de continuar

---

#### ✅ Como saber se tudo está correto?

Depois de completar o Método 1 OU o Método 2:

1. Abra um novo Prompt de Comando (não precisa ser administrador)
2. Digite: `node -v`
3. Pressione Enter
4. Você deve ver a versão do Node (exemplo: `v20.11.0`)

✅ **Pronto!** Agora você pode continuar para o Passo 4.4

---

#### 🆘 AINDA DEU ERRO?

Se mesmo depois do Método 2 você tiver problemas:

1. **Verifique se o Windows está atualizado:**
   - Vá em Configurações > Atualização e Segurança
   - Instale todas as atualizações pendentes
   - Reinicie o computador

2. **Verifique espaço em disco:**
   - Você precisa de pelo menos 10 GB livres no disco C:
   - Limpe arquivos temporários se necessário

3. **Tente instalar o Canvas manualmente mais tarde:**
   - Continue com os próximos passos do manual
   - Quando chegar no `npm install`, se der erro, tente:
     ```
     npm install --force
     ```

### Passo 4.4 - Instalar as Dependências do Sistema

Agora vamos instalar as bibliotecas do sistema:

1. **Abra um novo Prompt de Comando normal** (não precisa ser administrador):
   - Pressione **Windows + R**
   - Digite `cmd` e pressione **Enter**

2. Digite o seguinte comando:
   ```
   cd C:\DataSense
   ```
3. Pressione **Enter**

4. Agora digite:
   ```
   npm install
   ```
5. Pressione **Enter**
6. **Aguarde!** Este processo pode demorar de 10 a 20 minutos
7. Durante a instalação, você verá muitas mensagens, incluindo:
   - Download de pacotes
   - **Compilação do Canvas** (biblioteca para gerar imagens e etiquetas)
   - **Compilação do bcrypt** (biblioteca de segurança)
8. Você verá mensagens como "node-gyp rebuild" - isso é normal e esperado
9. Se aparecer avisos (warnings) em amarelo, não se preocupe - são normais
10. Quando terminar, você verá algo como `added XXX packages`

⚠️ **Se a instalação falhar com erro relacionado ao Canvas ou Python**:
   - Certifique-se de que concluiu o Passo 4.3 corretamente
   - Tente novamente: `npm install --force`
   - Se ainda falhar, instale manualmente as ferramentas de build do Visual Studio

11. Agora vamos instalar as dependências do frontend:
    ```
    cd client
    ```
12. Pressione **Enter**
13. Digite:
    ```
    npm install
    ```
14. Pressione **Enter**
15. Aguarde novamente (mais 5-10 minutos)
16. Quando terminar, digite:
    ```
    cd ..
    ```
17. Pressione **Enter** (para voltar à pasta principal)

✅ **Dependências instaladas com sucesso!**

### 📦 Bibliotecas Importantes Instaladas

Durante o processo de instalação, as seguintes bibliotecas críticas foram instaladas:

**Para Geração de Etiquetas e Códigos:**
- ✅ **Canvas** - Gera imagens, QR Codes e códigos de barras
- ✅ **JsBarcode** - Cria códigos de barras para produtos
- ✅ **QRCode** - Gera QR Codes para etiquetas e catálogos

**Para Segurança:**
- ✅ **bcryptjs** - Criptografia de senhas
- ✅ **jsonwebtoken** - Autenticação segura

**Para Exportação:**
- ✅ **jsPDF** - Gera arquivos PDF
- ✅ **ExcelJS** - Gera planilhas Excel

**Para Banco de Dados:**
- ✅ **pg** - Conexão com PostgreSQL
- ✅ **Drizzle ORM** - Gerenciamento do banco de dados

Todas essas bibliotecas são essenciais para o funcionamento completo do sistema!

### Passo 4.5 - Configurar as Variáveis de Ambiente

Agora vamos configurar a conexão com o banco de dados.

1. Ainda na janela do Prompt de Comando (se fechou, abra novamente e digite `cd C:\DataSense`)
2. Digite o seguinte comando:
   ```
   notepad .env
   ```
3. Pressione **Enter**
4. Uma mensagem aparecerá: **"Deseja criar um novo arquivo?"**
5. Clique em **"Sim"**
6. O Bloco de Notas será aberto
7. Digite as seguintes linhas (substitua `SUA_SENHA_POSTGRES` pela senha que você anotou):
   ```
   DATABASE_URL=postgresql://datasense_user:datasense2024@localhost:5432/datasense_erp
   JWT_SECRET=chave-super-secreta-datasense-2024-altere-isto-em-producao
   NODE_ENV=production
   PORT=3000
   ```
8. Clique em **"Arquivo"** > **"Salvar"**
9. Feche o Bloco de Notas

### Passo 4.6 - Criar as Tabelas e Dados Iniciais do Banco de Dados

Agora vamos criar todas as tabelas e popular o banco com dados iniciais:

1. Na janela do Prompt de Comando (certifique-se de que está em `C:\DataSense`)
2. Digite:
   ```
   npm run db:push
   ```
3. Pressione **Enter**
4. Aguarde alguns segundos
5. Você deve ver a mensagem: **"Tabelas criadas com sucesso!"**

6. Agora vamos criar os dados iniciais. Digite:
   ```
   node server/seed.js
   ```
7. Pressione **Enter**
8. Você verá várias mensagens de criação:
   - ✅ Usuário administrador criado
   - ✅ Categorias criadas (Smartphones, Acessórios, Tablets, Smartwatches)
   - ✅ Marcas criadas (Apple, Samsung, Xiaomi, Motorola, LG)
   - ✅ Clientes de exemplo criados
   - ✅ Unidade matriz criada
   - ✅ Categorias financeiras criadas
   - ✅ Configuração fiscal criada (modo homologação/teste)
   - ✅ Modelo de etiqueta padrão criado

9. No final, você verá as **credenciais de acesso**:
   ```
   📌 Para fazer login, use:
      Email: admin@erp.com
      Senha: admin123
   ```
   **ANOTE ESTAS CREDENCIAIS!** ✏️📝

✅ **Banco de dados preparado com dados iniciais!**

### 📊 O que foi criado no banco de dados?

O sistema criou automaticamente:

**Usuário Administrador:**
- Email: admin@erp.com
- Senha: admin123
- Permissões: Acesso total a todos os módulos

**Categorias de Produtos:**
- Smartphones
- Acessórios  
- Tablets
- Smartwatches

**Marcas:**
- Apple
- Samsung
- Xiaomi
- Motorola
- LG

**Clientes de Exemplo:**
- João Silva
- Maria Santos
- Pedro Oliveira

**Configurações Financeiras:**
- Categorias de entrada (Vendas, Serviços)
- Categorias de saída (Fornecedores, Salários, Aluguel, Contas)
- Formas de pagamento (Dinheiro, Cartão Débito, Cartão Crédito, PIX, Boleto)

**Configurações Fiscais:**
- Regime: Simples Nacional
- Modo: Homologação (teste)
- Alíquota ICMS: 18%
- Alíquota ISS: 5%

**Modelo de Etiqueta Padrão:**
- Tamanho: 50mm x 30mm
- Campos: Nome do produto, Preço
- Com código de barras

Todos esses dados podem ser editados, removidos ou complementados através do sistema!

---

## 5. Primeira Execução

### Passo 5.1 - Iniciar o Sistema

1. Na janela do Prompt de Comando (em `C:\DataSense`)
2. Digite:
   ```
   npm run dev
   ```
3. Pressione **Enter**
4. O sistema começará a iniciar
5. Você verá várias mensagens, incluindo:
   - `Servidor rodando na porta 3000`
   - `VITE v7.x.x ready in XXXms`
   - `Local: http://localhost:5000/`

6. **NÃO FECHE A JANELA DO PROMPT DE COMANDO!** O sistema está rodando nela.

### Passo 5.2 - Acessar o Sistema

1. Abra seu navegador de internet (Chrome, Firefox, Edge, etc.)
2. Na barra de endereços, digite:
   ```
   http://localhost:5000
   ```
3. Pressione **Enter**
4. A tela de login do DataSense ERP aparecerá! 🎉

### Passo 5.3 - Primeiro Acesso

Agora você já pode fazer login com as credenciais criadas automaticamente:

1. Na tela de login, digite:
   - **Email**: `admin@erp.com`
   - **Senha**: `admin123`
2. Clique em **"Entrar"**
3. Você será redirecionado para o dashboard do sistema!
4. **IMPORTANTE**: Na primeira vez que acessar, vá em **Configurações** > **Meu Perfil** e altere a senha padrão para uma senha mais segura.

✅ **Sistema em funcionamento!**

---

## 6. Solução de Problemas

### Problema 1: "Comando não reconhecido" ao instalar

**Causa**: O Node.js não foi adicionado ao PATH do Windows

**Solução**:
1. Reinicie o computador
2. Se não resolver, reinstale o Node.js
3. Durante a instalação, certifique-se de que a opção **"Add to PATH"** está marcada

---

### Problema 2: Erro ao conectar ao banco de dados

**Causa**: PostgreSQL não está rodando ou senha incorreta

**Solução**:
1. Pressione **Windows + R**
2. Digite `services.msc` e pressione **Enter**
3. Procure por **"postgresql-x64-16"** na lista
4. Clique com o botão direito e selecione **"Iniciar"**
5. Se já estiver iniciado, clique em **"Reiniciar"**
6. Verifique o arquivo `.env` e confirme se a senha está correta

---

### Problema 3: Porta 5000 já está em uso

**Causa**: Outro programa está usando a porta 5000

**Solução**:
1. Abra o arquivo `client/vite.config.js` com o Bloco de Notas
2. Encontre a linha `port: 5000`
3. Mude para outro número, como `port: 5001`
4. Salve o arquivo
5. Reinicie o sistema
6. Acesse `http://localhost:5001` no navegador

---

### Problema 4: Erro "npm install" falha

**Causa**: Problema com conexão de internet ou cache do npm

**Solução**:
1. Certifique-se de que está conectado à internet
2. Abra o Prompt de Comando
3. Digite:
   ```
   npm cache clean --force
   ```
4. Pressione **Enter**
5. Tente instalar novamente:
   ```
   npm install
   ```

---

### Problema 5: Sistema muito lento

**Causa**: Computador com pouca memória RAM

**Solução**:
1. Feche outros programas que estejam abertos
2. Reinicie o computador antes de iniciar o sistema
3. Se possível, aumente a memória RAM do computador

---

### Problema 6: ❌ ERRO AO GERAR ETIQUETAS (Problema Mais Comum!)

---

🚨 **ESTE É O ERRO MAIS COMUM EM INSTALAÇÕES WINDOWS!**

**SINTOMAS - Você está com este problema se:**
- ❌ Ao tentar gerar etiquetas, aparece mensagem de erro
- ❌ Ao tentar salvar modelo de etiqueta, dá erro
- ❌ O sistema funciona, mas a parte de etiquetas não
- ❌ Aparece erro mencionando "Canvas" ou "node-gyp"

**🔍 DIFERENÇAS ENTRE WINDOWS E REPLIT/LINUX:**

| Ambiente | Erro que Aparece | O que Fazer |
|----------|------------------|-------------|
| **Windows** | "MSBuild.exe not found"<br>"Python not found"<br>"node-gyp rebuild failed" | Instalar **Visual Studio Build Tools**<br>(veja ETAPA 1 abaixo) |
| **Replit/Linux** | "libuuid.so.1: cannot open shared object file"<br>"Error: ERR_DLOPEN_FAILED" | **Automático!** O Replit corrige sozinho ao instalar as dependências do sistema |

**⚠️ IMPORTANTE:**
- **No Windows**: Você PRECISA instalar ferramentas manualmente (Visual Studio Build Tools)
- **No Replit**: As dependências são instaladas automaticamente pelo sistema
- **Ambos precisam**: Da biblioteca Canvas para gerar etiquetas com QR codes e códigos de barras

**POR QUE ACONTECE NO WINDOWS:**
A biblioteca Canvas (que gera as etiquetas, QR codes e códigos de barras) **NÃO foi compilada corretamente** no seu Windows. Isso acontece porque você:
1. Pulou o Passo 4.3 do manual, OU
2. Fez o Passo 4.3 mas as ferramentas não instalaram corretamente

---

#### 🔧 SOLUÇÃO PASSO A PASSO:

**ETAPA 1: Instale as Ferramentas de Build (se ainda não fez)**

Volte ao **Passo 4.3 do manual** e siga o **MÉTODO 2** (Instalação Manual).

**IMPORTANTE**: Certifique-se de selecionar **"Desenvolvimento para desktop com C++"** durante a instalação do Visual Studio Build Tools. Esta opção é OBRIGATÓRIA para compilar o Canvas no Windows.

É OBRIGATÓRIO instalar o Visual Studio Build Tools! Siga exatamente:

1. Baixe: **https://visualstudio.microsoft.com/pt-br/downloads/**
2. Procure: **"Build Tools para Visual Studio 2022"**
3. Baixe e execute o instalador
4. **MARQUE APENAS**: ✅ "Desenvolvimento para desktop com C++"
5. Clique em **Instalar** e aguarde (30-90 minutos)
6. **REINICIE O COMPUTADOR** quando terminar

---

**ETAPA 2: Limpe e Reinstale o Canvas**

Depois de ter as Build Tools instaladas:

1. Abra o Prompt de Comando (não precisa ser administrador)

2. Navegue até a pasta do sistema:
   ```
   cd C:\DataSense
   ```

3. Remova a instalação antiga do Canvas:
   ```
   npm uninstall canvas
   ```
   Pressione Enter e aguarde

4. Limpe o cache do npm:
   ```
   npm cache clean --force
   ```
   Pressione Enter e aguarde

5. Reinstale o Canvas do zero:
   ```
   npm install canvas --build-from-source
   ```
   Pressione Enter e **AGUARDE!** (pode demorar 5-15 minutos)

6. Durante a instalação você verá:
   - `node-gyp rebuild` - mensagens de compilação
   - Barras de progresso
   - Muitas mensagens técnicas (isso é NORMAL!)

7. No final, você deve ver `added 1 package` (ou similar) **SEM ERROS EM VERMELHO**

---

**ETAPA 3: Verifique se o Canvas foi instalado corretamente**

1. No mesmo Prompt de Comando, digite:
   ```
   npm list canvas
   ```

2. Você deve ver algo como:
   ```
   erp-system@1.0.0 C:\DataSense
   └── canvas@3.2.0
   ```

3. Se aparecer **"(empty)"** ou erro, repita a ETAPA 2

---

**ETAPA 4: Reinstale TODAS as dependências do sistema**

Para garantir que tudo está funcionando:

1. Ainda na pasta `C:\DataSense`, digite:
   ```
   npm install
   ```

2. Aguarde a instalação completar (5-10 minutos)

3. Se aparecer algum erro relacionado ao Canvas:
   ```
   npm install --force
   ```

---

**ETAPA 5: Teste o Sistema**

1. Feche o Prompt de Comando onde o sistema está rodando:
   - Pressione **Ctrl + C** duas vezes
   - Se não fechar, feche a janela

2. Abra um novo Prompt de Comando

3. Navegue até a pasta:
   ```
   cd C:\DataSense
   ```

4. Inicie o sistema novamente:
   ```
   npm run dev
   ```

5. Aguarde as mensagens:
   - `Servidor rodando na porta 3000`
   - `VITE ready in XXXms`

6. Abra o navegador em `http://localhost:5000`

7. Faça login no sistema

8. **TESTE A GERAÇÃO DE ETIQUETAS:**
   - Vá em **Etiquetas** > **Modelos de Etiquetas**
   - Tente criar um modelo novo
   - Se conseguir salvar sem erro: ✅ **RESOLVIDO!**
   - Tente gerar etiquetas de um produto
   - Se funcionar: ✅ **TUDO FUNCIONANDO!**

---

#### 🆘 AINDA NÃO FUNCIONOU?

Se seguiu TODOS os passos acima e ainda dá erro:

**Checklist de Verificação:**

❓ **Você instalou o Visual Studio Build Tools?**
   - Vá em Configurações > Aplicativos > Aplicativos e recursos
   - Procure por "Microsoft Visual Studio Build Tools"
   - Se não encontrar: INSTALE conforme Passo 4.3 MÉTODO 2

❓ **Você selecionou "Desenvolvimento para desktop com C++" durante a instalação?**
   - Esta opção é OBRIGATÓRIA
   - Se não selecionou: Execute o instalador novamente e marque esta opção

❓ **Você reiniciou o computador após instalar as Build Tools?**
   - O Windows precisa carregar as novas ferramentas
   - REINICIE antes de continuar

❓ **O Windows está atualizado?**
   - Vá em Configurações > Atualização e Segurança
   - Instale TODAS as atualizações pendentes
   - Reinicie o computador

❓ **Tem espaço suficiente no disco C:?**
   - Precisa de pelo menos 15 GB livres
   - Limpe arquivos temporários se necessário

---

#### 📋 MENSAGENS DE ERRO COMUNS E SOLUÇÕES

**Erro: "libuuid.so.1: cannot open shared object file"**
- **O que significa**: Biblioteca não encontrada (este erro é ESPECÍFICO do Linux/Replit)
- **No Windows**: Este erro NÃO aparece! No Windows você verá outros erros relacionados ao Canvas
- **Se estiver instalando no Replit**: Este é o erro que você verá! Mas no Replit a correção é automática
- **Solução no Windows**: Execute `npm install canvas --build-from-source`

**Erro: "MSBuild.exe not found" ou "Python not found"**
- **O que significa**: Ferramentas de build não instaladas
- **Solução**: Instale o Visual Studio Build Tools (Passo 4.3 MÉTODO 2)

**Erro: "node-gyp rebuild failed"**
- **O que significa**: Falha na compilação do Canvas
- **Solução**: 
  1. Verifique se instalou "Desenvolvimento para desktop com C++"
  2. Reinstale o Node.js (versão LTS mais recente)
  3. Reinstale o Canvas: `npm install canvas --build-from-source`

**Erro: "Cannot find module 'canvas'"**
- **O que significa**: Canvas não está instalado
- **Solução**: Execute `npm install canvas --save`

**Erro ao gerar etiquetas: "Erro ao gerar etiquetas HTML"**
- **O que significa**: Canvas não consegue gerar as imagens
- **Solução**: Siga TODAS as etapas de 1 a 5 acima

---

#### 💡 DICA IMPORTANTE - PREVENIR PROBLEMAS

**Para evitar problemas com Canvas no futuro:**

1. ✅ **SEMPRE instale as Build Tools ANTES de instalar o sistema**
2. ✅ **Use o Node.js versão LTS** (não a versão "Current")
3. ✅ **Mantenha o Windows atualizado**
4. ✅ **NÃO mova a pasta C:\DataSense** depois de instalar
5. ✅ **Se reinstalar o Node.js**, reinstale também as dependências do sistema

**Ao atualizar o sistema no futuro:**
- Antes de atualizar: Faça backup da pasta C:\DataSense
- Após atualizar: Execute `npm install` novamente
- Se aparecer erro do Canvas: Execute `npm install canvas --build-from-source`

---

### Problema 7: Etiquetas saindo com texto cortado ou apagado no lado direito

**Sintomas:**
- O texto nas etiquetas aparece cortado no lado direito
- Preços aparecem incompletos (ex: "R$ 50,0" ao invés de "R$ 50,00")
- Nome do produto aparece cortado quando há QR Code na etiqueta
- Caracteres finais das palavras estão apagados

**Causa:**
Problema de layout quando a etiqueta tem QR Code - o espaço disponível para o texto não estava sendo calculado corretamente.

**Solução:**
Esta correção JÁ foi aplicada na versão mais recente do sistema. Se você ainda está vendo este problema:

1. **Certifique-se de ter a versão mais recente:**
   - Abra o Prompt de Comando
   - Navegue até a pasta do sistema: `cd C:\DataSense`
   - Pare o sistema (Ctrl + C)
   - Atualize os arquivos do servidor:
     ```
     npm install
     ```

2. **Ajuste o modelo de etiqueta:**
   - Entre no sistema
   - Vá em **Etiquetas** > **Modelos de Etiquetas**
   - Edite seu modelo de etiqueta
   - **Reduza ligeiramente o tamanho do QR Code** se ele estiver muito grande
   - **Aumente a largura da etiqueta em 2-3mm** se possível
   - **Ajuste as margens**: Use margens menores (ex: 2mm em vez de 5mm)
   - Salve e teste novamente

3. **Configure corretamente a impressora:**
   - Use as medidas EXATAS da sua etiqueta física
   - Se a etiqueta física é 50mm x 30mm, configure EXATAMENTE 50mm x 30mm
   - Não adicione margens extras na configuração da etiqueta

4. **Para etiquetas com muito texto:**
   - Reduza o tamanho da fonte dos campos
   - Considere usar abreviações (ex: "Smartphone" → "Smart.")
   - Remova campos menos importantes

---

### Problema 8: Erro ao criar dados iniciais (seed.js)

**Causa**: Banco de dados já possui dados ou colunas faltando

**Sintomas**:
- Mensagem "Usuário administrador já existe"
- Erro "column does not exist"

**Solução**:

1. **Se o usuário já foi criado**, você pode ignorar avisos de "já existe"

2. **Se aparecer erro de coluna faltando**:
   ```
   cd C:\DataSense
   npm run db:push --force
   node server/seed.js
   ```

3. **Se quiser recriar tudo do zero** (⚠️ CUIDADO - apaga todos os dados!):
   - Faça backup primeiro se tiver dados importantes
   - No Prompt de Comando, conecte ao PostgreSQL:
     ```
     "C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres
     ```
   - Digite a senha do PostgreSQL
   - Digite: `DROP DATABASE datasense_erp;`
   - Digite: `CREATE DATABASE datasense_erp;`
   - Digite: `GRANT ALL PRIVILEGES ON DATABASE datasense_erp TO datasense_user;`
   - Digite: `\q` para sair
   - Volte ao DataSense e recrie tudo:
     ```
     cd C:\DataSense
     npm run db:push
     node server/seed.js
     ```

---

## 7. Backup e Manutenção

### Como fazer Backup do Banco de Dados

**Importante**: Faça backup regularmente para proteger seus dados!

1. Pressione **Windows + R**
2. Digite `cmd` e pressione **Enter**
3. Digite o seguinte comando (crie uma pasta `C:\Backups` antes):
   ```
   "C:\Program Files\PostgreSQL\16\bin\pg_dump.exe" -U datasense_user -d datasense_erp -F c -f "C:\Backups\backup_%date:~-4,4%%date:~-7,2%%date:~-10,2%.backup"
   ```
4. Pressione **Enter**
5. Digite a senha: `datasense2024`
6. Pressione **Enter**
7. O backup será criado em `C:\Backups\`

---

### Como Restaurar um Backup

1. Pressione **Windows + R**
2. Digite `cmd` e pressione **Enter**
3. Digite (substitua `NOME_DO_BACKUP.backup` pelo nome real do arquivo):
   ```
   "C:\Program Files\PostgreSQL\16\bin\pg_restore.exe" -U datasense_user -d datasense_erp -c "C:\Backups\NOME_DO_BACKUP.backup"
   ```
4. Pressione **Enter**
5. Digite a senha: `datasense2024`
6. Pressione **Enter**

---

### Como Atualizar o Sistema

Quando receber uma nova versão do sistema:

1. Faça backup do banco de dados (veja acima)
2. Feche o sistema (feche a janela do Prompt de Comando)
3. Substitua os arquivos antigos pelos novos
4. Abra o Prompt de Comando
5. Digite:
   ```
   cd C:\DataSense
   npm install
   cd client
   npm install
   cd ..
   npm run db:push
   ```
6. Inicie o sistema normalmente: `npm run dev`

---

### Como Parar o Sistema

Para parar o sistema com segurança:

1. Na janela do Prompt de Comando onde o sistema está rodando
2. Pressione **Ctrl + C** (mantenha Ctrl pressionado e pressione C)
3. O sistema será encerrado
4. Você pode fechar a janela do Prompt de Comando

---

### Como Iniciar o Sistema Automaticamente

Para que o sistema inicie automaticamente quando o Windows iniciar:

1. Crie um arquivo chamado `iniciar_datasense.bat` em `C:\DataSense`
2. Edite o arquivo com o Bloco de Notas e adicione:
   ```batch
   @echo off
   cd C:\DataSense
   npm run dev
   ```
3. Salve e feche o arquivo
4. Pressione **Windows + R**
5. Digite `shell:startup` e pressione **Enter**
6. Copie o arquivo `iniciar_datasense.bat` para esta pasta
7. Reinicie o computador para testar

---

## 📞 Suporte e Ajuda

Se você encontrar algum problema que não está listado aqui:

1. **Anote exatamente a mensagem de erro** que apareceu
2. **Tire uma foto da tela** (pressione **Print Screen** ou **Windows + Shift + S**)
3. **Entre em contato** com o suporte técnico informando:
   - O que você estava fazendo quando o erro ocorreu
   - A mensagem de erro completa
   - A versão do Windows que você está usando

---

## ✅ Checklist Final

Antes de considerar a instalação concluída, verifique:

- [ ] Node.js instalado e funcionando (`node --version` mostra a versão)
- [ ] PostgreSQL instalado e rodando
- [ ] Banco de dados criado e configurado
- [ ] Git instalado (`git --version` mostra a versão)
- [ ] Sistema descompactado em `C:\DataSense`
- [ ] Dependências instaladas (`npm install` executado com sucesso)
- [ ] Arquivo `.env` criado e configurado
- [ ] Tabelas do banco de dados criadas (`npm run db:push` executado)
- [ ] Sistema iniciado (`npm run dev` executado)
- [ ] Acesso ao sistema via navegador (`http://localhost:5000`)
- [ ] Primeiro usuário administrador criado
- [ ] Backup do banco de dados configurado

---

## 🎓 Dicas Importantes

1. **Sempre faça backup** antes de atualizar o sistema
2. **Mantenha as senhas seguras** e anotadas em local seguro
3. **Não feche a janela do Prompt de Comando** enquanto estiver usando o sistema
4. **Reinicie o sistema pelo menos uma vez por semana** para melhor desempenho
5. **Mantenha o Windows atualizado** para segurança e estabilidade

---

## 📚 Glossário de Termos

- **Node.js**: Plataforma que executa o sistema
- **PostgreSQL**: Banco de dados que armazena as informações
- **Git**: Ferramenta para gerenciar código
- **npm**: Gerenciador de pacotes do Node.js
- **Prompt de Comando**: Janela preta onde digitamos comandos
- **localhost**: Endereço do seu próprio computador
- **Porta**: Canal de comunicação entre programas
- **PATH**: Lista de locais onde o Windows procura programas
- **Backup**: Cópia de segurança dos dados
- **.env**: Arquivo de configuração com variáveis sensíveis

---

**🎉 Parabéns! Você instalou o DataSense ERP com sucesso! 🎉**

Este manual foi criado com muito cuidado para ser o mais claro possível. Se você conseguiu seguir todos os passos, seu sistema está pronto para uso!

**Versão do Manual**: 1.0
**Data**: Outubro 2024
**Sistema**: DataSense ERP v1.0
