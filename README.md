Estilume
Estilume é uma aplicação web completa para gerenciamento escolar, desenvolvida com Node.js (Express) no backend, MySQL como banco de dados e HTML, CSS e JavaScript puro no frontend.
O sistema oferece login com diferentes níveis de acesso (admin, professor, estudante), controle de turmas, disciplinas, tarefas, entregas, presenças e médias finais.
Sumário
Descrição Geral


Tecnologias Utilizadas


Banco de Dados


Frontend


Backend (API)
Descrição Geral
O Estilume foi criado com o objetivo de automatizar processos escolares e facilitar a comunicação entre alunos, professores e administradores.
 A plataforma permite:
Login de usuários com diferentes papéis.


Criação e listagem de turmas e disciplinas.


Registro de tarefas, entregas e presenças.


Upload de imagens de perfil e arquivos.


Exibição de médias e histórico de desempenho.


Tecnologias Utilizadas
Frontend
HTML


CSS


JavaScript


Backend
Node.js


Express.js


JWT (autenticação)


Multer (upload de arquivos)


Cors


MySQL


Banco de Dados
MySQL

Banco de Dados
O banco de dados estilume_db possui as seguintes tabelas principais:
Tabela
Descrição
Usuários
Armazena nome, email, senha, tipo (admin, professor, estudante) e imagem.
Disciplinas
Lista das matérias disponíveis.
Turmas
Armazena as turmas da escola.
Professor e Disciplinas
Relação entre professores e disciplinas.
Turma e Disciplinas
Relaciona turmas com professores de determinadas disciplinas.
Turma e Estudantes 
Liga os estudantes às suas turmas. 
Tarefas
Lista de atividades com título, descrição e data de entrega.
Entregas
Registra status, nota e arquivos enviados pelos alunos.
Presenças
Histórico de presença de cada aluno por data.
Médias Finais
Guarda a média final do aluno por disciplina.



Frontend
login.html e login.js
Contém o formulário de login.


Faz uma requisição POST para /usuario/login.


Salva o token e dados do usuário no localStorage.


Redireciona para index.html após login bem-sucedido.


index.html e script.js
Página inicial do usuário logado.


Mostra nome, tipo de perfil, turma e disciplinas.


Permite editar a foto de perfil.


Usuários admin ganham botões extras para gerenciar turmas e professores.


turma.html
Lista de alunos e professores da turma.


Usa abas (“Alunos” e “Professores”).


Interface baseada no tipo de usuário.


aluno.html
Mostra o histórico de tarefas e notas do estudante.


Inclui abas por trimestre (1º, 2º, 3º).


calendario.js
Cria dinamicamente um calendário navegável por meses.


Destaca o dia atual com a classe.



Backend (API)
O backend foi desenvolvido com Express.js e funciona como uma API RESTful, responsável por conectar o frontend ao banco de dados.
Todas as informações são trafegadas em formato JSON.
A seguir, um resumo textual das principais rotas e suas funções:
Usuários
O módulo de usuários controla todo o fluxo de autenticação e gerenciamento de perfis.
A API permite criar novos usuários, fazer login, editar informações, excluir contas e atualizar imagens de perfil.
Durante o login, é gerado um token JWT que autentica o usuário por 5 horas. As principais operações são:
Criação de usuário (/usuario/create)


Login (/usuario/login)


Listagem de usuários (/usuarios)


Edição e exclusão (/usuario/edit/:id e /usuario/delete/:id)


Upload e remoção de imagem de perfil (/usuario/uploadImage/:id e /usuarios/removeImage/:id)


Disciplinas
As rotas de disciplinas permitem que o administrador cadastre novas matérias, liste todas as existentes, edite nomes e exclua disciplinas obsoletas.
 Essas rotas são utilizadas posteriormente para associar professores às suas áreas de ensino.
Turmas
As turmas são gerenciadas de forma semelhante às disciplinas.
 A API oferece rotas para criar novas turmas, listar as existentes, renomear ou remover turmas.
 Além disso, é possível relacioná-las a professores e alunos, formando a estrutura completa do ambiente escolar.
Relações entre Professores, Disciplinas e Turmas
O backend também gerencia as relações entre professores e disciplinas (professor_disciplinas), bem como entre turmas e essas combinações (turma_disciplinas).
 Isso permite, por exemplo, registrar que o professor Ana Silva ministra História para a turma 1A.
Tarefas, Entregas e Presenças
Embora nem todas as rotas estejam listadas nos trechos principais, o servidor possui estrutura para gerenciar tarefas (com uploads de arquivos via Multer), registrar entregas de alunos e controlar presenças, armazenando todas essas informações no banco.
