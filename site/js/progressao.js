/* ==========================================================================
   BioTech Solutions - Engine de Progresso e Bloqueio Sequencial de Módulos
   Este arquivo é compartilhado entre a apostila.html e as 4 páginas de
   questionário. Ele decide o que está liberado, o que está bloqueado, e
   guarda o progresso do aluno no localStorage (mesma lógica de plataformas
   de EAD como a Evolua Educação: só libera o próximo módulo depois que o
   aluno concluir o questionário do módulo anterior).
   ========================================================================== */

// --- ORDEM OFICIAL DA TRILHA DE APRENDIZADO ---
const BIOTECH_MODULOS_ORDEM = ['raciocinio', 'producao', 'bioetica', 'morfologia'];

// --- METADADOS DE CADA MÓDULO/QUESTIONÁRIO ---
const BIOTECH_MODULOS_INFO = {
    raciocinio: {
        numero: 1,
        nome: 'Raciocínio Científico',
        arquivo: 'raciocinio-cientifico.html'
    },
    producao: {
        numero: 2,
        nome: 'Produção Científica',
        arquivo: 'producao-cientifica.html'
    },
    bioetica: {
        numero: 3,
        nome: 'Bioética e Direitos Humanos',
        arquivo: 'bioetica-direitos-humanos.html'
    },
    morfologia: {
        numero: 4,
        nome: 'Morfologia Humana',
        arquivo: 'morfologia-humana.html'
    }
};

const BIOTECH_STORAGE_KEY = 'biotech_progresso_modulos_v1';

/* --------------------------------------------------------------------------
   LEITURA E ESCRITA NO LOCALSTORAGE
   -------------------------------------------------------------------------- */

// Retorna o objeto inteiro de progresso salvo, ex:
// { raciocinio: { percentual: 73, concluido: true, data: "..." }, ... }
function getProgressoModulos() {
    let dados = {};
    try {
        const bruto = localStorage.getItem(BIOTECH_STORAGE_KEY);
        const parsed = bruto ? JSON.parse(bruto) : {};
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) dados = parsed;
    } catch (e) {
        console.warn('Não foi possível ler o progresso salvo:', e);
    }

    // Compatibilidade com o progresso da apostila das versões anteriores.
    try {
        const antigo = JSON.parse(localStorage.getItem('biotech_progresso_questionarios') || '{}');
        if (antigo && typeof antigo === 'object') {
            BIOTECH_MODULOS_ORDEM.forEach(id => {
                if (!Object.prototype.hasOwnProperty.call(antigo, id)) return;
                const nota = Number(antigo[id]);
                if (!Number.isFinite(nota)) return;
                const percentual = Math.max(0, Math.min(100, nota));
                if (!dados[id] || !dados[id].concluido) {
                    dados[id] = { percentual, concluido: true, data: null };
                } else {
                    dados[id].percentual = Math.max(Number(dados[id].percentual) || 0, percentual);
                }
            });
        }
    } catch (e) {
        console.warn('Não foi possível migrar progresso anterior:', e);
    }
    return dados;
}

function salvarProgressoModulo(moduloId, percentual) {
    if (!BIOTECH_MODULOS_ORDEM.includes(moduloId)) return null;
    const nota = Number(percentual);
    if (!Number.isFinite(nota)) return null;
    const dados = getProgressoModulos();
    const anterior = dados[moduloId] || {};
    const notaFinal = Math.max(0, Math.min(100, nota));
    dados[moduloId] = {
        percentual: Math.max(notaFinal, Number(anterior.percentual) || 0),
        concluido: true,
        data: new Date().toISOString()
    };
    localStorage.setItem(BIOTECH_STORAGE_KEY, JSON.stringify(dados));

    // Mantém o formato legado sincronizado, inclusive para visitantes antigos.
    try {
        const antigo = JSON.parse(localStorage.getItem('biotech_progresso_questionarios') || '{}') || {};
        antigo[moduloId] = dados[moduloId].percentual;
        localStorage.setItem('biotech_progresso_questionarios', JSON.stringify(antigo));
    } catch (e) { console.warn('Falha ao sincronizar registro legado:', e); }
    return dados[moduloId];
}

