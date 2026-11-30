/* =========================================
   BioTech Solutions - Script Principal
   ========================================= */

// --- 1. LÓGICA DO MENU MOBILE (Hambúrguer) ---
document.addEventListener('DOMContentLoaded', () => {
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }
});


// --- 2. alternância entre LOGIN e CADASTRO (Página Inicial) ---
function toggleForms(type) {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    if (type === 'register') {
        loginForm.classList.remove('active-form');
        registerForm.classList.add('active-form');
    } else {
        registerForm.classList.remove('active-form');
        loginForm.classList.add('active-form');
    }
}


// --- 3. SIMULAÇÃO DE ENVIO (Login) ---
document.getElementById('loginForm')?.addEventListener('submit', function(e) {
    e.preventDefault(); // Impede recarregar a página
    
    const email = document.getElementById('loginEmail').value;
    const pass = document.getElementById('loginPass').value;
    
    console.log("--- Login Tentado ---");
    console.log("Email:", email);
    console.log("Senha:", pass);
    
    alert("Login realizado com sucesso!\n(Breve você será redirecionado)");
});

// --- 4. SIMULAÇÃO DE ENVIO (Cadastro) ---
document.getElementById('registerForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const pass = document.getElementById('regPass').value;
    
    console.log("--- Novo Cadastro ---");
    console.log("Nome:", name);
    console.log("Email:", email);
    console.log("Senha:", pass);
    
    alert("Cadastro realizado com sucesso!\nBem-vindo à BioTech.");
});


// --- 5. LÓGICA DO QUESTIONÁRIO ATUALIZADA ---
function checkAnswers() {
    const correctAnswers = {
        q1: 'b', // Mitocôndria
        q2: 'a', // Clustered Regularly...
        q3: 'c'  // Ambas as alternativas
    };

    let score = 0;
    let total = Object.keys(correctAnswers).length;
    let resultBox = document.getElementById('result-box');

    if (!resultBox) return;

    for (let question in correctAnswers) {
        const selected = document.querySelector(`input[name="${question}"]:checked`);
        if (selected && selected.value === correctAnswers[question]) {
            score++;
        }
    }

    // Calcula porcentagem obtida pelo usuário
    const percentage = Math.round((score / total) * 100);
    
    let message = "";
    let className = "";

    if (percentage === 100) {
        message = `🏆 Parabéns! Você acertou ${score}/${total} (100%)\nVocê é um expert em Biotecnologia!`;
        className = "success";
    } else if (percentage >= 60) {
        message = `👍 Bom trabalho! Você acertou ${score}/${total} (${percentage}%)\nContinue estudando!`;
        className = "success";
    } else {
        message = `📚 Precisa melhorar! Você acertou ${score}/${total} (${percentage}%)\nRevise o material da aula.`;
        className = "error";
    }

    // EXIBE O RESULTADO NA TELA
    resultBox.className = `result ${className}`;
    resultBox.textContent = message;
    resultBox.classList.remove('hidden');
    resultBox.scrollIntoView({ behavior: 'smooth' });

    /* AQUI ACONTECE A MÁGICA:
       Se o usuário responder o questionário da página atual (ex: Produção Científica),
       passamos o ID correspondente do HTML e a porcentagem calculada.
    */
    atualizarProgresso('card-producao', percentage);
}

/**
 * Função utilitária para atualizar a interface visual da barra de progresso
 * @param {string} idCard - O ID do elemento HTML do card do questionário
 * @param {number} novaPorcentagem - Valor de 0 a 100 da nota obtida
 */
function atualizarProgresso(idCard, novaPorcentagem) {
    const card = document.getElementById(idCard);
    if (!card) return;

    const progressBar = card.querySelector('.progress-bar');
    const textSmall = card.querySelector('small');

    if (progressBar && textSmall) {
        // Atualiza a largura da barra via CSS inline
        progressBar.style.width = `${novaPorcentagem}%`;
        // Atualiza o texto descritivo
        textSmall.textContent = `${novaPorcentagem}%`;
    }
}



/// --- FIM DO SCRIPT ---


/* =========================================
   6. CARROSSEL DE MÓDULOS (AULAS) - ESTEIRA INFINITA
   ========================================= */

