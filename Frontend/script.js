document.addEventListener("DOMContentLoaded", () => {
  const usuario = JSON.parse(localStorage.getItem('usuario'));
  if (usuario) {
    document.getElementById("email").textContent = usuario.email || "sem email";
    document.getElementById("tipoPerfil").innerHTML = `Perfil de: <strong>${usuario.tipo || "sem tipo"}</strong>`;
    const helloUser = document.querySelector(".helloUserContainer h1");
    if (helloUser) helloUser.textContent = `Olá, ${usuario.nome || "Usuário"}`;
  }

  const btnLogout = document.getElementById("logout");
  if (btnLogout) {
    btnLogout.addEventListener("click", () => {
      localStorage.removeItem("usuario");
      window.location.href = "./login.html";
    });
  }

  // === LAYOUT DO ADMIN ===
  if (usuario?.tipo === "admin") {
    configurarLayoutAdmin();
    configurarTurmasAdmin();
  }

  function configurarLayoutAdmin() {
    // Oculta todas as seções existentes, exceto Página inicial
    document.querySelectorAll(".containerMenu .navSections").forEach(section => {
      const link = section.querySelector("a");
      if (!link) return;
      const href = link.getAttribute("href");
      if (href !== "./index.html") {
        section.style.display = "none";
      }
      if (href === "./historico.html") {
        section.style.display = "none";
      }
    });

    // Referência ao container do menu
    const menu = document.querySelector(".subContainerMenu");
    if (!menu) return;

    // --- Adiciona nav de Alunos ---
    const alunosNav = document.createElement("div");
    alunosNav.classList.add("navSections");
    alunosNav.innerHTML = `
      <img src="./icons/people-fill.svg" alt="">
      <a href="./alunos.html">Alunos</a>
    `;
    menu.insertBefore(alunosNav, document.getElementById("logout"));

    // --- Adiciona nav de Professores ---
    const profsNav = document.createElement("div");
    profsNav.classList.add("navSections");
    profsNav.innerHTML = `
      <img src="./icons/person-badge-fill.svg" alt="">
      <a href="./professores.html">Professores</a>
    `;
    menu.insertBefore(profsNav, document.getElementById("logout"));

    // Atualiza o título de boas-vindas
    const helloUser = document.querySelector(".helloUserContainer h1");
    if (helloUser) helloUser.textContent = `Olá, ${usuario.nome || "Administrador"}`;
    const tipoPerfil = document.getElementById("tipoPerfil");
    if (tipoPerfil) tipoPerfil.innerHTML = `Perfil de: <strong>Administrador</strong>`;
  }

  // === FUNÇÃO DE GERENCIAMENTO DE TURMAS (ADMIN) ===
  function configurarTurmasAdmin() {
    const turmaContainer = document.querySelector(".turmaContainer");
    const disciplinaTitulo = document.querySelector(".turmaContainer > p");
    const mainContainer = document.querySelector(".mainContentArea");

    if (!turmaContainer || !disciplinaTitulo || !mainContainer) return;

    // Oculta visualização normal de turmas
    turmaContainer.style.display = "none";

    // Muda texto para “Todas as Turmas”
    disciplinaTitulo.textContent = "Todas as Turmas";

    // Cria botão “Criar Turma”
    const btnCriarTurma = document.createElement("button");
    btnCriarTurma.textContent = "Criar nova turma";
    btnCriarTurma.id = "btnCriarTurma";
    btnCriarTurma.style.marginTop = "20px";
    btnCriarTurma.style.padding = "10px 20px";
    btnCriarTurma.style.border = "none";
    btnCriarTurma.style.borderRadius = "8px";
    btnCriarTurma.style.background = "#E36920";
    btnCriarTurma.style.color = "white";
    btnCriarTurma.style.cursor = "pointer";
    btnCriarTurma.style.fontWeight = "bold";
    btnCriarTurma.style.transition = "0.3s";

    btnCriarTurma.addEventListener("mouseover", () => {
      btnCriarTurma.style.background = "#c85817";
    });
    btnCriarTurma.addEventListener("mouseout", () => {
      btnCriarTurma.style.background = "#E36920";
    });

    // Insere o botão após o container de turmas
    mainContainer.appendChild(btnCriarTurma);

    // Função do botão
    btnCriarTurma.addEventListener("click", async () => {
      const nomeTurma = prompt("Digite o nome da nova turma:");
      if (!nomeTurma) return alert("Criação de turma cancelada.");

      try {
        const response = await fetch("http://localhost:3100/turma/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nome: nomeTurma })
        });

        const result = await response.json();
        if (!response.ok || !result.success) {
          return alert(result.message || "Erro ao criar turma.");
        }

        alert(`Turma '${nomeTurma}' criada com sucesso!`);
        window.location.reload();
      } catch (error) {
        console.error("Erro ao criar turma:", error);
        alert("Erro ao conectar ao servidor.");
      }
    });
  }

  // --- LÓGICA DE FOTO DE PERFIL ---
  const fileInput = document.getElementById('profileInput');
  const editButton = document.getElementById('editProfile');
  const perfilImg = document.getElementById('perfil');

  if (usuario?.imagemPerfil && perfilImg) {
    perfilImg.src = `http://localhost:3100/uploads/profile/${usuario.imagemPerfil}`;
  }

  if (editButton && fileInput) {
    editButton.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async () => {
      if (fileInput.files.length > 0) await addFotoPerfil();
    });
  }

  async function addFotoPerfil() {
    try {
      if (!usuario) return alert("Usuário não encontrado.");
      if (!fileInput) return alert("Elemento de upload não encontrado.");

      const file = fileInput.files?.[0];
      if (!file) return alert('Nenhuma imagem selecionada.');

      const formData = new FormData();
      formData.append('imagemPerfil', file);

      const response = await fetch(`http://localhost:3100/usuario/uploadImage/${usuario.id}`, {
        method: 'PUT',
        body: formData
      });

      const json = await response.json();
      if (!response.ok || !json.success) {
        return alert(json.message || 'Erro ao enviar foto de perfil.');
      }

      usuario.imagemPerfil = json.imagemPerfil;
      localStorage.setItem('usuario', JSON.stringify(usuario));
      if (perfilImg) perfilImg.src = `http://localhost:3100/uploads/profile/${json.imagemPerfil}`;
      alert('Foto de perfil atualizada com sucesso!');
    } catch (error) {
      console.error('Erro ao atualizar foto de perfil:', error);
      alert('Erro ao enviar foto de perfil. Tente novamente.');
    }
  }

  // --- Controle de exibição do Histórico de Presença ---
  const currentPage = window.location.pathname.split("/").pop();
  const navHistorico = document.querySelector('.navSections a[href="./historico.html"]')?.parentElement;
  if (navHistorico) {
    if (usuario?.tipo === "professor") {
      navHistorico.style.display = (currentPage === "aluno.html") ? "flex" : "none";
    } else if (usuario?.tipo === "estudante") {
      navHistorico.style.display = "flex";
    } else if (usuario?.tipo === "admin") {
      navHistorico.style.display = "none"; // admin nunca vê
    } else {
      navHistorico.style.display = "none";
    }
  }

  function configurarTurmasAdmin() {
    const turmaContainer = document.querySelector(".turmaContainer");
    const disciplinaTitulo = document.querySelector(".turmaContainer > p");
    const mainContainer = document.querySelector(".mainContentArea");
  
    if (!turmaContainer || !disciplinaTitulo || !mainContainer) return;
  
    // Oculta visualização normal de turmas
    turmaContainer.style.display = "none";
  
    // Muda texto para “Todas as Turmas”
    disciplinaTitulo.textContent = "Todas as Turmas";
  
    // === MODAL DE CRIAÇÃO DE TURMA ===
    const modalOverlay = document.createElement("div");
    modalOverlay.id = "modalOverlay";
    Object.assign(modalOverlay.style, {
      position: "fixed",
      top: 0,
      left: 0,
      width: "100%",
      height: "100%",
      background: "rgba(0,0,0,0.5)",
      display: "none",
      justifyContent: "center",
      alignItems: "center",
      zIndex: "9999"
    });
  
    const modalBox = document.createElement("div");
    Object.assign(modalBox.style, {
      background: "white",
      padding: "30px",
      borderRadius: "12px",
      boxShadow: "0 5px 20px rgba(0,0,0,0.2)",
      width: "350px",
      textAlign: "center"
    });
  
    modalBox.innerHTML = `
      <h2 style="margin-bottom: 20px; color: #333;">Criar Nova Turma</h2>
      <input type="text" id="nomeTurmaInput" placeholder="Digite o nome da turma" 
             style="width: 100%; padding: 10px; border: 1px solid #ccc; border-radius: 8px; margin-bottom: 20px;">
      <div style="display: flex; justify-content: space-between; gap: 10px;">
        <button id="cancelarTurma" 
                style="flex: 1; padding: 10px; background: #999; color: white; border: none; border-radius: 8px; cursor: pointer;">
          Cancelar
        </button>
        <button id="confirmarTurma" 
                style="flex: 1; padding: 10px; background: #E36920; color: white; border: none; border-radius: 8px; cursor: pointer;">
          Criar
        </button>
      </div>
    `;
    modalOverlay.appendChild(modalBox);
    document.body.appendChild(modalOverlay);
  
    // === BOTÃO PRINCIPAL DO ADMIN ===
    const btnCriarTurma = document.createElement("button");
    btnCriarTurma.textContent = "Criar nova turma";
    btnCriarTurma.id = "btnCriarTurma";
    Object.assign(btnCriarTurma.style, {
      marginTop: "20px",
      padding: "10px 20px",
      border: "none",
      borderRadius: "8px",
      background: "#E36920",
      color: "white",
      cursor: "pointer",
      fontWeight: "bold",
      transition: "0.3s"
    });
  
    btnCriarTurma.addEventListener("mouseover", () => {
      btnCriarTurma.style.background = "#c85817";
    });
    btnCriarTurma.addEventListener("mouseout", () => {
      btnCriarTurma.style.background = "#E36920";
    });
  
    mainContainer.appendChild(btnCriarTurma);
  
    // === EVENTOS DO MODAL ===
    const btnConfirmar = modalOverlay.querySelector("#confirmarTurma");
    const btnCancelar = modalOverlay.querySelector("#cancelarTurma");
    const inputNome = modalOverlay.querySelector("#nomeTurmaInput");
  
    btnCriarTurma.addEventListener("click", () => {
      inputNome.value = "";
      modalOverlay.style.display = "flex";
      inputNome.focus();
    });
  
    btnCancelar.addEventListener("click", () => {
      modalOverlay.style.display = "none";
    });
  
    btnConfirmar.addEventListener("click", async () => {
      const nomeTurma = inputNome.value.trim();
      if (!nomeTurma) return alert("Digite o nome da turma antes de criar.");
  
      try {
        const response = await fetch("http://localhost:3100/turma/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nome: nomeTurma })
        });
  
        const result = await response.json();
        if (!response.ok || !result.success) {
          return alert(result.message || "Erro ao criar turma.");
        }
  
        alert(`Turma '${nomeTurma}' criada com sucesso!`);
        modalOverlay.style.display = "none";
        window.location.reload();
      } catch (error) {
        console.error("Erro ao criar turma:", error);
        alert("Erro ao conectar ao servidor. Verifique o backend.");
      }
    });
  
    // Fecha modal clicando fora
    modalOverlay.addEventListener("click", e => {
      if (e.target === modalOverlay) modalOverlay.style.display = "none";
    });
  }  

 // === CONFIGURAÇÃO E LISTAGEM DE TURMAS (ADMIN) ===
