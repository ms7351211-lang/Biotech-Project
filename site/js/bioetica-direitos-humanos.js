/**
 * ENGINE UNIFICADA DE SIMULADOS INTERATIVOS
 * Módulo Acadêmico - BioTech Solutions
 */

function validateQuiz() {
    const form = document.getElementById('scientificQuiz');
    const questions = document.querySelectorAll('.quiz-question');
    let score = 0;
    const totalQuestions = questions.length;
    let missingAnswers = false;

    // 1. Validação de segurança: verifica se o aluno respondeu tudo
    questions.forEach((q, index) => {
        const checkedOption = q.querySelector(`input[name="q${index + 1}"]:checked`);
        if (!checkedOption) {
            missingAnswers = true;
        }
    });

    if (missingAnswers) {
        alert("Atenção, pesquisador! Por favor, responda todas as 15 questões antes de submeter o formulário para avaliação.");
        return;
    }

    // 2. Desabilita modificações nas alternativas travando o formulário
    form.classList.add('submited');

    // 3. Varre as questões aplicando as cores correspondentes
    questions.forEach((q, index) => {
        const correctAnswer = q.getAttribute('data-correct');
        const checkedOption = q.querySelector(`input[name="q${index + 1}"]:checked`);
        const userValue = checkedOption.value;
        const optionsContainers = q.querySelectorAll('.option-container');

        optionsContainers.forEach(container => {
            const radio = container.querySelector('input');
            
            // Revela e estiliza a alternativa correta em verde
            if (radio.value === correctAnswer) {
                container.classList.add('correct-answer');
            }
            // Se o usuário marcou a errada, estiliza a dele em vermelho
            if (radio.value === userValue && userValue !== correctAnswer) {
                container.classList.add('wrong-answer');
            }
        });

        // Contabiliza pontuação
        if (userValue === correctAnswer) {
            score++;
        }
    });

    // 4. Monta o Placar de Feedback Dinâmico
    const scoreBoard = document.getElementById('scoreBoard');
    const scoreText = document.getElementById('scoreText');
    const feedbackText = document.getElementById('feedbackText');
    const percentage = ((score / totalQuestions) * 100).toFixed(0);
    
    // Identifica dinamicamente o tema baseado no título ou tags da página
    const isBioetica = window.location.pathname.includes('bioetica');

    scoreBoard.style.display = 'block';
    
    if (isBioetica) {
        scoreText.innerHTML = `O parecer foi emitido. Você resolveu <strong>${score}</strong> de <strong>${totalQuestions}</strong> impasses éticos (${percentage}% de conformidade).`;
        
        if (percentage >= 80) {
            feedbackText.innerHTML = "<i class='fas fa-balance-scale'></i> <strong>Protocolo Aprovado por Unanimidade!</strong> Você demonstra profundo respeito aos Direitos Humanos, Tratado de Helsinque e Biossegurança.";
            feedbackText.style.color = "#1b5e20";
        } else if (percentage >= 50) {
            feedbackText.innerHTML = "<i class='fas fa-gavel'></i> <strong>Aprovação com Pendências.</strong> Há conflitos de interesse ou riscos de biossegurança (como no caso de OGMs ou CRISPR) que precisam ser mitigados.";
            feedbackText.style.color = "#e65100";
        } else {
            feedbackText.innerHTML = "<i class='fas fa-ban'></i> <strong>Protocolo Recusado / Suspenso!</strong> Graves infrações de dignidade humana e biopirataria detectadas. Revise as diretrizes da UNESCO imediatamente.";
            feedbackText.style.color = "#b71c1c";
        }
    } else {
        // Fallback para o módulo de Produção Científica / Raciocínio
        scoreText.innerHTML = `Sua revisão foi concluída. Você acertou <strong>${score}</strong> de <strong>${totalQuestions}</strong> cenários (${percentage}% de acerto).`;
        
        if (percentage >= 80) {
            feedbackText.innerHTML = "<i class='fas fa-check-double'></i> <strong>Manuscrito Aceito!</strong> Excelente domínio conceitual.";
            feedbackText.style.color = "#1b5e20";
        } else if (percentage >= 50) {
            feedbackText.innerHTML = "<i class='fas fa-edit'></i> <strong>Revisões Requeridas.</strong> Ajuste as falhas metodológicas apontadas.";
            feedbackText.style.color = "#e65100";
        } else {
            feedbackText.innerHTML = "<i class='fas fa-times-circle'></i> <strong>Trabalho Rejeitado (Desk Reject).</strong> Altos índices de erros conceituais.";
            feedbackText.style.color = "#b71c1c";
        }
    }

    // Desloca a visualização para o topo da nota de forma suave
    scoreBoard.scrollIntoView({ behavior: 'smooth' });
}

function resetQuiz() {
    const form = document.getElementById('scientificQuiz');
    
    // Limpa todas as marcações
    form.reset();

    // Destrava o formulário
    form.classList.remove('submited');

    // Remove os feedbacks de cores
    const allContainers = document.querySelectorAll('.option-container');
    allContainers.forEach(container => {
        container.classList.remove('correct-answer', 'wrong-answer');
    });

    // Oculta o painel do topo
    const scoreBoard = document.getElementById('scoreBoard');
    scoreBoard.style.display = 'none';
}