// --- DADOS DOS MÓDULOS (10 no total) ---
const modulos = {
    1: {
        titulo: "Genética Básica: Do DNA ao CRISPR",
        descricao: "Nesta aula você irá aprender os conceitos fundamentais de hereditariedade, estrutura do DNA e como a técnica CRISPR está revolucionando a engenharia genética.",
        duracao: "Duração: 45 min"
    },
    2: {
        titulo: "Biotecnologia Vegetal e Transgenia",
        descricao: "Explore como a biotecnologia vegetal permite criar plantas resistentes a pragas, secas e doenças, e as implicações para a agricultura moderna.",
        duracao: "Duração: 38 min"
    },
    3: {
        titulo: "Bioinformática e Big Data na Saúde",
        descricao: "Descubra como algoritmos e inteligência artificial estão sendo usados para analisar sequências genômicas e acelerar descobertas médicas.",
        duracao: "Duração: 52 min"
    },
    4: {
        titulo: "Ética e Limites da Manipulação Genética",
        descricao: "Debate aprofundado sobre os dilemas éticos envolvendo edição de embriões humanos, patenteamento de genes e acesso igualitário à biotecnologia.",
        duracao: "Duração: 41 min"
    },
    5: {
        titulo: "Morfologia Humana e Biotecnologia",
        descricao: "Estude a relação entre estruturas celulares e teciduais humanas com as aplicações biotecnológicas na medicina regenerativa e terapia gênica.",
        duracao: "Duração: 49 min"
    },
    6: {
        titulo: "Produção Científica e Metodologia",
        descricao: "Aprenda a estruturar pesquisas científicas na área de biotecnologia, desde a formulação de hipóteses até a publicação em periódicos internacionais.",
        duracao: "Duração: 35 min"
    },
    7: {
        titulo: "Bioética e Direitos Humanos",
        descricao: "Reflita sobre a relação entre os avanços biotecnológicos e a garantia dos direitos humanos, abordando consentimento, privacidade genética e justiça social.",
        duracao: "Duração: 44 min"
    },
    8: {
        titulo: "Imunologia e Desenvolvimento de Vacinas",
        descricao: "Compreenda como o sistema imunológico responde a patógenos e como a biotecnologia acelera o desenvolvimento de vacinas, incluindo as plataformas de mRNA.",
        duracao: "Duração: 47 min"
    },
    9: {
        titulo: "Biotecnologia Industrial e Biocombustíveis",
        descricao: "Veja como microrganismos geneticamente modificados são utilizados na produção de biocombustíveis, enzimas e bioplásticos em escala industrial.",
        duracao: "Duração: 39 min"
    },
    10: {
        titulo: "Nanotecnologia Aplicada à Saúde",
        descricao: "Explore a interseção entre nanotecnologia e biotecnologia na criação de sistemas de liberação de medicamentos, diagnósticos precoces e terapias direcionadas.",
        duracao: "Duração: 50 min"
    }
};

const TOTAL_MODULOS = Object.keys(modulos).length; // 10

// trackStart = índice (0-based) do primeiro módulo visível na esteira
let trackStart = 0;

// número do módulo selecionado/ativo no player de vídeo
let moduloAtivo = 1;

// guarda quantos botões estão sendo exibidos, para detectar mudanças no resize
let visibleCountAtual = 0;

// --- DEFINE QUANTOS BOTÕES CABEM NA ESTEIRA (máximo de 6) ---
function getVisibleCount() {
    const largura = window.innerWidth;
    if (largura <= 480) return 2;
    if (largura <= 768) return 3;
    if (largura <= 1100) return 4;
    return Math.min(6, TOTAL_MODULOS);
}

// --- CRIA UM BOTÃO DE MÓDULO ---
function createModuloBtn(numero) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'modulo-btn' + (numero === moduloAtivo ? ' active' : '');
    btn.textContent = 'Módulo ' + numero;
    btn.dataset.modulo = numero;
    return btn;
}

// --- CRIA OS BOTÕES VISÍVEIS DA ESTEIRA ---
function buildModuloButtons(track) {
    const visibleCount = getVisibleCount();
    visibleCountAtual = visibleCount;
    track.innerHTML = '';

    for (let i = 0; i < visibleCount; i++) {
        // Aritmética circular: garante que após o último módulo volte ao primeiro
        const numero = ((trackStart + i) % TOTAL_MODULOS) + 1;
        track.appendChild(createModuloBtn(numero));
    }
}

// --- RENDERIZA A ESTEIRA (sem animação) ---
function renderTrack() {
    const track = document.getElementById('aulasTrack');
    if (!track) return;
    try {
        const atual = JSON.parse(localStorage.getItem('biotech_aula_ativa') || 'null');
        if (!atual || Number(atual.modulo) !== 1) {
            localStorage.setItem('biotech_aula_ativa', JSON.stringify({ modulo: 1, indice: 0 }));
        }
    } catch (_) {}
    buildModuloButtons(track);
}