function configurarTurmasAdmin() {
  const turmaContainer = document.querySelector(".turmaContainer");
  const mainContainer = document.querySelector(".mainContentArea");
  const disciplinaTitulo = document.querySelector(".turmaContainer > p");

  if (!turmaContainer || !mainContainer || !disciplinaTitulo) return;

  // Atualiza título e exibe container
  disciplinaTitulo.textContent = "Todas as Turmas";
  turmaContainer.style.display = "flex";

  // === MODAL DE CRIAÇÃO DE TURMA ===
  const modalOverlay = document.createElement("div");
  modalOverlay.id = "modalOverlay";
  Object.assign(modalOverlay.style, {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    background: "rgba(0,0,0,0.5)",
    display: "none",
    justifyContent: "center",
    alignItems: "center",
    zIndex: "9999"
  });

  const modalBox = document.createElement("div");
  Object.assign(modalBox.style, {
    background: "white",
    padding: "30px",
    borderRadius: "12px",
    boxShadow: "0 5px 20px rgba(0,0,0,0.2)",
    width: "350px",
    textAlign: "center"
  });

  modalBox.innerHTML = `
    <h2 style="margin-bottom: 20px; color: #333;">Criar Nova Turma</h2>
    <input type="text" id="nomeTurmaInput" placeholder="Digite o nome da turma" 
           style="width: 100%; padding: 10px; border: 1px solid #ccc; border-radius: 8px; margin-bottom: 20px;">
    <div style="display: flex; justify-content: space-between; gap: 10px;">
      <button id="cancelarTurma" 
              style="flex: 1; padding: 10px; background: #999; color: white; border: none; border-radius: 8px; cursor: pointer;">
        Cancelar
      </button>
      <button id="confirmarTurma" 
              style="flex: 1; padding: 10px; background: #E36920; color: white; border: none; border-radius: 8px; cursor: pointer;">
        Criar
      </button>
    </div>
  `;

  modalOverlay.appendChild(modalBox);
  document.body.appendChild(modalOverlay);

  // Botão principal "Criar nova turma"
  const btnCriarTurma = document.createElement("button");
  btnCriarTurma.textContent = "Criar nova turma";
  Object.assign(btnCriarTurma.style, {
    marginTop: "20px",
    padding: "10px 20px",
    border: "none",
    borderRadius: "8px",
    background: "#E36920",
    color: "white",
    cursor: "pointer",
    fontWeight: "bold",
    transition: "0.3s"
  });

  btnCriarTurma.addEventListener("mouseover", () => btnCriarTurma.style.background = "#c85817");
  btnCriarTurma.addEventListener("mouseout", () => btnCriarTurma.style.background = "#E36920");

  mainContainer.appendChild(btnCriarTurma);

  // Eventos do modal
  const btnConfirmar = modalOverlay.querySelector("#confirmarTurma");
  const btnCancelar = modalOverlay.querySelector("#cancelarTurma");
  const inputNome = modalOverlay.querySelector("#nomeTurmaInput");

  btnCriarTurma.addEventListener("click", () => {
    inputNome.value = "";
    modalOverlay.style.display = "flex";
    inputNome.focus();
  });

  btnCancelar.addEventListener("click", () => modalOverlay.style.display = "none");

  btnConfirmar.addEventListener("click", async () => {
    const nomeTurma = inputNome.value.trim();
    if (!nomeTurma) return alert("Digite o nome da turma antes de criar.");

    try {
      const response = await fetch("http://localhost:3100/turma/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome: nomeTurma })
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        return alert(result.message || "Erro ao criar turma.");
      }

      alert(`Turma '${nomeTurma}' criada com sucesso!`);
      modalOverlay.style.display = "none";
      listarTurmasAdmin(); // atualiza a lista após criar
    } catch (err) {
      console.error("Erro ao criar turma:", err);
      alert("Erro ao conectar ao servidor.");
    }
  });

  modalOverlay.addEventListener("click", e => {
    if (e.target === modalOverlay) modalOverlay.style.display = "none";
  });

  // === Listagem de turmas ===
  listarTurmasAdmin();
}