// As quatro páginas compartilham a mesma sequência de questionários.
function moduloDaPaginaAtual() {
    const pagina = window.location.pathname.split('/').pop().toLowerCase();
    return BIOTECH_MODULOS_ORDEM.find(id => BIOTECH_MODULOS_INFO[id].arquivo.toLowerCase() === pagina) || null;
}

function registrarConclusaoQuestionario(percentual) {
    const id = moduloDaPaginaAtual();
    if (!id) return;
    salvarProgressoModulo(id, percentual);
    // Cada aula exige os seus próprios quatro questionários. A conclusão
    // do questionário global não substitui o resultado de outra aula.
    if (typeof registrarQuestionarioDaAula === 'function') {
        const params = new URLSearchParams(window.location.search);
        let contexto = null;
        try { contexto = JSON.parse(localStorage.getItem('biotech_aula_ativa') || 'null'); } catch (_) {}
        const modulo = Number(params.get('modulo') ?? contexto?.modulo ?? 1);
        const indice = Number(params.get('aula') ?? contexto?.indice ?? 0);
        const totais = {1:7, 2:6, 3:6, 4:10, 5:8, 6:12, 7:9, 8:10, 9:11, 10:10, 11:8, 12:6};
        if (totais[modulo] && indice >= 0 && indice < totais[modulo]) {
            registrarQuestionarioDaAula(modulo, indice, id, percentual, totais[modulo]);
        }
    }
    if (typeof renderizarCardsQuestionarios === 'function') renderizarCardsQuestionarios();
    window.dispatchEvent(new Event('biotech:progresso-atualizado'));
}

// Uma nota estritamente maior que 70% transforma o botão de validação em volta.
function atualizarBotaoPosResultado(percentual) {
    const botao = document.querySelector('#scientificQuiz .btn-validate');
    if (!botao) return;
    if (percentual > 70) {
        botao.innerHTML = '<i class="fas fa-arrow-left"></i> Voltar à apostila';
        botao.onclick = () => { window.location.href = 'apostila.html'; };
    } else {
        botao.innerHTML = '<i class="fas fa-check-circle"></i> Verificar respostas';
        // Não permite somar pontos novamente sem usar Resetar Questões.
        botao.onclick = () => {};
        botao.disabled = true;
    }
}

function restaurarBotaoValidacao() {
    const botao = document.querySelector('#scientificQuiz .btn-validate');
    if (!botao) return;
    botao.innerHTML = '<i class="fas fa-check-circle"></i> Verificar respostas';
    botao.disabled = false;
    botao.onclick = () => validateQuiz();
}

/* --------------------------------------------------------------------------
   REGRAS DE DESBLOQUEIO
   -------------------------------------------------------------------------- */

function moduloEstaConcluido(moduloId) {
    const dados = getProgressoModulos();
    return !!(dados[moduloId] && dados[moduloId].concluido);
}

function getPercentualModulo(moduloId) {
    const dados = getProgressoModulos();
    return (dados[moduloId] && dados[moduloId].percentual) || 0;
}

// Um módulo só está desbloqueado se for o primeiro da trilha OU se o módulo
// imediatamente anterior já tiver sido concluído.
function moduloEstaDesbloqueado(moduloId) {
    const indice = BIOTECH_MODULOS_ORDEM.indexOf(moduloId);
    if (indice <= 0) return true;

    const idAnterior = BIOTECH_MODULOS_ORDEM[indice - 1];
    return moduloEstaConcluido(idAnterior);
}

// Progresso geral do curso (média simples dos 4 módulos), usado na barra do
// certificado na apostila.html.
function calcularProgressoGeral() {
    const total = BIOTECH_MODULOS_ORDEM.length;
    let soma = 0;
    BIOTECH_MODULOS_ORDEM.forEach(id => {
        soma += getPercentualModulo(id);
    });
    return Math.round(soma / total);
}

function todosModulosConcluidos() {
    return BIOTECH_MODULOS_ORDEM.every(id => moduloEstaConcluido(id));
}

/* --------------------------------------------------------------------------
   PROTEÇÃO DAS PÁGINAS DE QUESTIONÁRIO
   Chame protegerPaginaModulo('idDoModulo') no <head> ou início do <body> de
   cada página de questionário. Se o módulo estiver bloqueado, o conteúdo do
   questionário é escondido e uma tela de bloqueio é exibida no lugar,
   impedindo que o aluno acesse o questionário digitando a URL direto.
   -------------------------------------------------------------------------- */
