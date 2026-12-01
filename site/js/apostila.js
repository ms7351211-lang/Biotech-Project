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

    // Renderiza o estado dos questionários
    if (typeof renderizarCardsQuestionarios === 'function') {
        renderizarCardsQuestionarios();
    }
});


/* =========================================
   HEADER / NAVBAR / PERFIL DO USUÁRIO
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {

    const userProfile = document.getElementById('userProfile');
    const userTrigger = document.getElementById('userTrigger');
    const logoutBtn = document.getElementById('logoutBtn');
    const navbar = document.getElementById('navbar');


    // =========================================
    // ABRIR / FECHAR PERFIL
    // =========================================

    if (userProfile && userTrigger) {

        userTrigger.addEventListener('click', (e) => {

            e.stopPropagation();

            userProfile.classList.toggle('open');

        });


        document.addEventListener('click', (e) => {

            if (!userProfile.contains(e.target)) {

                userProfile.classList.remove('open');

            }

        });

    }


    // =========================================
    // CARREGAR USUÁRIO
    // =========================================

    function loadUserData() {

        const sessionData =
            localStorage.getItem('userLoggedIn');


        /*
         IMPORTANTE:

         Antes estava:

         window.location.href = 'login.html';

         Isso causava:

         Cannot GET /Apostila_Biotech_v4_atualizado/login.html

         Agora ele volta para index.html.
        */

        if (!sessionData) {

            window.location.href = 'login.html';

            return;

        }


        try {

            const user =
                JSON.parse(sessionData);


            const name =
                user.name || 'Usuário';

            const email =
                user.email || 'usuario@biotech.com';

            const course =
                user.course || 'Biotecnologia';

            const id =
                user.id || 'BT-0000';

            const since =
                user.since || '2026';


            const initial =
                name.trim()
                    .charAt(0)
                    .toUpperCase() || 'U';


            const campos = {

                userAvatar:
                    initial,

                userCardAvatar:
                    initial,

                userTriggerName:
                    name,

                userCardName:
                    name,

                userCardEmail:
                    email,

                userCardCourse:
                    course,

                userCardId:
                    id,

                userCardSince:
                    since

            };


            Object.entries(campos)
                .forEach(([elementId, value]) => {

                    const element =
                        document.getElementById(elementId);

                    if (element) {

                        element.textContent = value;

                    }

                });


            // Nome utilizado posteriormente
            // no certificado

            localStorage.setItem(
                'biotech_nome_usuario',
                name
            );


        } catch (error) {

            console.error(
                'Erro ao carregar os dados do usuário:',
                error
            );


            localStorage.removeItem(
                'userLoggedIn'
            );


            window.location.href =
                'login.html';

        }

    }


    loadUserData();


    // =========================================
    // LOGOUT
    // =========================================

    if (logoutBtn) {

        logoutBtn.addEventListener(
            'click',
            () => {

                localStorage.removeItem(
                    'userLoggedIn'
                );


                localStorage.removeItem(
                    'biotech_nome_usuario'
                );


                window.location.href =
                    'login.html';

            }
        );

    }


    // =========================================
    // NAVBAR AO ROLAR
    // =========================================

    if (navbar) {

        const atualizarNavbar = () => {

            navbar.classList.toggle(
                'scrolled',
                window.scrollY > 60
            );

        };


        atualizarNavbar();


        window.addEventListener(
            'scroll',
            atualizarNavbar,
            {
                passive: true
            }
        );

    }


    // =========================================
    // LINK ATIVO AUTOMATICAMENTE
    // =========================================

    const paginaAtual =

        window.location.pathname
            .split('/')
            .pop()

        || 'apostila.html';


    document
        .querySelectorAll('.nav-links a')
        .forEach((link) => {

            const href =

                (
                    link.getAttribute('href')
                    || ''
                )

                    .replace(/^#/, '');


            link.classList.toggle(

                'active',

                href === paginaAtual

            );

        });

});


// =========================================
// LOGIN / CADASTRO
// =========================================

function toggleForms(type) {

    const loginForm =
        document.getElementById('loginForm');

    const registerForm =
        document.getElementById('registerForm');


    if (!loginForm || !registerForm) {

        return;

    }


    if (type === 'register') {

        loginForm.classList.remove(
            'active-form'
        );

        registerForm.classList.add(
            'active-form'
        );

    } else {

        registerForm.classList.remove(
            'active-form'
        );

        loginForm.classList.add(
            'active-form'
        );

    }

}


// =========================================
// LOGIN
// =========================================

document
    .getElementById('loginForm')
    ?.addEventListener(
        'submit',
        function (e) {

            e.preventDefault();


            const email =

                document.getElementById(
                    'loginEmail'
                )?.value || '';


            const pass =

                document.getElementById(
                    'loginPass'
                )?.value || '';


            console.log(
                "--- Login Tentado ---"
            );

            console.log(
                "Email:",
                email
            );

            console.log(
                "Senha:",
                pass
            );


            alert(
                "Login realizado com sucesso!\n" +
                "(Breve você será redirecionado)"
            );

        }
    );


// =========================================
// CADASTRO
// =========================================

document
    .getElementById('registerForm')
    ?.addEventListener(
        'submit',
        function (e) {

            e.preventDefault();


            const name =

                document.getElementById(
                    'regName'
                )?.value || '';


            const email =

                document.getElementById(
                    'regEmail'
                )?.value || '';


            const pass =

                document.getElementById(
                    'regPass'
                )?.value || '';


            console.log(
                "--- Novo Cadastro ---"
            );

            console.log(
                "Nome:",
                name
            );

            console.log(
                "Email:",
                email
            );

            console.log(
                "Senha:",
                pass
            );


            alert(
                "Cadastro realizado com sucesso!\n" +
                "Bem-vindo à BioTech."
            );

        }
    );


// =========================================
// QUESTIONÁRIOS + BLOQUEIO SEQUENCIAL
// =========================================

// Ordem obrigatória dos questionários.
// O próximo só fica disponível depois
// que o anterior for respondido.

const QUESTIONARIOS_ORDEM = [

    {
        chave: 'raciocinio',
        cardId: 'card-raciocinio',
        pagina: 'raciocinio-cientifico.html'
    },

    {
        chave: 'producao',
        cardId: 'card-producao',
        pagina: 'producao-cientifica.html'
    },

    {
        chave: 'bioetica',
        cardId: 'card-bioetica',
        pagina: 'bioetica-direitos-humanos.html'
    },

    {
        chave: 'morfologia',
        cardId: 'card-morfologia',
        pagina: 'morfologia-humana.html'
    }

];


const CHAVE_PROGRESSO_QUESTIONARIOS =
    'biotech_progresso_questionarios';


// =========================================
// LER PROGRESSO
// =========================================

function lerProgressoQuestionarios() {

    try {

        return JSON.parse(

            localStorage.getItem(
                CHAVE_PROGRESSO_QUESTIONARIOS
            )

        ) || {};

    }

    catch (erro) {

        console.warn(

            'Não foi possível ler o progresso dos questionários:',

            erro

        );


        return {};

    }

}


// =========================================
// SALVAR PROGRESSO
// =========================================

function salvarProgressoQuestionarios(
    progresso
) {

    localStorage.setItem(

        CHAVE_PROGRESSO_QUESTIONARIOS,

        JSON.stringify(
            progresso
        )

    );

}


// =========================================
// NORMALIZAR NOTA
// =========================================

function normalizarNotaQuestionario(
    valor
) {

    const numero =
        Number(valor);


    if (
        !Number.isFinite(numero)
    ) {

        return 0;

    }


    return Math.max(

        0,

        Math.min(

            100,

            Math.round(numero)

        )

    );

}


// =========================================
// IDENTIFICAR QUESTIONÁRIO ATUAL
// =========================================

function obterQuestionarioAtual() {

    const paginaAtual =

        window.location.pathname

            .split('/')

            .pop()

            .toLowerCase();


    return QUESTIONARIOS_ORDEM.find(

        item =>

            item.pagina
                .toLowerCase()

            === paginaAtual

    ) || null;

}


// =========================================
// QUESTIONÁRIO FOI RESPONDIDO?
// =========================================

function questionarioRespondido(chave) {
    if (typeof moduloEstaConcluido === 'function') return moduloEstaConcluido(chave);
    return Object.prototype.hasOwnProperty.call(lerProgressoQuestionarios(), chave);
}