// Função de listagem de turmas
async function listarTurmasAdmin() {
  const turmaContainer = document.querySelector(".turmaContainer");
  if (!turmaContainer) return;

  try {
    const response = await fetch("http://localhost:3100/turmas");
    const data = await response.json();
    if (!data.success) return console.error("Erro ao buscar turmas");

    turmaContainer.innerHTML = ""; // limpa container
    turmaContainer.style.display = "flex";

    data.data.forEach(turma => {
      const qtdAlunos = turma.qtdAlunos || 0;
      const textoAlunos = qtdAlunos > 0 ? `${qtdAlunos} aluno${qtdAlunos > 1 ? 's' : ''}` : "Nenhum aluno cadastrado";

      const card = document.createElement("div");
      card.classList.add("turmaCard");
      card.innerHTML = `
        <p><b>${turma.nome}</b></p>
        <hr>
        <div>
          <img src="./icons/people-fill.svg" alt="">
          <p>${textoAlunos}</p>
        </div>
        <button class="btnVer" data-turma="${turma.id}">Ver turma</button>
        <button class="btnEditar" data-turma="${turma.id}">Editar turma</button>
      `;
      turmaContainer.appendChild(card);
    });

    // Eventos dos botões
    turmaContainer.querySelectorAll(".btnVer").forEach(btn => {
      btn.addEventListener("click", () => {
        const turmaId = btn.dataset.turma;
        window.location.href = `./turma.html?id=${turmaId}`;
      });
    });

    turmaContainer.querySelectorAll(".btnEditar").forEach(btn => {
      btn.addEventListener("click", () => {
        const turmaId = btn.dataset.turma;
        alert(`Abrir modal de edição para a turma ID ${turmaId}`);
      });
    });

  } catch (err) {
    console.error("Erro ao carregar turmas:", err);
  }
}