function protegerPaginaModulo(moduloId) {
    document.addEventListener('DOMContentLoaded', () => {
        if (moduloEstaDesbloqueado(moduloId)) return;

        const info = BIOTECH_MODULOS_INFO[moduloId];
        const indice = BIOTECH_MODULOS_ORDEM.indexOf(moduloId);
        const idAnterior = BIOTECH_MODULOS_ORDEM[indice - 1];
        const infoAnterior = BIOTECH_MODULOS_INFO[idAnterior];

        // Esconde o card principal do questionário (mantém header/footer do site)
        const cardPrincipal = document.querySelector('.article-card');
        if (cardPrincipal) cardPrincipal.style.display = 'none';

        // Monta a tela de bloqueio
        const overlay = document.createElement('div');
        overlay.className = 'modulo-bloqueado-tela';
        overlay.innerHTML = `
            <div class="modulo-bloqueado-caixa">
                <div class="modulo-bloqueado-icone"><i class="fas fa-lock"></i></div>
                <h1>Módulo ${info ? info.numero : ''} Bloqueado</h1>
                <p>Você ainda não concluiu <strong>${infoAnterior ? infoAnterior.nome : 'o módulo anterior'}</strong>.
                Finalize o questionário anterior para liberar o acesso a este conteúdo.</p>
                <a class="btn-voltar-apostila" href="apostila.html">
                    <i class="fas fa-arrow-left"></i> Voltar para a Apostila
                </a>
            </div>
        `;

        const main = document.querySelector('main') || document.body;
        main.appendChild(overlay);
    });
}

/* --------------------------------------------------------------------------
   RENDERIZAÇÃO DOS CARDS NA APOSTILA (LISTA DE QUESTIONÁRIOS)
   Chamado pela apostila.js assim que a página carrega.
   -------------------------------------------------------------------------- */
function renderizarCardsQuestionarios() {
    BIOTECH_MODULOS_ORDEM.forEach(moduloId => {
        const card = document.getElementById('card-' + moduloId);
        if (!card) return;

        const desbloqueado = moduloEstaDesbloqueado(moduloId);
        const concluido = moduloEstaConcluido(moduloId);
        const percentual = getPercentualModulo(moduloId);

        const barra = card.querySelector('.progress-bar');
        const textoPercentual = card.querySelector('small');
        const statusEl = card.querySelector('.qc-status');

        if (barra) barra.style.width = percentual + '%';
        if (textoPercentual) textoPercentual.textContent = percentual + '%';

        card.classList.remove('locked', 'disponivel', 'concluido');

        if (concluido) {
            card.classList.add('concluido');
            if (statusEl) statusEl.innerHTML = '<i class="fas fa-check-circle"></i> Concluído';
        } else if (desbloqueado) {
            card.classList.add('disponivel');
            if (statusEl) statusEl.innerHTML = '<i class="fas fa-lock-open"></i> Disponível';
        } else {
            card.classList.add('locked');
            if (statusEl) statusEl.innerHTML = 'Indisponível';
        }

        // Remove listener antigo (se houver) antes de adicionar um novo,
        // evitando duplicidade se a função for chamada mais de uma vez.
        card.onclick = function (e) {
            if (!moduloEstaDesbloqueado(moduloId)) {
                e.preventDefault();
                exibirAvisoBloqueio(moduloId);
            }
        };
    });

    atualizarBarraCertificado();
}

// Pequeno aviso (toast) explicando por que o módulo está bloqueado, em vez
// de um alert() seco do navegador.
function exibirAvisoBloqueio(moduloId) {
    const indice = BIOTECH_MODULOS_ORDEM.indexOf(moduloId);
    const idAnterior = BIOTECH_MODULOS_ORDEM[indice - 1];
    const infoAnterior = BIOTECH_MODULOS_INFO[idAnterior];

    const existente = document.querySelector('.biotech-toast-bloqueio');
    if (existente) existente.remove();

    const toast = document.createElement('div');
    toast.className = 'biotech-toast-bloqueio';
    toast.innerHTML = `
        <i class="fas fa-lock"></i>
        <span>Conclua o questionário de <strong>${infoAnterior ? infoAnterior.nome : 'o módulo anterior'}</strong> para desbloquear este módulo.</span>
    `;
    document.body.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add('visivel'));

    setTimeout(() => {
        toast.classList.remove('visivel');
        setTimeout(() => toast.remove(), 400);
    }, 3200);
}