// --- BOTÃO "IR PRO LADO" (ESTEIRA INFINITA COM DESLIZE REAL) ---
const GAP_PX = 14; // deve bater com o "gap" definido em .aulas-track no CSS

function moveCarousel(direction) {
    const track = document.getElementById('aulasTrack');
    if (!track || track.dataset.animating === 'true') return;

    const visibleCount = getVisibleCount();
    const trackWidth = track.clientWidth;
    const btnWidth = (trackWidth - GAP_PX * (visibleCount - 1)) / visibleCount;
    const step = btnWidth + GAP_PX;

    track.dataset.animating = 'true';

    // Monta a lista de módulos extra (visibleCount + 1) para o deslize
    let numeros = [];
    if (direction > 0) {
        // módulos atuais + 1 extra entrando pela direita
        for (let i = 0; i <= visibleCount; i++) {
            numeros.push(((trackStart + i) % TOTAL_MODULOS) + 1);
        }
    } else {
        // 1 extra entrando pela esquerda + módulos atuais
        for (let i = -1; i < visibleCount; i++) {
            numeros.push(((trackStart + i + TOTAL_MODULOS) % TOTAL_MODULOS) + 1);
        }
    }

    // Renderiza os botões com largura fixa (para caberem fora da área visível)
    track.style.transition = 'none';
    track.innerHTML = '';
    numeros.forEach(numero => {
        const btn = createModuloBtn(numero);
        btn.style.flex = `0 0 ${btnWidth}px`;
        track.appendChild(btn);
    });

    // Posição inicial: já desloca uma "casa" para a esquerda quando voltando
    track.style.transform = direction > 0 ? 'translateX(0)' : `translateX(-${step}px)`;

    // Força o reflow para garantir que a posição inicial seja aplicada sem animação
    track.offsetHeight;

    // Anima até a posição final (deslizando para o lado)
    track.style.transition = 'transform 0.35s ease';
    requestAnimationFrame(() => {
        track.style.transform = direction > 0 ? `translateX(-${step}px)` : 'translateX(0)';
    });

    track.addEventListener('transitionend', function handler() {
        track.removeEventListener('transitionend', handler);

        // Aritmética circular: garante que do módulo 10 volte ao módulo 1, e vice-versa
        trackStart = (trackStart + direction + TOTAL_MODULOS) % TOTAL_MODULOS;

        // Reconstrói a esteira "normal" (sem o botão extra e sem largura fixa)
        track.style.transition = 'none';
        track.style.transform = 'translateX(0)';
        buildModuloButtons(track);

        track.dataset.animating = 'false';
    }, { once: true });
}