// === CHAMADA NO DOMCONTENTLOADED ===
document.addEventListener("DOMContentLoaded", () => {
  const usuario = JSON.parse(localStorage.getItem('usuario'));
  if (usuario?.tipo === "admin") {
    configurarTurmasAdmin();
  }
});

// Chamar a função apenas para admin
if (usuario?.tipo === "admin") {
  listarTurmasAdmin();
}



  const containerProf = document.querySelector(".containerProf");
  const listaAlunosProfs = document.querySelector(".listaAlunosProfsContainer");
  const containerCriacaoTarefa = document.querySelector(".containerCriacaoTarefa");
  const tarefaTelaAluno = document.querySelector(".tarefaTelaAluno");
  const containerTurma = document.querySelector(".containerTurma");
  const subtitulo = document.getElementById("subtituloDisciplina");
  const containerNotas = document.querySelector(".containerNotas");
  const entregaTarefaBtn = document.getElementById("entregaTarefa");
  const addArquivoBtn = document.getElementById("addArquivo");
  const feedbackContainer = document.querySelector(".feedback");
  const turmaEstudante = document.querySelector(".turmaEstudante");
  const disciplinaActionText = document.getElementById("disciplinaActionText");

  if (usuario?.tipo === "professor") {
    if (containerProf) containerProf.style.display = "block";
    if (listaAlunosProfs) listaAlunosProfs.style.display = "none";
    configurarLayoutProfessor();
    if (subtitulo) subtitulo.textContent = "Minhas turmas:";
    if (containerNotas) containerNotas.style.display = "none";
    if (containerTurma) containerTurma.style.display = "block";
    if (containerCriacaoTarefa) containerCriacaoTarefa.style.display = "block";
    if (tarefaTelaAluno) tarefaTelaAluno.style.display = "none";
    if (turmaEstudante) turmaEstudante.style.display = "none";
    if (disciplinaActionText) disciplinaActionText.textContent = "Ver turmas";
  } else {
    if (containerProf) containerProf.style.display = "none";
    if (listaAlunosProfs) listaAlunosProfs.style.display = "block";
    if (containerCriacaoTarefa) containerCriacaoTarefa.style.display = "none";
    if (tarefaTelaAluno) tarefaTelaAluno.style.display = "block";
  }

  if (usuario?.tipo === "professor") {
    // Alterar botão "Entregar tarefa" para "Ver entregas"
    if (entregaTarefaBtn) {
      entregaTarefaBtn.innerHTML = `
            <img src="./icons/eye-fill.svg" alt="">
            <p>Ver entregas</p>
        `;
    }

    // Remover botão "Adicionar arquivo"
    if (addArquivoBtn) {
      addArquivoBtn.style.display = "none";
    }

    // Remover feedback
    if (feedbackContainer) {
      feedbackContainer.style.display = "none";
    }
  }


  document.querySelectorAll(".btnVer").forEach(botao => {
    botao.addEventListener("click", () => {
      const turmaId = botao.dataset.turma;
      window.location.href = `./turma.html?id=${turmaId}`;
    });
  });

  const btnChamada = document.getElementById("btnChamada");
  if (btnChamada) {
    btnChamada.addEventListener("click", () => {
      const listaAlunos = document.getElementById("listaAlunosProf");
      const alunos = Array.from(listaAlunos.querySelectorAll("li p"));
      listaAlunos.innerHTML = "";
      alunos.forEach((aluno, index) => {
        const li = document.createElement("li");
        li.classList.add("alunoChamada");
        li.innerHTML = `
          <input type="checkbox" class="checkPresenca" data-index="${index}">
          <img src="./icons/person-circle (1).svg" alt="">
          <p>${aluno.textContent}</p>
          <span class="faltas">0 faltas</span>
          <input type="text" class="justificativa" placeholder="Justificativa">
        `;
        listaAlunos.appendChild(li);
      });

      // troca botões
      btnChamada.outerHTML = `
        <div id="acoesChamada">
          <button id="btnTerminar" class="btnTerminarCancelar">
            <img src="./icons/check-lg.svg" alt="">
            Terminar chamada
          </button>
          <button id="btnCancelar" class="btnTerminarCancelar">Cancelar chamada</button>
        </div>
      `;
      document.getElementById("btnTerminar").addEventListener("click", () => alert("Chamada finalizada!"));
      document.getElementById("btnCancelar").addEventListener("click", () => location.reload());
    });
  }

  let currentPath = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".containerMenu .navSections a").forEach(link => {
    const linkPath = link.getAttribute("href").replace("./", "");
    if (linkPath === currentPath) link.classList.add("active");
  });

  const nav = document.querySelector('.navBar');
  if (nav) {
    const links = Array.from(nav.querySelectorAll('a'));
    const indicator = nav.querySelector('.indicator');
    function moveIndicatorTo(link) {
      if (!link) return;
      const navRect = nav.getBoundingClientRect();
      const linkRect = link.getBoundingClientRect();
      const left = (linkRect.left - navRect.left) + nav.scrollLeft;
      const width = linkRect.width;
      requestAnimationFrame(() => {
        indicator.style.left = left + 'px';
        indicator.style.width = width + 'px';
      });
    }
    function setActiveTurma(tabName) {
      links.forEach(a => a.classList.toggle('active', a.dataset.tab === tabName));
      const link = links.find(a => a.dataset.tab === tabName);
      moveIndicatorTo(link);
      document.querySelectorAll('.alunosProfsContainer').forEach(c => c.style.display = 'none');
      if (tabName === 'alunos') document.getElementById('alunosContainer').style.display = 'block';
      else if (tabName === 'professores') document.getElementById('profsContainer').style.display = 'block';
    }
    links.forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      setActiveTurma(a.dataset.tab);
    }));
    const activeLink = nav.querySelector('a.active');
    moveIndicatorTo(activeLink);
  }

  const navTarefas = document.querySelector('.navBar[data-scope="perfil"]');
  if (navTarefas) {
    const linksTarefas = Array.from(navTarefas.querySelectorAll('a'));
    const indicatorTarefas = navTarefas.querySelector('.indicator');
    function moveIndicatorTarefas(link) {
      if (!link) return;
      const navRect = navTarefas.getBoundingClientRect();
      const linkRect = link.getBoundingClientRect();
      const left = linkRect.left - navRect.left + navTarefas.scrollLeft;
      const width = linkRect.width;
      requestAnimationFrame(() => {
        indicatorTarefas.style.left = left + 'px';
        indicatorTarefas.style.width = width + 'px';
      });
    }
    function setActiveTarefas(tabName) {
      linksTarefas.forEach(a => a.classList.toggle('active', a.dataset.tab === tabName));
      const link = linksTarefas.find(a => a.dataset.tab === tabName);
      moveIndicatorTarefas(link);
      document.querySelectorAll('.tarefasContainer').forEach(c => c.style.display = 'none');
      const container = document.getElementById(tabName + "Container");
      if (container) container.style.display = "block";
      verificarTrimestreVazio(tabName);
    }
    linksTarefas.forEach(a => a.addEventListener("click", e => {
      e.preventDefault();
      setActiveTarefas(a.dataset.tab);
    }));
    const activeLinkTarefas = navTarefas.querySelector('a.active');
    if (activeLinkTarefas) setActiveTarefas(activeLinkTarefas.dataset.tab);
  }


  document.querySelectorAll(".tarefa").forEach(item => {
    item.addEventListener("click", () => {
      const tarefaId = item.dataset.id;
      window.location.href = `exibicaoTarefa.html?id=${tarefaId}`;
    });
  });
});