// Toast genérico (usado, por exemplo, quando o aluno tenta emitir o
// certificado sem ter concluído todos os módulos ainda).
function exibirAvisoGenerico(mensagemHtml) {
    const existente = document.querySelector('.biotech-toast-bloqueio');
    if (existente) existente.remove();

    const toast = document.createElement('div');
    toast.className = 'biotech-toast-bloqueio';
    toast.innerHTML = `<i class="fas fa-lock"></i><span>${mensagemHtml}</span>`;
    document.body.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add('visivel'));
    setTimeout(() => {
        toast.classList.remove('visivel');
        setTimeout(() => toast.remove(), 400);
    }, 3200);
}

// Atualiza a barra de progresso geral e o botão de emitir certificado
// (na seção "Certificado de Conclusão" da apostila.html)
function atualizarBarraCertificado() {
    const barra = document.getElementById('certProgressBar');
    const texto = document.getElementById('certPercent');
    const botao = document.getElementById('btnEmitirCert');

    const progresso = calcularProgressoGeral();

    if (barra) barra.style.width = progresso + '%';
    if (texto) texto.textContent = progresso + '%';

    if (botao) {
        const liberado = todosModulosConcluidos();
        botao.disabled = !liberado;
        botao.classList.toggle('btn-cert-desabilitado', !liberado);
        botao.title = liberado
            ? 'Emitir certificado'
            : 'Conclua todos os módulos para emitir o certificado';
    }
}
// Renderiza gráfico visual de desempenho por módulo na Apostila
function renderizarDashboardEstudos() {
  const container = document.getElementById('studyChartBars');
  if (!container) return;
  const modulos = [
    { id: 1, nome: 'Módulo 1 · Fundamentos' },
    { id: 2, nome: 'Módulo 2 · Genética & CRISPR' },
    { id: 3, nome: 'Módulo 3 · Bioinformática' },
    { id: 4, nome: 'Módulo 4 · Bioprocessos & Ética' }
  ];
  const prog = typeof getProgressoModulos === 'function' ? getProgressoModulos() : {};
  let concluidos = 0;
  let soma = 0;
  container.innerHTML = modulos.map(m => {
    const pct = Math.min(100, Math.max(0, Number(prog[m.id]?.percentual || 0)));
    if (pct >= 70) concluidos++;
    soma += pct;
    return `<div style="padding:12px 14px;border-radius:12px;background:rgba(0,0,0,0.14);border:1px solid rgba(112,174,132,0.2);">
      <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:600;margin-bottom:8px;">
        <span>${m.nome}</span>
        <span style="color:#70ae84;">${pct}%</span>
      </div>
      <div style="height:10px;border-radius:999px;background:rgba(255,255,255,0.1);overflow:hidden;">
        <div style="height:100%;width:${pct}%;border-radius:999px;background:linear-gradient(90deg,#2e7d52,#70ae84);transition:width .6s ease;"></div>
      </div>
    </div>`;
  }).join('');

  const elMod = document.getElementById('dashModulosConcluidos');
  const elMed = document.getElementById('dashMediaGeral');
  const elAul = document.getElementById('dashAulasTotal');
  if (elMod) elMod.textContent = `${concluidos} / ${modulos.length}`;
  if (elMed) elMed.textContent = `${Math.round(soma / modulos.length)}%`;
  try {
    const aulas = JSON.parse(localStorage.getItem('biotech_aulas_concluidas') || '{}');
    const totalFeitas = Object.values(aulas).reduce((acc, v) => acc + (Array.isArray(v?.feitas) ? v.feitas.length : 0), 0);
    if (elAul) elAul.textContent = String(totalFeitas);
  } catch {}
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', renderizarDashboardEstudos);
} else {
  renderizarDashboardEstudos();
}
