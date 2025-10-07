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
      localStorage.removeItem("usuario"); // limpa apenas o usuário
      window.location.href = "./login.html"; // redireciona para login
    });
  }

// --- LÓGICA DE FOTO DE PERFIL CORRIGIDA ---
const fileInput = document.getElementById('profileInput');
const editButton = document.getElementById('editProfile');
const perfilImg = document.getElementById('perfil');

// Exibe a imagem do usuário, se já tiver
if (usuario?.imagemPerfil && perfilImg) {
  // CORREÇÃO: Adicionando '/profile/' no path para corresponder à rota do servidor
  perfilImg.src = `http://localhost:3100/uploads/profile/${usuario.imagemPerfil}`;
}

// Quando clicar no botão "Editar foto de perfil", abre o seletor de arquivos
if (editButton && fileInput) {
  editButton.addEventListener('click', () => fileInput.click());

  // Quando o usuário escolher uma nova imagem, chama a função de upload
  fileInput.addEventListener('change', async () => {
    if (fileInput.files.length > 0) {
      await addFotoPerfil();
    }
  });
}

async function addFotoPerfil() {
  try {
    if (!usuario) return alert("Usuário não encontrado.");
    if (!fileInput) return alert("Elemento de upload não encontrado.");

    const file = fileInput.files?.[0];
    if (!file) return alert('Nenhuma imagem selecionada.');

    const formData = new FormData();
    formData.append('imagemPerfil', file); // nome igual ao do multer

    const response = await fetch(`http://localhost:3100/usuario/uploadImage/${usuario.id}`, {
      method: 'PUT',
      body: formData
    });

    const json = await response.json();
    if (!response.ok || !json.success) {
      return alert(json.message || 'Erro ao enviar foto de perfil.');
    }

    // Atualiza a imagem no localStorage e na tela
    usuario.imagemPerfil = json.imagemPerfil;
    localStorage.setItem('usuario', JSON.stringify(usuario));

    if (perfilImg) {
      // CORREÇÃO: Adicionando '/profile/' no path na atualização
      perfilImg.src = `http://localhost:3100/uploads/profile/${json.imagemPerfil}`;
    }

    alert('Foto de perfil atualizada com sucesso!');
  } catch (error) {
    console.error('Erro ao atualizar foto de perfil:', error);
    alert('Erro ao enviar foto de perfil. Tente novamente.');
  }
}

  function verificarTrimestreVazio(tabName) {
    const container = document.getElementById(tabName + "Container");
    const mediaArea = document.querySelector(".mediaFinalArea");
  
    if (!mediaArea) return;
  
    // Se o trimestre não existir, some com a média final
    if (!container) {
      mediaArea.style.display = "none";
      return;
    }
  
    const tarefas = container.querySelectorAll(".tarefa");
    if (tarefas.length === 0) {
      mediaArea.style.display = "none";
      container.innerHTML = "<p style='color:#777; text-align:center; margin-top:20px;'>Nenhuma tarefa cadastrada neste trimestre.</p>";
    } else {
      mediaArea.style.display = "flex";
    }
  }

  const btnAluno = document.getElementById("btnAluno");
  if (btnAluno) {
    btnAluno.addEventListener("click", () => {
      window.location.href = "./aluno.html";
    });
  }
  // Detecta a página atual
  const currentPage = window.location.pathname.split("/").pop();

  const navHistorico = document.querySelector('.navSections a[href="./historico.html"]')?.parentElement;
  if (navHistorico) {
    if (usuario?.tipo === "professor") {
      // Professor só vê histórico se estiver na página aluno.html
      navHistorico.style.display = (currentPage === "aluno.html") ? "flex" : "none";
    } else {
      // Aluno sempre vê
      navHistorico.style.display = "flex";
    }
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
    if(modal) modal.style.display = "block";
  }

  // Função para fechar o modal
  function fecharModal() {
    if(modal) modal.style.display = "none";
  }

  // Abrir ao clicar no botão "Entregar tarefa"
  if(btnAbrir) btnAbrir.addEventListener("click", abrirModal);

  // Fechar ao clicar no botão de fechar
  if(btnFechar) btnFechar.addEventListener("click", fecharModal);

  // Fechar ao clicar fora da modal-content
  if(modal) {
    modal.addEventListener("click", (e) => {
      if(e.target === modal) fecharModal();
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