// =========================================
// PEGAR NOTA
// =========================================

function obterNotaQuestionario(
    chave
) {

    const progresso =
        lerProgressoQuestionarios();


    if (

        !Object.prototype
            .hasOwnProperty
            .call(

                progresso,

                chave

            )

    ) {

        return 0;

    }


    return normalizarNotaQuestionario(

        progresso[chave]

    );

}


// =========================================
// QUESTIONÁRIO ESTÁ LIBERADO?
// =========================================

function questionarioLiberado(
    indice
) {

    // Primeiro questionário sempre liberado

    if (
        indice === 0
    ) {

        return true;

    }


    const anterior =

        QUESTIONARIOS_ORDEM[
        indice - 1
        ];


    // O próximo só libera depois
    // que o anterior for respondido.

    return questionarioRespondido(

        anterior.chave

    );

}


// =========================================
// REGISTRAR RESULTADO
// =========================================

function registrarResultadoQuestionario(

    chave,

    porcentagem

) {

    const progresso =
        lerProgressoQuestionarios();


    progresso[chave] =

        normalizarNotaQuestionario(
            porcentagem
        );


    salvarProgressoQuestionarios(
        progresso
    );


    // Atualiza a tela automaticamente

    renderizarCardsQuestionarios();

}


// =========================================
// CORRIGIR QUESTIONÁRIO
// =========================================

function checkAnswers() {

    const correctAnswers = {

        q1: 'b',

        q2: 'a',

        q3: 'c'

    };


    let score = 0;


    const total =

        Object.keys(
            correctAnswers
        ).length;


    const resultBox =

        document.getElementById(
            'result-box'
        );


    if (!resultBox) {

        return;

    }


    // =====================================
    // VERIFICAR TODAS AS QUESTÕES
    // =====================================

    for (
        const question
        in correctAnswers
    ) {

        const selected =

            document.querySelector(

                `input[name="${question}"]:checked`

            );


        // Usuário deixou uma questão vazia

        if (!selected) {

            resultBox.className =
                'result error';


            resultBox.textContent =

                'Responda todas as questões antes de finalizar.';


            resultBox.classList.remove(
                'hidden'
            );


            resultBox.scrollIntoView({

                behavior:
                    'smooth'

            });


            return;

        }


        if (

            selected.value ===

            correctAnswers[
            question
            ]

        ) {

            score++;

        }

    }


    // =====================================
    // CALCULAR NOTA
    // =====================================

    const percentage =

        Math.round(

            (score / total)
            * 100

        );


    let message =
        '';


    let className =
        '';


    // =====================================
    // RESULTADO
    // =====================================

    if (
        percentage === 100
    ) {

        message =

            `🏆 Parabéns! Você acertou ${score}/${total} (100%)\n`

            +

            'Você é um expert em Biotecnologia!';


        className =
            'success';

    }


    else if (
        percentage >= 60
    ) {

        message =

            `👍 Bom trabalho! Você acertou ${score}/${total} (${percentage}%)\n`

            +

            'Continue estudando!';


        className =
            'success';

    }


    else {

        message =

            `📚 Precisa melhorar! Você acertou ${score}/${total} (${percentage}%)\n`

            +

            'Revise o material da aula.';


        className =
            'error';

    }


    resultBox.className =

        `result ${className}`;


    resultBox.textContent =
        message;


    resultBox.classList.remove(
        'hidden'
    );


    resultBox.scrollIntoView({

        behavior:
            'smooth'

    });


    // =====================================
    // DESCOBRIR QUAL QUESTIONÁRIO
    // FOI RESPONDIDO
    // =====================================

    const atual =

        obterQuestionarioAtual();


    if (atual) {

        // Salva a nota

        registrarResultadoQuestionario(

            atual.chave,

            percentage

        );


        // Compatibilidade
        // com sistema antigo

        atualizarProgresso(

            atual.cardId,

            percentage

        );

    }

}


// =========================================
// ATUALIZAR PROGRESSO
// =========================================

