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
    try {
        const bruto = localStorage.getItem(BIOTECH_STORAGE_KEY);
        return bruto ? JSON.parse(bruto) : {};
    } catch (e) {
        console.warn('Não foi possível ler o progresso salvo:', e);
        return {};
    }
}

// Salva/atualiza o resultado de um módulo. Chamado pelo validateQuiz() de
// cada página de questionário assim que o aluno envia as respostas.
function salvarProgressoModulo(moduloId, percentual) {
    const dados = getProgressoModulos();
    const anterior = dados[moduloId] || {};

    dados[moduloId] = {
        percentual: Math.max(percentual, anterior.percentual || 0),
        concluido: true, // enviar o questionário já conta como "módulo concluído"
        data: new Date().toISOString()
    };

    localStorage.setItem(BIOTECH_STORAGE_KEY, JSON.stringify(dados));
    return dados[moduloId];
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

/* --------------------------------------------------------------------------
   AVISO DE DESBLOQUEIO (exibido na própria página do questionário logo após
   o aluno enviar as respostas, avisando qual módulo acabou de ser liberado)
   -------------------------------------------------------------------------- */
function exibirDesbloqueioProximoModulo(moduloAtualId) {
    const indice = BIOTECH_MODULOS_ORDEM.indexOf(moduloAtualId);
    const idProximo = BIOTECH_MODULOS_ORDEM[indice + 1];

    const existente = document.querySelector('.biotech-toast-bloqueio');
    if (existente) existente.remove();

    const toast = document.createElement('div');
    toast.className = 'biotech-toast-bloqueio biotech-toast-sucesso';

    if (idProximo) {
        const infoProximo = BIOTECH_MODULOS_INFO[idProximo];
        toast.innerHTML = `
            <i class="fas fa-unlock" style="color:#69f0ae;"></i>
            <span>Módulo concluído! <strong>${infoProximo.nome}</strong> foi desbloqueado.
            <a href="${infoProximo.arquivo}" style="color:#69f0ae; font-weight:700; text-decoration:underline;">Ir agora</a></span>
        `;
    } else {
        toast.innerHTML = `
            <i class="fas fa-trophy" style="color:#ffd54f;"></i>
            <span>Parabéns! Você concluiu o último módulo da trilha.
            <a href="apostila.html" style="color:#ffd54f; font-weight:700; text-decoration:underline;">Emitir certificado</a></span>
        `;
    }

    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('visivel'));
    setTimeout(() => {
        toast.classList.remove('visivel');
        setTimeout(() => toast.remove(), 400);
    }, 5000);
}
