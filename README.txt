README - Guia de Implementação do Sistema Podcast 

Pré-requisitos
Para executar este projeto localmente, você precisa ter o seguinte software instalado:

Python 3.x: (Recomendado 3.8 ou superior)

Pip: Gerenciador de pacotes do Python (geralmente incluído na instalação do Python).

Flask: Framework Web do Python para a API.

Navegador Web.

Estrutura do Projeto
O projeto é dividido em uma única pasta que contém tanto a API (Back-end) quanto os arquivos estáticos (Front-end):


── server.py             # Lógica da API (Flask, SQLite)
── podcast_db.sqlite     # Banco de dados (criado automaticamente)
── index.html            # Página principal de exibição dos episódios
── admin.html            # Página de administração (Login, Cadastro, CRUD)
── script.js             # Lógica JavaScript do index.html
── admin.js              # Lógica JavaScript do admin.html
── styles.css            # Estilos CSS de ambas as páginas

Guia de Instalação e Execução

Abra o terminal na pasta raiz do projeto e instale o Flask:

pip install flask flask-cors

Execução do Back-end (API)
O arquivo server.py inicializa o servidor Flask na porta 8080, cria o banco de dados podcast_db.sqlite e expõe as rotas da API.

Execute o comando no mesmo terminal:

python server.py

Credenciais de Acesso Padrão
O sistema utiliza o endpoint de registro/login de forma unificada. Se o usuário existir, ele faz login; se não existir, ele o cadastra.

Usuário Padrão (Sugestão): admin_padrao

Senha Padrão (Sugestão): 12345

Fluxo de Trabalho na Área Administrativa (admin.html)
Login: Insira o Usuário e Senha (ex: admin_padrao / 12345) no formulário.

Clique em "Cadastrar Novo Usuário / Fazer Login".

O status mudará para CONECTADO e o formulário de Cadastro de Episódios será exibido.

Logout: Clique no botão "Sair (Logout)" para remover as credenciais do navegador e desconectar.

Acesso ao Front-end (Site)
O Front-end é servido pelo próprio servidor Flask.

Abra seu navegador.

Acesse a página principal: http://127.0.0.1:8080/

Acesse a área administrativa: http://127.0.0.1:8080/admin.html

Ou acesse pela próprima page admin.html, ela leva para o site.