function configurarLayoutProfessor() {
  const currentPage = window.location.pathname.split("/").pop();

  document.querySelectorAll(".containerMenu .navSections a").forEach(a => {
    const href = a.getAttribute("href");

    // Index e tarefas sempre visíveis
    if (["./index.html", "./tarefas.html"].includes(href)) {
      a.parentElement.style.display = "flex";
    }
    // Histórico visível em aluno.html e historico.html
    else if (href === "./historico.html" && (currentPage === "aluno.html" || currentPage === "historico.html")) {
      a.parentElement.style.display = "flex";
    }
    // Qualquer outro link fica oculto
    else {
      a.parentElement.style.display = "none";
    }
  });
}
const modal = document.getElementById("modalEntregas");
const btnAbrir = document.getElementById("entregaTarefa");
const btnFechar = document.getElementById("fecharModal");

// Função para abrir o modal
function abrirModal() {
  if (modal) modal.style.display = "block";
}

// Função para fechar o modal
function fecharModal() {
  if (modal) modal.style.display = "none";
}

// Abrir ao clicar no botão "Entregar tarefa"
if (btnAbrir) btnAbrir.addEventListener("click", abrirModal);

// Fechar ao clicar no botão de fechar
if (btnFechar) btnFechar.addEventListener("click", fecharModal);