// --- TROCA O VÍDEO COM ANIMAÇÃO AO SELECIONAR UM MÓDULO ---
function selecionarModulo(btn, num) {
    moduloAtivo = num;

    // Cada aula mantém seu próprio contexto. Ao trocar de módulo, os cards
    // consultam somente os resultados daquela aula, sem herdar a aula anterior.
    const contextoAula = { modulo: num, indice: 0 };
    try { localStorage.setItem('biotech_aula_ativa', JSON.stringify(contextoAula)); } catch (_) {}
    document.querySelectorAll('.questionario-card').forEach(card => {
        const url = new URL(card.href, window.location.href);
        url.searchParams.set('modulo', String(num));
        url.searchParams.set('aula', '0');
        card.href = url.href;
    });
    if (typeof window.renderizarCardsQuestionarios === 'function') {
        window.renderizarCardsQuestionarios();
    }

    // Atualiza botão ativo apenas entre os visíveis na esteira
    document.querySelectorAll('.modulo-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    const dados = modulos[num];
    const wrapper = document.querySelector('.video-wrapper');

    // Fade out
    wrapper.classList.add('video-fade');

    setTimeout(() => {
        document.getElementById('videoPlayerTitle').textContent = dados.titulo;
        document.getElementById('videoPlayerDuration').textContent = dados.duracao;
        document.getElementById('videoTitle').textContent = dados.titulo;
        document.getElementById('videoDesc').textContent = dados.descricao;
        document.getElementById('videoModuloTag').textContent = 'Módulo ' + num;

        // Fade in
        wrapper.classList.remove('video-fade');
    }, 280);
}

// --- INICIALIZAÇÃO + REAJUSTE AO REDIMENSIONAR A TELA ---
document.addEventListener('DOMContentLoaded', () => {
    const track = document.getElementById('aulasTrack');
    if (!track) return;

    // Os 6 primeiros módulos já vêm prontos no HTML (sem espera para aparecer).
    // Só reconstrói agora se o tamanho da tela exigir um número diferente de botões.
    visibleCountAtual = 6;
    if (getVisibleCount() !== visibleCountAtual) {
        renderTrack();
    }

    // Delegação de clique: funciona tanto para os botões do HTML quanto para os recriados via JS
    track.addEventListener('click', (e) => {
        const btn = e.target.closest('.modulo-btn');
        if (!btn) return;
        selecionarModulo(btn, parseInt(btn.dataset.modulo, 10));
    });

    window.addEventListener('resize', () => {
        // Só reconstrói se o número de botões visíveis realmente mudar
        if (getVisibleCount() !== visibleCountAtual) {
            renderTrack();
        }
    });
});

/* =========================================
   7. BLOCO CERTIFICADO
   ========================================= */

function emitirCertificado() {
    const overlay = document.getElementById('certModalOverlay');
    if (!overlay) return;

    // Preenche a data atual em português
    const agora = new Date();
    const meses = [
        'janeiro','fevereiro','março','abril','maio','junho',
        'julho','agosto','setembro','outubro','novembro','dezembro'
    ];
    const dataFormatada = `${agora.getDate()} de ${meses[agora.getMonth()]} de ${agora.getFullYear()}`;
    const dataEl = document.getElementById('certData');
    if (dataEl) dataEl.textContent = dataFormatada;

    // Gera código único de autenticidade
    const codigo = 'BT-' + agora.getFullYear() + '-' + Math.floor(100000 + Math.random() * 900000);
    const codigoEl = document.getElementById('certCodigo');
    if (codigoEl) codigoEl.textContent = codigo;

    // Nome do usuário (pega do localStorage se disponível, senão usa padrão)
    const nome = localStorage.getItem('biotech_nome_usuario') || 'Estudante BioTech';
    const nomeEl = document.getElementById('certNomeAluno');
    if (nomeEl) nomeEl.textContent = nome;

    // Exibe o modal
    overlay.classList.add('ativo');
    document.body.style.overflow = 'hidden';
}

function fecharCertificado(event, forcar) {
    const overlay = document.getElementById('certModalOverlay');
    const modal = document.getElementById('certModal');
    if (!overlay) return;

    // Fecha ao clicar fora do modal ou pelo botão X
    if (forcar || (event && event.target === overlay)) {
        overlay.classList.remove('ativo');
        document.body.style.overflow = '';
    }
}

function baixarCertificado() {
    // Abre janela de impressão (o usuário pode salvar como PDF)
    const conteudo = document.getElementById('certDocumento');
    if (!conteudo) return;

    const janelaImpressao = window.open('', '_blank', 'width=800,height=600');
    janelaImpressao.document.write(`
        <!DOCTYPE html>
        <html lang="pt-br">
        <head>
            <meta charset="UTF-8">
            <title>Certificado BioTech Solutions</title>
            <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
            <style>
                :root {
                    --primary: #1b4332;
                    --secondary: #2d6a4f;
                    --accent: #52b788;
                    --light: #d8f3dc;
                }
                body {
                    font-family: 'Segoe UI', sans-serif;
                    background: #fff;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    min-height: 100vh;
                    margin: 0;
                    padding: 30px;
                    box-sizing: border-box;
                }
                ${document.querySelector('style') ? '' : ''}
            </style>
            <link rel="stylesheet" href="apostila.css">
        </head>
        <body>
            <div class="cert-documento" style="max-width:660px;width:100%;">
                ${conteudo.innerHTML}
            </div>
            <script>
                window.onload = function() { window.print(); }
            <\/script>
        </body>
        </html>
    `);
    janelaImpressao.document.close();
}

function compartilharCertificado() {
    const nome = document.getElementById('certNomeAluno')?.textContent || 'Estudante';
    const texto = `🎓 Acabei de concluir o curso de Biotecnologia Aplicada na BioTech Solutions! #BioTech #Biotecnologia #Certificado`;

    if (navigator.share) {
        navigator.share({ title: 'Certificado BioTech Solutions', text: texto })
            .catch(() => {});
    } else {
        // Fallback: copia o texto para a área de transferência
        navigator.clipboard?.writeText(texto).then(() => {
            alert('Texto copiado! Cole nas suas redes sociais. 🎓');
        }).catch(() => {
            alert('Compartilhe: ' + texto);
        });
    }
}

// Fecha o modal ao pressionar ESC
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') fecharCertificado(null, true);
});