function atualizarProgresso(

    idCard,

    novaPorcentagem

) {

    const porcentagem =

        normalizarNotaQuestionario(
            novaPorcentagem
        );


    const card =

        document.getElementById(
            idCard
        );


    /*
       Descobre qual questionário
       corresponde ao card.
    */

    const item =

        QUESTIONARIOS_ORDEM.find(

            questionario =>

                questionario.cardId
                === idCard

        );


    // =====================================
    // SALVAR MESMO QUE O CARD
    // NÃO ESTEJA NESTA PÁGINA
    // =====================================

    if (item) {

        const progresso =
            lerProgressoQuestionarios();


        progresso[
            item.chave
        ] = porcentagem;


        salvarProgressoQuestionarios(
            progresso
        );

    }


    // =====================================
    // ATUALIZAR CARD
    // =====================================

    if (card) {

        const progressBar =

            card.querySelector(
                '.progress-bar'
            );


        const textSmall =

            card.querySelector(
                'small'
            );


        if (progressBar) {

            progressBar.style.width =

                `${porcentagem}%`;

        }


        if (textSmall) {

            textSmall.textContent =

                `${porcentagem}%`;

        }

    }


    renderizarCardsQuestionarios();

}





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

    // Renderiza o estado (bloqueado/disponível/concluído) de cada card de
    // questionário com base no progresso salvo no localStorage.
    if (typeof renderizarCardsQuestionarios === 'function') {
        renderizarCardsQuestionarios();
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
document.getElementById('loginForm')?.addEventListener('submit', function (e) {
    e.preventDefault(); // Impede recarregar a página

    const email = document.getElementById('loginEmail').value;
    const pass = document.getElementById('loginPass').value;

    console.log("--- Login Tentado ---");
    console.log("Email:", email);
    console.log("Senha:", pass);

    alert("Login realizado com sucesso!\n(Breve você será redirecionado)");
});

// --- 4. SIMULAÇÃO DE ENVIO (Cadastro) ---
document.getElementById('registerForm')?.addEventListener('submit', function (e) {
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

// ==========================================
// DADOS DOS MÓDULOS E AULAS
// ==========================================

const modulos = {
    1: {
        nome: "Módulo 1 — Fundamentos Científicos e Acadêmicos",

        aulas: [
            {
                titulo: "Leitura e Escrita Acadêmica"
            },

            {
                titulo: "Raciocínio Científico"
            },

            {
                titulo: "Metodologia Científica"
            },

            {
                titulo: "Bioética em Pesquisa"
            },

            {
                titulo: "Produção Científica"
            },

            {
                titulo: "Ética"
            },

            {
                titulo: "Vida e Sociedade na Era da Biotecnologia"
            }
        ]
    },


    2: {
        nome: "Módulo 2 — Biologia e Saúde Humana",

        aulas: [
            {
                titulo: "Aspectos Estruturais e Funcionais do Tecido Humano"
            },

            {
                titulo: "Biofísica"
            },

            {
                titulo: "Imunologia"
            },

            {
                titulo: "Farmacologia Geral"
            },

            {
                titulo: "Imunobiologia Aplicada ao Diagnóstico e Terapia"
            },

            {
                titulo: "Imunodiagnóstico"
            }
        ]
    },


    3: {
        nome: "Módulo 3 — Química e Biomoléculas",

        aulas: [
            {
                titulo: "Química Fundamental"
            },

            {
                titulo: "Estrutura, Composição e Propriedades da Matéria"
            },

            {
                titulo: "Química Orgânica"
            },

            {
                titulo: "Estrutura e Propriedade dos Compostos de Carbono"
            },

            {
                titulo: "Bioquímica"
            },

            {
                titulo: "Estruturas de Biomoléculas e Metabolismo"
            }
        ]
    },


    4: {
        nome: "Módulo 4 — Biologia Celular e Genética",

        aulas: [
            {
                titulo: "DNA e RNA"
            },

            {
                titulo: "Genética Básica"
            },

            {
                titulo: "Biologia Celular Animal"
            },

            {
                titulo: "Biologia Celular Vegetal"
            },

            {
                titulo: "Genética Estrutural e Herança"
            },

            {
                titulo: "Genômica"
            },

            {
                titulo: "Ciências Ômicas"
            },

            {
                titulo: "Engenharia Genética"
            },

            {
                titulo: "Técnicas de Biologia Molecular"
            },

            {
                titulo: "Bioinformática"
            }
        ]
    },


    5: {
        nome: "Módulo 5 — Microbiologia e Processos Biológicos",

        aulas: [
            {
                titulo: "Introdução à Microbiologia"
            },

            {
                titulo: "Microrganismos de Importância Biotecnológica"
            },

            {
                titulo: "Parasitologia Aplicada à Biotecnologia"
            },

            {
                titulo: "Virologia Molecular"
            },

            {
                titulo: "Microbiologia Industrial"
            },

            {
                titulo: "Biotecnologia de Microrganismos e Bioprospecção"
            },

            {
                titulo: "Tecnologia dos Processos Fermentativos"
            },

            {
                titulo: "Enzimas de Aplicação Industrial"
            }
        ]
    },


    6: {
        nome: "Módulo 6 — Tecnologia Laboratorial e Métodos",

        aulas: [
            {
                titulo: "Biossegurança"
            },

            {
                titulo: "Equipamentos Laboratoriais"
            },

            {
                titulo: "Técnicas de Microscopia"
            },

            {
                titulo: "Preparo de Amostras"
            },

            {
                titulo: "Métodos Analíticos em Biotecnologia"
            },

            {
                titulo: "Métodos Analíticos e Instrumentais"
            },

            {
                titulo: "Bioestatística"
            },

            {
                titulo: "Garantia da Qualidade"
            },

            {
                titulo: "Análise de Dados Biotecnológicos"
            },

            {
                titulo: "Biossensores"
            },

            {
                titulo: "Radioisótopos"
            },

            {
                titulo: "Biossegurança"
            }
        ]
    },


    7: {
        nome: "Módulo 7 — Biotecnologia Molecular",

        aulas: [
            {
                titulo: "Engenharia Genética"
            },

            {
                titulo: "PCR"
            },

            {
                titulo: "CRISPR-Cas9"
            },

            {
                titulo: "Clonagem Molecular"
            },

            {
                titulo: "Biotecnologia de Proteínas"
            },

            {
                titulo: "Expressão Gênica"
            },

            {
                titulo: "Tecnologia do DNA Recombinante"
            },

            {
                titulo: "Edição Genômica"
            },

            {
                titulo: "Aplicações da Engenharia Genética"
            }
        ]
    },


    8: {
        nome: "Módulo 8 — Bioinformática",

        aulas: [
            {
                titulo: "Introdução à Bioinformática"
            },

            {
                titulo: "Sequenciamento Genético"
            },

            {
                titulo: "Big Data Biológico"
            },

            {
                titulo: "Inteligência Artificial na Biologia"
            },

            {
                titulo: "Análise de Sequências Biológicas"
            },

            {
                titulo: "Bancos de Dados Biológicos"
            },

            {
                titulo: "Modelagem Molecular"
            },

            {
                titulo: "Proteômica"
            },

            {
                titulo: "Transcriptômica"
            },

            {
                titulo: "Aplicações de Bioinformática na Biotecnologia"
            }
        ]
    },


    9: {
        nome: "Módulo 9 — Biotecnologia Industrial e Inovação",

        aulas: [
            {
                titulo: "Fundamentos de Biotecnologia"
            },

            {
                titulo: "Operações Unitárias e Biorreatores"
            },

            {
                titulo: "Processos Industriais Biotecnológicos"
            },

            {
                titulo: "Engenharia de Produtos Biotecnológicos"
            },

            {
                titulo: "Nanotecnologia e Biomateriais"
            },

            {
                titulo: "Biopolímeros e Nanotecnologia"
            },

            {
                titulo: "Cultura de Células e Tecidos"
            },

            {
                titulo: "Biofármacos"
            },

            {
                titulo: "Medicina Regenerativa"
            },

            {
                titulo: "Desenvolvimento de Produtos e Projetos Biotecnológicos"
            },

            {
                titulo: "Bionegócios, Inovação e Propriedade Intelectual"
            }
        ]
    },


    10: {
        nome: "Módulo 10 — Biotecnologia Vegetal e Ambiental",

        aulas: [
            {
                titulo: "Biologia Vegetal"
            },

            {
                titulo: "Bioquímica e Fisiologia Molecular Vegetal"
            },

            {
                titulo: "Biotecnologia Vegetal"
            },

            {
                titulo: "Plantas in Vitro"
            },

            {
                titulo: "Melhoramento e Transformação Genética de Plantas"
            },

            {
                titulo: "Biotecnologia Ambiental"
            },

            {
                titulo: "Tratamento de Resíduos Convencionais e Alternativos"
            },

            {
                titulo: "Meio Ambiente, Sustentabilidade e Saúde"
            },

            {
                titulo: "Bioenergia e Biomassa"
            },

            {
                titulo: "Biocombustíveis e Biorrefinarias"
            }
        ]
    },


    11: {
        nome: "Módulo 11 — Biotecnologia Aplicada",

        aulas: [
            {
                titulo: "Biotecnologia na Saúde"
            },

            {
                titulo: "Biotecnologia Industrial"
            },

            {
                titulo: "Biotecnologia Ambiental"
            },

            {
                titulo: "Biotecnologia na Agricultura"
            },

            {
                titulo: "Biotecnologia Farmacêutica"
            },

            {
                titulo: "Diagnóstico Molecular"
            },

            {
                titulo: "Biotecnologia na Agricultura"
            },

            {
                titulo: "Biotecnologia e Saúde Pública"
            }
        ]
    },


    12: {
        nome: "Módulo 12 — Inovação e Mercado",

        aulas: [
            {
                titulo: "Empreendedorismo Científico"
            },

            {
                titulo: "Startups de Biotecnologia"
            },

            {
                titulo: "Inovação Tecnológica"
            },

            {
                titulo: "Mercado de Biotecnologia"
            },

            {
                titulo: "Gestão de Projetos Biotecnológicos"
            },

            {
                titulo: "Carreira e Mercado de Trabalho em Biotecnologia"
            }
        ]
    }

};

// ==========================================
// ELEMENTOS
// ==========================================

const customSelect = document.getElementById("customSelect");
const selectButton = document.getElementById("selectButton");
const selectOptions = document.getElementById("selectOptions");
const moduloSelecionado = document.getElementById("moduloSelecionado");
const aulasTrack = document.getElementById("aulasTrack");


// ==========================================
// ABRIR / FECHAR DROPDOWN
// ==========================================

selectButton.addEventListener("click", function () {
    const aberto = customSelect.classList.toggle("open");
    selectButton.setAttribute("aria-expanded", String(aberto));
});


// ==========================================
// CARREGAR AULAS
// ==========================================

function carregarAulas(numeroModulo) {

    const modulo = modulos[numeroModulo];

    aulasTrack.innerHTML = "";

    modulo.aulas.forEach(function (aula, index) {

        const card = document.createElement("div");

        card.classList.add("aula-card");

        card.innerHTML = `
            <div class="aula-numero">
                ${index + 1}
            </div>

            <h3>${aula.titulo}</h3>

        `;

        aulasTrack.appendChild(card);

    });

}

// ==========================================
// SELECIONAR MÓDULO
// ==========================================

document.querySelectorAll(".option").forEach(function (option) {

    option.addEventListener("click", function () {

        const numeroModulo = Number(this.dataset.modulo);
        if (!moduloDaApostilaLiberado(numeroModulo)) {
            avisarModuloApostilaBloqueado(numeroModulo); return;
        }

        // Atualiza texto
        moduloSelecionado.textContent = modulos[numeroModulo]?.nome || `Módulo ${numeroModulo}`;


        // Remove ativo dos outros
        document.querySelectorAll(".option").forEach(function (item) {

            item.classList.remove("active");

        });


        // Adiciona ativo
        this.classList.add("active");


        // Fecha menu
        customSelect.classList.remove("open");
        selectButton.setAttribute("aria-expanded", "false");


        // Carrega aulas
        carregarAulas(numeroModulo);


        // Volta para o início da esteira
        aulasTrack.scrollLeft = 0;

    });

});


// ==========================================
// FECHAR AO CLICAR FORA
// ==========================================

document.addEventListener("click", function (event) {

    if (!customSelect.contains(event.target)) {

        customSelect.classList.remove("open");
        selectButton.setAttribute("aria-expanded", "false");

    }

});


// ==========================================
// CARROSSEL
// ==========================================

function moveCarousel(direction) {

    aulasTrack.scrollBy({

        left: direction * 280,

        behavior: "smooth"

    });

}


carregarAulas(1);

/* =========================================
   7. BLOCO CERTIFICADO
   ========================================= */

function emitirCertificado() {
    const overlay = document.getElementById('certModalOverlay');
    if (!overlay) return;

    // Bloqueia a emissão se ainda houver módulos pendentes
    if (typeof todosModulosConcluidos === 'function' && !todosModulosConcluidos()) {
        if (typeof exibirAvisoGenerico === 'function') {
            exibirAvisoGenerico('Conclua todos os 4 questionários da trilha para liberar o certificado.');
        }
        return;
    }

    // Preenche a data atual em português
    const agora = new Date();
    const meses = [
        'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
        'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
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
            .catch(() => { });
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




// Dados das 4 apostilas teóricas + questões inéditas + gabarito
const apostilasData = {
    'raciocinio-cientifico': {
        titulo: 'Apostila: Raciocínio Científico',
        teoria: `
      <h2>1. Introdução ao Método Científico</h2>
      <p>O raciocínio científico baseia-se na observação sistemática, formulação de hipóteses, experimentação e análise rigorosa de dados. A ciência busca explicações testáveis e refutáveis sobre o mundo natural.</p>
      
      <h2>2. Hipótese Nula (H0) e Hipótese Alternativa (H1)</h2>
      <p>A hipótese nula representa a premissa de que não há efeito ou diferença significativa entre grupos. A hipótese alternativa propõe a existência de relação ou efeito. O teste estatístico busca rejeitar ou não a H0.</p>
      
      <h2>3. Variáveis e Controle Experimental</h2>
      <p>Variável independente é manipulada pelo pesquisador; variável dependente é a resposta medida. Grupos de controle garantem que os resultados observados sejam decorrentes apenas da intervenção.</p>
    `,
        questoes: [
            {
                id: 1,
                enunciado: "1. Em um experimento biológico, o grupo que não recebe o tratamento investigado é chamado de:",
                opcoes: ["A) Grupo experimental", "B) Grupo de controle", "C) Variável independente", "D) Amostra cega"]
            },
            {
                id: 2,
                enunciado: "2. Uma hipótese testável deve ser obrigatoriamente:",
                opcoes: ["A) Verdadeira em todas as situações", "B) Passível de falsificação ou refutação", "C) Aprovada por consenso moral", "D) Baseada apenas em intuição"]
            }
        ],
        gabarito: "Gabarito: 1-B | 2-B"
    },

    'producao-cientifica': {
        titulo: 'Apostila: Produção Científica',
        teoria: `
      <h2>1. Estrutura do Artigo Científico</h2>
      <p>Um artigo padrão segue a estrutura IMRaD (Introdução, Métodos, Resultados e Discussão). Cada seção possui papel fundamental na transparência e reprodutibilidade da pesquisa.</p>
      
      <h2>2. Revisão por Pares (Peer Review)</h2>
      <p>Mecanismo de avaliação rigoroso feito por especialistas do mesmo campo antes da publicação. Garante a integridade metodológica e relevância das descobertas.</p>
      
      <h2>3. Métricas e Fator de Impacto</h2>
      <p>O Fator de Impacto (FI) mede a média de citações recebidas pelos artigos de um periódico, sendo uma métrica tradicional para avaliar visibilidade acadêmica.</p>
    `,
        questoes: [
            {
                id: 1,
                enunciado: "1. Qual seção do artigo descreve o 'como' o estudo foi conduzido para permitir reprodutibilidade?",
                opcoes: ["A) Introdução", "B) Materiais e Métodos", "C) Discussão", "D) Conclusão"]
            },
            {
                id: 2,
                enunciado: "2. O processo em que especialistas anônimos avaliam um artigo antes da publicação chama-se:",
                opcoes: ["A) Patentear", "B) Revisão por pares", "C) Plágio acadêmico", "D) Indexação direta"]
            }
        ],
        gabarito: "Gabarito: 1-B | 2-B"
    },

    'bioetica-direitos-humanos': {
        titulo: 'Apostila: Bioética e Direitos Humanos',
        teoria: `
      <h2>1. Os Quatro Princípios da Bioética Principialista</h2>
      <p>Autonomia (respeito à decisão do indivíduo), Beneficência (fazer o bem), Não Maleficência (não causar dano) e Justiça (distribuição equitativa de recursos e riscos).</p>
      
      <h2>2. Termo de Consentimento Livre e Esclarecido (TCLE)</h2>
      <p>Documento essencial em pesquisas com seres humanos que garante a participação voluntária após explicação completa dos riscos e benefícios.</p>
      
      <h2>3. Declaração de Helsinque</h2>
      <p>Documento de referência mundial que estabelece os princípios éticos para a pesquisa médica envolvendo seres humanos.</p>
    `,
        questoes: [
            {
                id: 1,
                enunciado: "1. O princípio bioético que exige que o participante tome suas próprias decisões sem coerção é:",
                opcoes: ["A) Beneficência", "B) Autonomia", "C) Justiça", "D) Não maleficência"]
            },
            {
                id: 2,
                enunciado: "2. O documento assinado pelo voluntário confirmando seu entendimento sobre o estudo é o:",
                opcoes: ["A) TCLE", "B) Fator de Impacto", "C) Protocolo H0", "D) Código de Nuremberg"]
            }
        ],
        gabarito: "Gabarito: 1-B | 2-A"
    },

    'morfologia-humana': {
        titulo: 'Apostila: Morfologia Humana',
        teoria: `
      <h2>1. Organização Tecidual Humana</h2>
      <p>O corpo humano é composto por quatro tecidos fundamentais: Epitelial (revestimento e secreção), Conjuntivo (sustentação e preenchimento), Muscular (movimento) e Nervoso (condução de impulsos).</p>
      
      <h2>2. Planos Anatômicos</h2>
      <p>Orientação espacial do corpo: Plano Sagital (divide em direita e esquerda), Frontal/Coronal (divide em anterior e posterior) e Transverso (divide em superior e inferior).</p>
      
      <h2>3. Homeostase</h2>
      <p>Capacidade do organismo de manter a estabilidade do meio interno frente a alterações do ambiente externo através de mecanismos de feedback.</p>
    `,
        questoes: [
            {
                id: 1,
                enunciado: "1. O plano anatômico que divide o corpo humano nas porções superior e inferior é o:",
                opcoes: ["A) Sagital", "B) Coronal", "C) Transverso", "D) Oblíquo"]
            },
            {
                id: 2,
                enunciado: "2. O tecido responsável pelo revestimento de superfícies corporais e secreção glandular é o:",
                opcoes: ["A) Conjuntivo", "B) Epitelial", "C) Muscular", "D) Nervoso"]
            }
        ],
        gabarito: "Gabarito: 1-C | 2-B"
    }
};


// Conteúdo ampliado para a apostila exportada: objetivos, aplicações,
// estudo de caso, atividade orientada, glossário e síntese por disciplina.
const complementosApostila = {
    'raciocinio-cientifico': {
        objetivos: ['Diferenciar observação, hipótese, experimento, resultado e conclusão.', 'Reconhecer variáveis independentes, dependentes e fatores de controle.', 'Interpretar resultados sem confundir associação com causalidade.', 'Avaliar a clareza e a possibilidade de reprodução de um procedimento.'],
        aplicacaoTitulo: 'Exemplo aplicado: avaliação de um meio de cultura',
        aplicacao: 'Uma equipe compara o crescimento de microrganismos em dois meios de cultura. Para que a comparação seja válida, deve manter condições equivalentes de temperatura, tempo de incubação, volume e quantidade inicial de amostra. A composição do meio é a variável modificada; o crescimento observado é a resposta medida.',
        caso: 'Ao observar maior crescimento em um dos meios, a equipe não deve concluir imediatamente que um único componente foi responsável. É necessário conferir o desenho experimental, as repetições, possíveis fontes de erro e a variação entre amostras.',
        atividade: ['Escreva uma pergunta de pesquisa que possa ser testada.', 'Formule uma hipótese e uma hipótese nula para essa pergunta.', 'Identifique a variável independente, a dependente e três condições que precisam ser controladas.', 'Explique que resultado faria você rever a hipótese inicial.'],
        glossario: [['Hipótese', 'Explicação provisória que pode ser testada por observações ou experimentos.'], ['Reprodutibilidade', 'Possibilidade de obter resultados compatíveis ao repetir um estudo com procedimentos equivalentes.'], ['Amostra', 'Parte do conjunto estudado que é efetivamente analisada.'], ['Viés', 'Fator sistemático que pode distorcer a coleta, a análise ou a interpretação dos dados.']],
        sintese: 'O raciocínio científico exige perguntas claras, métodos transparentes, controle de variáveis e interpretação cuidadosa. Uma conclusão deve ser proporcional às evidências obtidas.'
    },
    'producao-cientifica': {
        objetivos: ['Reconhecer a função das seções de um artigo científico.', 'Distinguir fontes primárias, revisões e materiais de divulgação.', 'Compreender a avaliação por pares e seus limites.', 'Identificar práticas de autoria, citação e integridade acadêmica.'],
        aplicacaoTitulo: 'Exemplo aplicado: organização de um artigo experimental',
        aplicacao: 'Em um estudo que avalia uma enzima de interesse industrial, a introdução apresenta o problema e a justificativa; os métodos descrevem amostras, condições e análises; os resultados mostram os dados; e a discussão interpreta os achados em relação à pergunta inicial e à literatura consultada.',
        caso: 'Imagine que um manuscrito apresente apenas os resultados mais favoráveis e omita medições que não confirmaram a hipótese. Essa seleção compromete a transparência. O relato científico deve representar os procedimentos e resultados de maneira fiel, inclusive limitações e resultados inesperados.',
        atividade: ['Escolha um tema de biotecnologia e escreva uma pergunta de pesquisa.', 'Redija um objetivo geral que responda diretamente à pergunta.', 'Liste as informações que não poderiam faltar na seção de métodos.', 'Explique por que citar a fonte de uma ideia ou dado é indispensável.'],
        glossario: [['IMRaD', 'Organização frequente de artigos em Introdução, Métodos, Resultados e Discussão.'], ['Revisão por pares', 'Avaliação crítica de um manuscrito por especialistas da área.'], ['Fonte primária', 'Publicação que apresenta diretamente dados ou resultados originais de pesquisa.'], ['Integridade científica', 'Compromisso com honestidade, transparência, responsabilidade e rigor na pesquisa.']],
        sintese: 'A produção científica comunica conhecimento de forma verificável. Estrutura, referências adequadas, descrição metodológica e integridade são essenciais para que outras pessoas avaliem e compreendam uma pesquisa.'
    },
    'bioetica-direitos-humanos': {
        objetivos: ['Explicar autonomia, beneficência, não maleficência e justiça.', 'Compreender a finalidade do consentimento livre e esclarecido.', 'Reconhecer a importância da privacidade e da proteção de dados.', 'Analisar dilemas éticos sem reduzir decisões complexas a respostas simples.'],
        aplicacaoTitulo: 'Exemplo aplicado: pesquisa com amostras biológicas',
        aplicacao: 'Uma pesquisa pode utilizar amostras biológicas humanas para investigar características celulares. Antes da participação, as pessoas devem receber informações compreensíveis sobre finalidade, procedimentos, possíveis riscos, uso futuro das amostras, confidencialidade e formas de contato com a equipe responsável.',
        caso: 'Se uma equipe desejar reutilizar amostras para uma pergunta diferente da inicialmente apresentada, deverá verificar se essa utilização está coberta pelo consentimento e pelas aprovações éticas aplicáveis. A conveniência científica não substitui os direitos dos participantes.',
        atividade: ['Identifique quais informações precisam ser explicadas antes de solicitar consentimento.', 'Relacione uma decisão do estudo a cada um dos quatro princípios bioéticos.', 'Aponte dois cuidados para proteger a identidade dos participantes.', 'Explique como uma equipe pode agir quando os benefícios esperados e os riscos entram em conflito.'],
        glossario: [['Autonomia', 'Respeito à capacidade de a pessoa decidir de forma livre e informada.'], ['Beneficência', 'Dever de buscar benefícios e promover o bem-estar.'], ['Não maleficência', 'Dever de evitar ou reduzir danos injustificados.'], ['Justiça', 'Distribuição equitativa de benefícios, riscos e oportunidades.'], ['Confidencialidade', 'Proteção das informações obtidas durante a pesquisa.']],
        sintese: 'A bioética orienta decisões responsáveis em pesquisa e assistência. O avanço científico deve respeitar dignidade, direitos, privacidade, participação voluntária e distribuição justa de riscos e benefícios.'
    },
    'morfologia-humana': {
        objetivos: ['Relacionar células, tecidos, órgãos e sistemas do corpo humano.', 'Diferenciar os quatro tecidos fundamentais.', 'Utilizar planos anatômicos para descrever posições e cortes.', 'Relacionar estrutura e função na manutenção da homeostase.'],
        aplicacaoTitulo: 'Exemplo aplicado: análise de uma amostra de tecido',
        aplicacao: 'Na observação microscópica de uma amostra, a organização das células, a quantidade de matriz extracelular e a disposição das fibras ajudam a reconhecer características de um tecido. A interpretação deve considerar a região de origem, a preparação da lâmina e o aumento utilizado.',
        caso: 'Ao comparar uma amostra de tecido epitelial com uma de tecido conjuntivo, observe que o epitélio apresenta células próximas e pouca matriz extracelular, enquanto o conjuntivo costuma apresentar maior quantidade de matriz e diferentes fibras. A forma acompanha a função, mas há variações entre os tipos de tecido.',
        atividade: ['Monte uma tabela com os quatro tecidos fundamentais e suas funções gerais.', 'Descreva a diferença entre os planos sagital, frontal e transversal.', 'Explique como os sistemas nervoso e endócrino participam da homeostase.', 'Escolha um órgão e relacione pelo menos dois tecidos presentes nele.'],
        glossario: [['Epitélio', 'Tecido que reveste superfícies e cavidades e também forma glândulas.'], ['Tecido conjuntivo', 'Grupo de tecidos com funções de sustentação, preenchimento, transporte ou defesa.'], ['Homeostase', 'Manutenção de condições internas dentro de limites compatíveis com o funcionamento do organismo.'], ['Plano anatômico', 'Referência imaginária utilizada para orientar cortes e descrever regiões do corpo.']],
        sintese: 'A morfologia humana relaciona forma e função em diferentes níveis de organização. Compreender células, tecidos e planos anatômicos permite interpretar a estrutura dos órgãos e a integração dos sistemas.'
    }
};

function montarSecaoLista(titulo, itens) {
    return `<section class="pdf-section"><h2>${titulo}</h2><ol>${itens.map(item => `<li>${item}</li>`).join('')}</ol></section>`;
}
function montarGlossario(itens) {
    return `<section class="pdf-section"><h2>Glossário essencial</h2><table style="width:100%;border-collapse:collapse;font-size:10.5pt;"><tbody>${itens.map(([termo, definicao]) => `<tr><th style="width:28%;text-align:left;vertical-align:top;padding:8px;border:1px solid #d7e4dc;background:#eef6f0;">${termo}</th><td style="padding:8px;border:1px solid #d7e4dc;">${definicao}</td></tr>`).join('')}</tbody></table></section>`;
}

// Função para construir o HTML temporário e acionar a impressão em PDF
function baixarApostila(idModulo) {
    const dados = apostilasData[idModulo];
    if (!dados) return alert('Apostila não encontrada!');

    const container = document.createElement('div');
    container.style.padding = '30px';
    container.style.fontFamily = 'Arial, sans-serif';
    container.style.color = '#333';
    container.style.lineHeight = '1.65';
    container.style.maxWidth = '780px';
    container.style.margin = '0 auto';
    const estilosPdf = `<style>
      .pdf-section { margin: 24px 0; page-break-inside: avoid; }
      .pdf-section h2, .pdf-sintese h2 { color: #1b5b43; font-size: 17px; margin: 0 0 10px; border-bottom: 1px solid #d5e6da; padding-bottom: 6px; }
      .pdf-section h3 { color: #286b50; font-size: 13px; margin: 16px 0 6px; }
      .pdf-section p, .pdf-sintese p { margin: 7px 0; text-align: justify; }
      .pdf-section li { margin: 6px 0; padding-left: 3px; }
      .pdf-sintese { margin-top: 24px; padding: 16px; background: #edf6ef; border-left: 4px solid #2d8b62; border-radius: 6px; page-break-inside: avoid; }
    </style>`;

    let questoesHTML = '';
    dados.questoes.forEach(q => {
        questoesHTML += `
      <div style="margin-bottom: 15px;">
        <p style="font-weight: bold; margin-bottom: 5px;">${q.enunciado}</p>
        <ul style="list-style: none; padding-left: 10px; margin: 0;">
          ${q.opcoes.map(opt => `<li style="margin-bottom: 3px;">${opt}</li>`).join('')}
        </ul>
      </div>
    `;
    });

    container.innerHTML = `
    ${estilosPdf}
    <h1 style="text-align: center; color: #1a5276; border-bottom: 2px solid #1a5276; padding-bottom: 10px;">${dados.titulo}</h1>
    
    <div style="text-align:center;color:#61736a;font-size:10pt;margin:8px 0 22px;">BioTech University · Material de apoio didático</div>
    <section class="pdf-section">
      <h2>Conteúdo teórico</h2>
      ${dados.teoria}
    </section>
    
    <hr style="margin: 30px 0; border: 0; border-top: 1px solid #ccc;">
    
    ${(() => {
        const c = complementosApostila[idModulo];
        if (!c) return '';
        return `
          <section class="pdf-section">
            <h2>Objetivos de aprendizagem</h2>
            <ul>${c.objetivos.map(item => `<li>${item}</li>`).join('')}</ul>
          </section>
          <section class="pdf-section">
            <h2>${c.aplicacaoTitulo}</h2>
            <p>${c.aplicacao}</p>
            <h3>Estudo de caso</h3>
            <p>${c.caso}</p>
          </section>
          ${montarSecaoLista('Atividade orientada', c.atividade)}
          ${montarGlossario(c.glossario)}
          <section class="pdf-sintese"><h2>Síntese do conteúdo</h2><p>${c.sintese}</p></section>`;
    })()}

    <hr style="margin: 30px 0; border: 0; border-top: 1px solid #ccc;">

    <h2 style="color: #1a5276;">Exercícios de Fixação</h2>
    ${questoesHTML}
    
    <div style="margin-top: 40px; padding: 15px; background-color: #f2f2f2; border-radius: 5px;">
      <h3 style="margin: 0 0 5px 0; font-size: 16px;">Gabarito Simples</h3>
      <p style="margin: 0; font-weight: bold; color: #27ae60;">${dados.gabarito}</p>
    </div>
  `;

    const config = {
        margin: [14, 13, 16, 13],
        filename: `${idModulo}-apostila-completa.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(config).from(container).save();
}

/* =========================================
   SISTEMA DINÂMICO DE CONTEÚDO POR AULA
   ========================================= */

// O módulo e a aula escolhidos passam a controlar também a seção
// "Aula do Momento", os artigos e o conteúdo das páginas ligadas.
const CHAVE_AULA_ATIVA = 'biotech_aula_ativa';

const imagensArtigos = [
    'img/crispr.jpg',
    'img/biotecnologia-vegetal.jpg',
    'img/bioinformatica.jpg',
    'img/etica-biotecnologia.jpg'
];

const paginasArtigos = [
    'crispr.html',
    'biotecnologia-vegetal.html',
    'bioinformatica.html',
    'etica-biotecnologia.html'
];

function obterDescricaoAula(aula, modulo) {
    return `Nesta aula, você estudará ${aula.titulo.toLowerCase()}, relacionando os conceitos do tema com fundamentos de ${modulo.nome.replace(/^Módulo \d+ — /, '').toLowerCase()} e aplicações da biotecnologia.`;
}

function gerarArtigosDaAula(aula, numeroModulo) {
    const tema = aula.titulo;
    const base = [
        {
            titulo: `${tema}: conceitos fundamentais`,
            descricao: `Uma visão geral de ${tema.toLowerCase()}, com os principais conceitos, termos e aplicações.`,
            tag: 'Fundamentos'
        },
        {
            titulo: `${tema} na prática`,
            descricao: `Como os conhecimentos de ${tema.toLowerCase()} aparecem em pesquisas, laboratórios e soluções biotecnológicas.`,
            tag: 'Aplicações'
        },
        {
            titulo: `${tema} e tecnologia`,
            descricao: `Ferramentas, métodos e tecnologias relacionados a ${tema.toLowerCase()} e seu impacto na biotecnologia.`,
            tag: 'Tecnologia'
        },
        {
            titulo: `${tema}: desafios e perspectivas`,
            descricao: `Principais desafios, cuidados e possibilidades futuras relacionados a ${tema.toLowerCase()}.`,
            tag: 'Perspectivas'
        }
    ];
    return base.map((item, i) => ({ ...item, imagem: imagensArtigos[i], pagina: paginasArtigos[i], modulo: numeroModulo, aula: tema }));
}

function salvarAulaAtiva(numeroModulo, indiceAula) {
    const modulo = modulos[numeroModulo];
    if (!modulo || !modulo.aulas[indiceAula]) return;
    const aula = modulo.aulas[indiceAula];
    localStorage.setItem(CHAVE_AULA_ATIVA, JSON.stringify({
        modulo: Number(numeroModulo),
        indice: Number(indiceAula),
        titulo: aula.titulo
    }));
}

function lerAulaAtiva() {
    try {
        const salvo = JSON.parse(localStorage.getItem(CHAVE_AULA_ATIVA) || 'null');
        if (salvo && modulos[salvo.modulo] && modulos[salvo.modulo].aulas[salvo.indice]) return salvo;
    } catch (_) {}
    return { modulo: 1, indice: 0, titulo: modulos[1].aulas[0].titulo };
}

function atualizarArtigosDaAula(numeroModulo, indiceAula) {
    const modulo = modulos[numeroModulo];
    const aula = modulo?.aulas?.[indiceAula];
    const articles = document.querySelector('.articles');
    if (!modulo || !aula || !articles) return;

    const dados = gerarArtigosDaAula(aula, numeroModulo);
    articles.innerHTML = `
        <h2><i class="fas fa-book-open"></i> Artigos &amp; Textos</h2>
        <p class="artigos-contexto">Conteúdos relacionados à aula: <strong>${aula.titulo}</strong></p>
        ${dados.map((artigo, i) => `
            <a href="${artigo.pagina}?modulo=${numeroModulo}&aula=${indiceAula}&artigo=${i}" class="article-card">
                <div class="article-icon"><img src="${artigo.imagem}" alt="${artigo.titulo}"></div>
                <div class="article-text">
                    <span class="article-tag-mini">${artigo.tag}</span>
                    <h3>${artigo.titulo}</h3>
                    <p>${artigo.descricao}</p>
                    <span class="article-link">Ler mais <i class="fas fa-arrow-right"></i></span>
                </div>
            </a>
        `).join('')}
    `;
}

function atualizarQuestionariosDaAula(numeroModulo, indiceAula) {
    const modulo = modulos[numeroModulo];
    const aula = modulo?.aulas?.[indiceAula];
    if (!modulo || !aula) return;

    const contexto = encodeURIComponent(aula.titulo);
    const cards = [
        ['card-raciocinio', 'raciocinio-cientifico.html'],
        ['card-producao', 'producao-cientifica.html'],
        ['card-bioetica', 'bioetica-direitos-humanos.html'],
        ['card-morfologia', 'morfologia-humana.html']
    ];

    cards.forEach(([id, pagina], index) => {
        const card = document.getElementById(id);
        if (!card) return;
        card.href = `${pagina}?modulo=${numeroModulo}&aula=${indiceAula}&questionario=${index}`;
        card.dataset.modulo = `m${numeroModulo}-a${indiceAula}`;
        const nome = card.querySelector('.qc-topo > span:first-child');
        if (nome) {
            const tipos = ['Raciocínio Científico', 'Produção Científica', 'Bioética e Ética', 'Aplicação e Estrutura'];
            nome.textContent = `${tipos[index]} — ${aula.titulo}`;
        }
    });

    const contextoEl = document.querySelector('.quiz .questionarios-box .modulo-header span');
    if (contextoEl) contextoEl.textContent = `Trilha de Avaliações • ${aula.titulo}`;
}

function atualizarAulaDoMomento(numeroModulo, indiceAula) {
    const modulo = modulos[numeroModulo];
    const aula = modulo?.aulas?.[indiceAula];
    if (!modulo || !aula) return;

    const descricao = obterDescricaoAula(aula, modulo);
    const RECURSOS_MODULO = {
        1: { video: 'https://www.youtube.com/embed/JbzM3wtWOUU', duracao: '25 min', pdf: 'pdfs/dna-rna-transcricao.pdf' },
        2: { video: 'https://www.youtube.com/embed/JbzM3wtWOUU', duracao: '28 min', pdf: 'pdfs/dna-rna-transcricao.pdf' },
        3: { video: 'https://www.youtube.com/embed/JbzM3wtWOUU', duracao: '24 min', pdf: 'pdfs/dna-rna-transcricao.pdf' },
        4: { video: 'https://www.youtube.com/embed/JbzM3wtWOUU', duracao: '30 min', pdf: 'pdfs/dna-rna-transcricao.pdf' },
        5: { video: 'https://www.youtube.com/embed/5c8cM6y5E1Y', duracao: '26 min', pdf: 'pdfs/bioprocessos-fermentacao.pdf' },
        6: { video: 'https://www.youtube.com/embed/5c8cM6y5E1Y', duracao: '22 min', pdf: 'pdfs/bioprocessos-fermentacao.pdf' },
        7: { video: 'https://www.youtube.com/embed/4YKFw2KZA5o', duracao: '32 min', pdf: 'pdfs/crispr-cas9-resumo.pdf' },
        8: { video: 'https://www.youtube.com/embed/1x7k23c0X4E', duracao: '27 min', pdf: 'pdfs/bioinformatica-sequencias.pdf' },
        9: { video: 'https://www.youtube.com/embed/5c8cM6y5E1Y', duracao: '29 min', pdf: 'pdfs/bioprocessos-fermentacao.pdf' },
        10: { video: 'https://www.youtube.com/embed/4YKFw2KZA5o', duracao: '25 min', pdf: 'pdfs/crispr-cas9-resumo.pdf' },
        11: { video: 'https://www.youtube.com/embed/4YKFw2KZA5o', duracao: '26 min', pdf: 'pdfs/crispr-cas9-resumo.pdf' },
        12: { video: 'https://www.youtube.com/embed/1x7k23c0X4E', duracao: '23 min', pdf: 'pdfs/bioinformatica-sequencias.pdf' }
    };
    const rec = RECURSOS_MODULO[Number(numeroModulo)] || RECURSOS_MODULO[1];

    const playerTitle = document.getElementById('videoPlayerTitle');
    const videoIframe = document.getElementById('videoIframe');
    const playerDuration = document.getElementById('videoPlayerDuration');
    const title = document.getElementById('videoTitle');
    const desc = document.getElementById('videoDesc');
    const tag = document.getElementById('videoModuloTag');
    const pdfLink = document.getElementById('btnPdfComplementar');
    const wrapper = document.querySelector('.video-wrapper');

    if (wrapper) wrapper.classList.add('video-fade');
    setTimeout(() => {
        if (playerTitle) playerTitle.textContent = aula.titulo;
        if (videoIframe && videoIframe.src !== rec.video) videoIframe.src = rec.video;
        if (playerDuration) playerDuration.textContent = `Duração: ${aula.duracao || rec.duracao}`;
        if (title) title.textContent = aula.titulo;
        if (desc) desc.textContent = descricao;
        if (tag) tag.textContent = `Módulo ${numeroModulo} • Aula ${indiceAula + 1}`;
        if (pdfLink) pdfLink.href = rec.pdf;
        if (wrapper) wrapper.classList.remove('video-fade');
    }, wrapper ? 180 : 0);

    atualizarArtigosDaAula(numeroModulo, indiceAula);
    atualizarQuestionariosDaAula(numeroModulo, indiceAula);
    salvarAulaAtiva(numeroModulo, indiceAula);
    atualizarBotaoConcluirAula();
}

// Substitui o carregamento original das aulas por uma versão clicável.
// A esteira usa três cópias das aulas para permitir navegação circular
// (última → primeira e primeira → última) sem acabar o carrossel.
let carouselModuloAtual = null;
let carouselQuantidade = 0;
let carouselPosicao = 0;
let carouselResetTimer = null;

function centralizarCardAula(card, comportamento = 'auto') {
    if (!card || !aulasTrack) return;
    const left = card.offsetLeft - ((aulasTrack.clientWidth - card.offsetWidth) / 2);
    aulasTrack.scrollTo({ left, behavior: comportamento });
}

function marcarAulaAtiva(indiceAula) {
    document.querySelectorAll('.aula-card-dinamica').forEach(card => {
        card.classList.toggle('active', Number(card.dataset.aula) === Number(indiceAula));
    });
}

function centralizarIndiceLogico(indiceAula, comportamento = 'auto') {
    const cards = aulasTrack?.querySelectorAll('.aula-card-dinamica');
    if (!cards || !cards.length || !carouselQuantidade) return;
    const indice = carouselQuantidade + Number(indiceAula);
    carouselPosicao = indice;
    centralizarCardAula(cards[indice], comportamento);
}

function construirEsteiraCircular(numeroModulo, indiceInicial = 0) {
    const modulo = modulos[numeroModulo];
    if (!modulo || !aulasTrack) return;

    if (carouselResetTimer) clearTimeout(carouselResetTimer);
    carouselModuloAtual = Number(numeroModulo);
    carouselQuantidade = modulo.aulas.length;
    aulasTrack.innerHTML = '';

    // Três cópias: esquerda | centro | direita.
    for (let copia = 0; copia < 3; copia++) {
        modulo.aulas.forEach((aula, index) => {
            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'aula-card aula-card-dinamica';
            card.dataset.modulo = numeroModulo;
            card.dataset.aula = index;
            card.dataset.copia = copia;
            card.setAttribute('aria-label', `Aula ${index + 1}: ${aula.titulo}`);
            card.innerHTML = `<div class="aula-numero">${index + 1}</div><h3>${aula.titulo}</h3>`;
            aulasTrack.appendChild(card);
        });
    }

    const indice = Math.max(0, Math.min(Number(indiceInicial) || 0, carouselQuantidade - 1));
    marcarAulaAtiva(indice);
    requestAnimationFrame(() => centralizarIndiceLogico(indice, 'auto'));
}

// Navegação circular da esteira.
// Não existe mais um "teleporte" automático para o bloco central.
// Quando o usuário chega perto de uma extremidade, uma nova cópia das
// aulas é adicionada na direção em que ele está indo. Assim a esteira
// pode continuar indefinidamente sem voltar sozinha para outra posição.
function adicionarCopiaDaEsteira(posicao = 'fim') {
    const modulo = modulos[carouselModuloAtual];
    if (!modulo || !aulasTrack) return 0;

    const antes = aulasTrack.scrollWidth;
    const fragmento = document.createDocumentFragment();

    modulo.aulas.forEach((aula, index) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'aula-card aula-card-dinamica';
        card.dataset.modulo = carouselModuloAtual;
        card.dataset.aula = index;
        card.dataset.copia = 'extra';
        card.setAttribute('aria-label', `Aula ${index + 1}: ${aula.titulo}`);
        card.innerHTML = `<div class="aula-numero">${index + 1}</div><h3>${aula.titulo}</h3>`;
        fragmento.appendChild(card);
    });

    if (posicao === 'inicio') {
        const primeiro = aulasTrack.firstChild;
        aulasTrack.insertBefore(fragmento, primeiro);
        // O conteúdo foi inserido antes do que o usuário estava vendo.
        // Compensamos exatamente a largura adicionada para que nada salte.
        const aumento = aulasTrack.scrollWidth - antes;
        aulasTrack.scrollLeft += aumento;
        return carouselQuantidade;
    }

    aulasTrack.appendChild(fragmento);
    return 0;
}

window.moveCarousel = function(direction) {
    if (!carouselQuantidade || !aulasTrack) return;

    const cardsAntes = aulasTrack.querySelectorAll('.aula-card-dinamica');
    if (!cardsAntes.length) return;

    let alvo = carouselPosicao + (direction < 0 ? -1 : 1);

    // Chegou ao início: cria uma nova cópia antes e mantém a posição visual.
    if (alvo < 0) {
        const adicionados = adicionarCopiaDaEsteira('inicio');
        carouselPosicao += adicionados;
        alvo = carouselPosicao - 1;
    }

    // Chegou ao final: cria outra cópia depois e continua normalmente.
    if (alvo >= cardsAntes.length) {
        adicionarCopiaDaEsteira('fim');
    }

    const cards = aulasTrack.querySelectorAll('.aula-card-dinamica');
    if (!cards[alvo]) return;

    carouselPosicao = alvo;
    centralizarCardAula(cards[alvo], 'smooth');
};

// Clique nas aulas: muda todo o conteúdo relacionado e volta a posicionar
// a aula selecionada no bloco central da esteira.
document.addEventListener('click', function(event) {
    const card = event.target.closest('.aula-card-dinamica');
    if (!card) return;

    const numeroModulo = Number(card.dataset.modulo);
    const indiceAula = Number(card.dataset.aula);
    if (!modulos[numeroModulo]?.aulas?.[indiceAula]) return;
    if (!aulaLiberada(numeroModulo, indiceAula)) { avisarAulaBloqueada(); return; }

    marcarAulaAtiva(indiceAula);
    atualizarAulaDoMomento(numeroModulo, indiceAula);

    if (Number(numeroModulo) === carouselModuloAtual) {
        centralizarIndiceLogico(indiceAula, 'smooth');
    }
});

// Carregamento dinâmico das aulas.
const _carregarAulasDinamicoAnterior = carregarAulas;
carregarAulas = function(numeroModulo) {
    const modulo = modulos[numeroModulo];
    if (!modulo || !aulasTrack) return;

    const atual = lerAulaAtiva();
    const indicePretendido = Number(atual.modulo) === Number(numeroModulo) ? Number(atual.indice) : 0;
    const indiceInicial = aulaLiberada(numeroModulo, indicePretendido) ? indicePretendido : 0;
    if (!aulaLiberada(numeroModulo, indiceInicial)) return;

    construirEsteiraCircular(numeroModulo, indiceInicial);
    atualizarAulaDoMomento(numeroModulo, indiceInicial);
};

// Após o carregamento da página, restaura a aula selecionada anteriormente.
document.addEventListener('DOMContentLoaded', function() {
    if (!aulasTrack || !modulos[1]) return;

    let atual = lerAulaAtiva();
    if (!aulaLiberada(atual.modulo, atual.indice)) {
        atual = { modulo: 1, indice: 0 };
        salvarAulaAtiva(1, 0);
    }
    const option = document.querySelector(`.option[data-modulo="${atual.modulo}"]`);
    if (option) {
        document.querySelectorAll('.option').forEach(o => o.classList.remove('active'));
        option.classList.add('active');
        if (moduloSelecionado) moduloSelecionado.textContent = modulos[atual.modulo].nome;
    }

    carregarAulas(atual.modulo);
});


/* =========================================
   CONCLUSÃO DE AULAS → LIBERA DIMENSÃO 360
   Ao concluir a(s) aula(s) do Módulo N, a imagem 3D do
   Módulo N é liberada na página dimensao.html.
   (regra em js/aulas-progresso.js)
   ========================================= */

function aulaAtualDoPlayer() {
    const atual = lerAulaAtiva();
    return { modulo: Number(atual.modulo), indice: Number(atual.indice) };
}

function atualizarBotaoConcluirAula() {
    const status = document.getElementById('dimensaoStatus');
    if (!status) return;
    const { modulo, indice } = aulaAtualDoPlayer();
    const feita = aulaEstaConcluida(modulo, indice);
    const concluidos = questionariosFeitosNaAula(modulo, indice);
    const totalAulas = modulos[modulo]?.aulas.length || 0;
    const { feitas } = progressoDoModulo(modulo);
    const liberado = moduloLiberadoNaDimensao(modulo);
    status.innerHTML = feita
        ? `<i class="fas fa-check-circle"></i> Aula concluída automaticamente (4/4 questionários). ${feitas}/${totalAulas} aulas do módulo concluídas.${liberado ? ` <a href="dimensao.html">Dimensão 360 liberada</a>.` : ''}`
        : `<i class="fas fa-clipboard-check"></i> ${concluidos}/4 questionários concluídos nesta aula. Complete os quatro para liberar a próxima aula.`;
}

function moduloDaApostilaLiberado(modulo) {
    modulo = Number(modulo);
    if (!modulos[modulo]) return false;
    if (modulo === 1) return true;
    const anterior = modulos[modulo - 1];
    if (!anterior || !anterior.aulas || !anterior.aulas.length) return false;
    return anterior.aulas.every((_, indice) => aulaEstaConcluida(modulo - 1, indice));
}
function aulaLiberada(modulo, indice) {
    modulo = Number(modulo);
    indice = Number(indice);
    if (!modulos[modulo] || indice < 0 || indice >= modulos[modulo].aulas.length) return false;
    // O primeiro módulo começa liberado. Os seguintes só abrem quando todas
    // as aulas do módulo anterior estiverem concluídas; dentro do módulo,
    // as aulas seguem a liberação sequencial original.
    if (!moduloDaApostilaLiberado(modulo)) return false;
    if (indice === 0) return true;
    return aulaEstaConcluida(modulo, indice - 1);
}
function atualizarEstadoAulas() {
    document.querySelectorAll('.aula-card-dinamica').forEach(card => {
        const liberada = aulaLiberada(card.dataset.modulo, card.dataset.aula);
        card.classList.toggle('bloqueada', !liberada);
        card.setAttribute('aria-disabled', String(!liberada));
        card.title = liberada ? 'Abrir aula' : 'Conclua os quatro questionários da aula anterior';
    });
    document.querySelectorAll('.option[data-modulo]').forEach(option => {
        const liberado = moduloDaApostilaLiberado(option.dataset.modulo);
        option.classList.toggle('modulo-bloqueado', !liberado);
        option.setAttribute('aria-disabled', String(!liberado));
        option.disabled = !liberado;
    });
}
function avisarAulaBloqueada() {
    alert('Conclua os quatro questionários da aula anterior para liberar esta aula.');
}
function avisarModuloApostilaBloqueado(modulo) {
    const anterior = Number(modulo) - 1;
    alert(`Conclua todas as aulas do Módulo ${anterior} para desbloquear o Módulo ${modulo}.`);
}

function marcarAulasConcluidasNaEsteira() {
    document.querySelectorAll('.aula-card-dinamica').forEach(card => {
        card.classList.toggle(
            'concluida',
            aulaEstaConcluida(card.dataset.modulo, card.dataset.aula)
        );
    });
}

function avisarImagemLiberada(modulo) {
    const existente = document.querySelector('.biotech-toast-bloqueio');
    if (existente) existente.remove();

    const toast = document.createElement('div');
    toast.className = 'biotech-toast-bloqueio biotech-toast-sucesso';
    toast.innerHTML = `
        <i class="fas fa-unlock" style="color:#69f0ae;"></i>
        <span>Imagem 3D do <strong>Módulo ${modulo}</strong> liberada!
        <a href="dimensao.html" style="color:#69f0ae; font-weight:700; text-decoration:underline;">Ver na Dimensão 360</a></span>`;
    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('visivel'));
    setTimeout(() => {
        toast.classList.remove('visivel');
        setTimeout(() => toast.remove(), 400);
    }, 5000);
}

document.addEventListener('DOMContentLoaded', function () {
    if (aulasTrack) {
        new MutationObserver(() => { marcarAulasConcluidasNaEsteira(); atualizarEstadoAulas(); })
            .observe(aulasTrack, { childList: true });
    }
    marcarAulasConcluidasNaEsteira();
    atualizarEstadoAulas();
    atualizarBotaoConcluirAula();
});
window.addEventListener('pageshow', () => {
    marcarAulasConcluidasNaEsteira();
    atualizarEstadoAulas();
    atualizarBotaoConcluirAula();
});
window.addEventListener('storage', e => {
    if (e.key === CHAVE_AULAS_CONCLUIDAS || e.key === CHAVE_QUIZZES_POR_AULA) {
        marcarAulasConcluidasNaEsteira(); atualizarEstadoAulas(); atualizarBotaoConcluirAula();
    }
});
// Mantém o botão sincronizado quando a aula do player muda
// (salvarAulaAtiva é chamada a cada troca de aula/módulo).
(function () {
    const original = salvarAulaAtiva;
    salvarAulaAtiva = function () {
        original.apply(this, arguments);
        atualizarBotaoConcluirAula();
    };
})();