// Fechar ao clicar fora da modal-content
if (modal) {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) fecharModal();
  });
}

// Chamada de aula
(() => {
  const listContainer = document.getElementById('attendanceList');
  if (!listContainer) return; // só roda nesta página

  // Busca estudantes a partir do backend
  const API_BASE = 'http://localhost:3100';
  async function fetchStudents() {
    try {
      const res = await fetch(`${API_BASE}/usuarios`);
      const data = await res.json();
      if (!data || !data.data) return [];
      return data.data
        .filter(u => (u.tipo || '').toLowerCase() === 'estudante')
        .map(u => ({ id: u.id, nome: u.nome }));
    } catch (_) {
      return [];
    }
  }

  const STORAGE_KEY = 'attendance_records_v1';

  function loadRecords() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function saveRecords(records) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }

  // Estrutura de dados dos registros
  // { [studentId]: { absences: number, justified: string[] } }
  let records = loadRecords();

  function ensureStudentRecord(studentId) {
    if (!records[studentId]) {
      records[studentId] = { absences: 0, justified: [] };
    }
  }

  function renderList(students) {
    listContainer.innerHTML = '';

    const header = document.createElement('div');
    header.style.display = 'grid';
    header.style.gridTemplateColumns = '40px 1fr 120px 240px';
    header.style.gap = '12px';
    header.style.marginBottom = '8px';
    header.style.fontWeight = 'bold';
    header.innerHTML = '<div></div><div>Alunos</div><div>Faltas</div><div>Justificativa</div>';
    listContainer.appendChild(header);

    students.forEach(student => {
      ensureStudentRecord(student.id);

      const row = document.createElement('div');
      row.style.display = 'grid';
      row.style.gridTemplateColumns = '40px 1fr 120px 240px';
      row.style.alignItems = 'center';
      row.style.gap = '12px';
      row.style.padding = '10px 12px';
      row.style.marginBottom = '8px';
      row.style.background = 'white';
      row.style.borderRadius = '12px';
      row.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';

      // checkbox circular para marcar falta
      const circle = document.createElement('input');
      circle.type = 'checkbox';
      circle.ariaLabel = 'Marcar falta';
      circle.style.width = '20px';
      circle.style.height = '20px';
      circle.style.cursor = 'pointer';
      circle.style.accentColor = '#E36920';

      const name = document.createElement('div');
      name.textContent = student.nome;

      const absences = document.createElement('div');
      absences.textContent = `Faltas: ${records[student.id].absences}`;
      absences.style.color = '#b32121';
      absences.style.fontWeight = 'bold';

      const justifyWrap = document.createElement('div');
      justifyWrap.style.display = 'flex';
      justifyWrap.style.gap = '8px';
      const input = document.createElement('input');
      input.type = 'text';
      input.placeholder = 'Escreva a justificativa';
      input.style.flex = '1';
      input.value = '';
      const addBtn = document.createElement('button');
      addBtn.textContent = 'Adicionar';

      function updateAbsencesDisplay() {
        absences.textContent = `Faltas: ${records[student.id].absences}`;
      }

      circle.addEventListener('change', () => {
        ensureStudentRecord(student.id);
        if (circle.checked) {
          records[student.id].absences += 1;
        } else if (records[student.id].absences > 0) {
          records[student.id].absences -= 1;
        }
        saveRecords(records);
        updateAbsencesDisplay();
      });

      addBtn.addEventListener('click', () => {
        const text = input.value.trim();
        if (!text) return;
        ensureStudentRecord(student.id);
        records[student.id].justified.push(text);
        saveRecords(records);
        input.value = '';
        renderJustifications(student.id, justifyList);
      });

      const justifyList = document.createElement('ul');
      justifyList.style.margin = '8px 0 0 0';
      justifyList.style.padding = '0 0 0 18px';
      justifyList.style.gridColumn = '1 / -1';

      function renderJustifications(id, ul) {
        ul.innerHTML = '';
        (records[id].justified || []).forEach((j, idx) => {
          const li = document.createElement('li');
          li.textContent = j;
          const rm = document.createElement('button');
          rm.textContent = 'remover';
          rm.style.marginLeft = '8px';
          rm.addEventListener('click', () => {
            records[id].justified.splice(idx, 1);
            saveRecords(records);
            renderJustifications(id, ul);
          });
          li.appendChild(rm);
          ul.appendChild(li);
        });
      }

      renderJustifications(student.id, justifyList);

      justifyWrap.appendChild(input);
      justifyWrap.appendChild(addBtn);

      row.appendChild(circle);
      row.appendChild(name);
      row.appendChild(absences);
      row.appendChild(justifyWrap);
      listContainer.appendChild(row);
      listContainer.appendChild(justifyList);
    });
  }

  // Carrega lista via fetch
  let students = [];
  fetchStudents().then(list => {
    students = list;
    renderList(students);
  });

  // Controles superiores
  const endBtn = document.getElementById('endAttendance');
  const cancelBtn = document.getElementById('cancelAttendance');

  if (endBtn) {
    endBtn.addEventListener('click', () => {
      alert('Chamada finalizada. Registros salvos no dispositivo.');
    });
  }
  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      if (confirm('Cancelar chamada e limpar alterações de hoje?')) {
        records = {};
        saveRecords(records);
        renderList(students);
      }
    });
  }
})();

// Notas e Média
(() => {
  const API_BASE = 'http://localhost:3100';

  const mediaResultado = document.getElementById('mediaResultado');
  const onNotasPage = !!mediaResultado; // roda apenas em notas.html
  if (!onNotasPage) return;

  const apiStatusEl = document.getElementById('apiStatus');
  function setApiStatus(online, msg) {
    if (!apiStatusEl) return;
    apiStatusEl.textContent = online ? (msg || 'API conectada') : (msg || 'API offline');
    apiStatusEl.style.padding = '6px 8px';
    apiStatusEl.style.margin = '8px 0 12px 0';
    apiStatusEl.style.borderRadius = '6px';
    apiStatusEl.style.background = online ? '#e6ffed' : '#ffecec';
    apiStatusEl.style.color = online ? '#036703' : '#8a1f1f';
  }

  // Sessão
  const inputToken = document.getElementById('inputToken');
  const inputUserId = document.getElementById('inputUserId');
  const inputUserType = document.getElementById('inputUserType');
  const btnSalvarSessao = document.getElementById('btnSalvarSessao');
  const btnLimparSessao = document.getElementById('btnLimparSessao');
  const sessaoResumo = document.getElementById('sessaoResumo');

  function loadSession() {
    const token = localStorage.getItem('token') || '';
    const userId = localStorage.getItem('userId') || '';
    const userType = localStorage.getItem('userType') || '';
    inputToken && (inputToken.value = token);
    inputUserId && (inputUserId.value = userId);
    inputUserType && (inputUserType.value = userType);
    if (sessaoResumo) {
      sessaoResumo.textContent = `Sessão: userId=${userId || '-'} tipo=${userType || '-'} token=${token ? 'OK' : 'vazio'}`;
    }
  }
  function saveSession() {
    if (inputToken) localStorage.setItem('token', inputToken.value.trim());
    if (inputUserId) localStorage.setItem('userId', String(inputUserId.value || '').trim());
    if (inputUserType) localStorage.setItem('userType', String(inputUserType.value || '').trim());
    loadSession();
  }
  function clearSession() {
    ['token', 'userId', 'userType'].forEach(k => localStorage.removeItem(k));
    loadSession();
  }
  btnSalvarSessao && btnSalvarSessao.addEventListener('click', saveSession);
  btnLimparSessao && btnLimparSessao.addEventListener('click', clearSession);
  loadSession();

  // UI
  const selectEstudante = document.getElementById('selectEstudante');
  const btnCalcularMedia = document.getElementById('btnCalcularMedia');
  const btnSalvarNotas = document.getElementById('btnSalvarNotas');
  const notaT1 = document.getElementById('notaT1');
  const notaT2 = document.getElementById('notaT2');
  const notaT3 = document.getElementById('notaT3');

  // Carrega estudantes (usuarios tipo estudante)
  async function carregarEstudantes() {
    selectEstudante.innerHTML = '<option>Carregando...</option>';
    try {
      const res = await fetch(`${API_BASE}/usuarios`);
      const data = await res.json();
      setApiStatus(true);
      const list = (data && data.data) ? data.data.filter(u => (u.tipo || '').toLowerCase() === 'estudante') : [];
      selectEstudante.innerHTML = '<option value="">Selecione um estudante</option>';
      list.forEach(u => {
        const opt = document.createElement('option');
        opt.value = u.id;
        opt.textContent = `${u.id} - ${u.nome}`;
        selectEstudante.appendChild(opt);
      });
    } catch (_) {
      setApiStatus(false, 'API offline (usuarios)');
      selectEstudante.innerHTML = '<option>Erro ao carregar</option>';
    }
  }

  // Simularemos/armazenaremos as 3 notas no LocalStorage para cada estudante, 
  // e calcularemos a média final no front, conforme pedido (sem depender das entregas).
  const STORAGE_KEY_NOTAS = 'notas_trimestres_v1';
  function loadNotas() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY_NOTAS) || '{}');
    } catch (_) { return {}; }
  }
  function saveNotas(obj) {
    localStorage.setItem(STORAGE_KEY_NOTAS, JSON.stringify(obj));
  }
  let notasStore = loadNotas();
  function getNotasEstudante(estudanteId) {
    if (!notasStore[estudanteId]) notasStore[estudanteId] = { t1: null, t2: null, t3: null };
    return notasStore[estudanteId];
  }
  function renderNotasInputs(estudanteId) {
    const n = getNotasEstudante(estudanteId);
    notaT1.value = n.t1 ?? '';
    notaT2.value = n.t2 ?? '';
    notaT3.value = n.t3 ?? '';
  }
  btnSalvarNotas && btnSalvarNotas.addEventListener('click', () => {
    const estudanteId = selectEstudante.value;
    if (!estudanteId) { alert('Selecione um estudante'); return; }
    const t1 = notaT1.value !== '' ? Number(notaT1.value) : null;
    const t2 = notaT2.value !== '' ? Number(notaT2.value) : null;
    const t3 = notaT3.value !== '' ? Number(notaT3.value) : null;
    notasStore[estudanteId] = { t1, t2, t3 };
    saveNotas(notasStore);
    alert('Notas salvas localmente para este estudante.');
  });

  function calcularMediaFinal() {
    const estudanteId = selectEstudante.value;
    if (!estudanteId) { mediaResultado.textContent = 'Selecione um estudante.'; return; }
    const n = getNotasEstudante(estudanteId);
    if (n.t1 == null || n.t2 == null || n.t3 == null) {
      mediaResultado.textContent = 'Preencha as 3 notas para calcular a média final.';
      return;
    }
    const soma = Number(n.t1) + Number(n.t2) + Number(n.t3);
    const media = soma / 3;
    mediaResultado.textContent = `Média final: ${media.toFixed(2)}`;
  }

  // Actions
  btnCalcularMedia && btnCalcularMedia.addEventListener('click', calcularMediaFinal);

  // Init
  carregarEstudantes();
  selectEstudante.addEventListener('change', () => {
    if (selectEstudante.value) renderNotasInputs(selectEstudante.value);
  });
})();