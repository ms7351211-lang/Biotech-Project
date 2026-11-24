/**
 * ENGINE DO SIMULADO — BIOTECH UNIVERSITY
 * Mantém a correção original e adiciona progresso visual e feedback de preenchimento.
 */

function atualizarProgressoQuiz() {
    const questions = document.querySelectorAll('.quiz-question');
    const total = questions.length;
    let respondidas = 0;

    questions.forEach((q) => {
        const checked = q.querySelector('input[type="radio"]:checked');
        q.classList.toggle('answered', Boolean(checked));
        if (checked) respondidas++;
    });

    const texto = document.getElementById('quizProgressText');
    const barra = document.getElementById('quizProgressBar');
    const porcentagem = total ? (respondidas / total) * 100 : 0;

    if (texto) {
        texto.textContent = `${respondidas} de ${total} respondidas`;
    }

    if (barra) {
        barra.style.width = `${porcentagem}%`;
    }
}

function validateQuiz() {
    const form = document.getElementById('scientificQuiz');
    const questions = document.querySelectorAll('.quiz-question');

    if (!form || !questions.length) return;

    let score = 0;
    const totalQuestions = questions.length;
    const unanswered = [];

    questions.forEach((q) => {
        q.classList.remove('unanswered');
        const checkedOption = q.querySelector('input[type="radio"]:checked');

        if (!checkedOption) {
            unanswered.push(q);
            q.classList.add('unanswered');
        }
    });

    if (unanswered.length) {
        unanswered[0].scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });

        alert(
            `Ainda faltam ${unanswered.length} questão(ões). ` +
            `Responda todas antes de finalizar o questionário.`
        );
        return;
    }

    form.classList.add('submited');

    questions.forEach((q) => {
        const correctAnswer = q.getAttribute('data-correct');
        const checkedOption = q.querySelector('input[type="radio"]:checked');
        const userValue = checkedOption ? checkedOption.value : '';
        const optionsContainers = q.querySelectorAll('.option-container');

        optionsContainers.forEach((container) => {
            container.classList.remove('correct-answer', 'wrong-answer');

            const radio = container.querySelector('input[type="radio"]');
            if (!radio) return;

            if (radio.value === correctAnswer) {
                container.classList.add('correct-answer');
            }

            if (radio.value === userValue && userValue !== correctAnswer) {
                container.classList.add('wrong-answer');
            }

            radio.disabled = true;
        });

        if (userValue === correctAnswer) {
            score++;
        }
    });

    const scoreBoard = document.getElementById('scoreBoard');
    const scoreText = document.getElementById('scoreText');
    const feedbackText = document.getElementById('feedbackText');
    const percentage = Math.round((score / totalQuestions) * 100);

    if (scoreBoard) {
        scoreBoard.style.display = 'block';
    }

    if (scoreText) {
        scoreText.innerHTML =
            `Você acertou <strong>${score}</strong> de ` +
            `<strong>${totalQuestions}</strong> questões ` +
            `(${percentage}% de aproveitamento).`;
    }

    if (feedbackText) {
        if (percentage >= 80) {
            feedbackText.innerHTML =
                "<i class='fas fa-award' style='color:#2e7d32'></i> " +
                "Excelente desempenho! Você demonstrou domínio consistente dos conceitos avaliados.";
            feedbackText.style.color = "#2e7d32";
        } else if (percentage >= 50) {
            feedbackText.innerHTML =
                "<i class='fas fa-exclamation-circle' style='color:#f57c00'></i> " +
                "Bom desempenho. Revise os pontos marcados em vermelho antes de tentar novamente.";
            feedbackText.style.color = "#f57c00";
        } else {
            feedbackText.innerHTML =
                "<i class='fas fa-book-open' style='color:#c62828'></i> " +
                "Revisão recomendada. Observe as alternativas corretas destacadas e retome o conteúdo antes de refazer.";
            feedbackText.style.color = "#c62828";
        }
    }

    // Persiste o resultado ANTES de liberar a página seguinte.
    if (typeof registrarConclusaoQuestionario === 'function') {
        registrarConclusaoQuestionario(percentage);
    }
    if (typeof atualizarBotaoPosResultado === 'function') {
        atualizarBotaoPosResultado(percentage);
    }

    atualizarProgressoQuiz();

    if (scoreBoard) {
        scoreBoard.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });
    }
}

function resetQuiz() {
    const form = document.getElementById('scientificQuiz');
    if (!form) return;

    form.reset();
    form.classList.remove('submited');
    if (typeof restaurarBotaoValidacao === 'function') restaurarBotaoValidacao();

    document.querySelectorAll('.option-container').forEach((container) => {
        container.classList.remove('correct-answer', 'wrong-answer');
        const radio = container.querySelector('input[type="radio"]');
        if (radio) radio.disabled = false;
    });

    document.querySelectorAll('.quiz-question').forEach((question) => {
        question.classList.remove('answered', 'unanswered');
    });

    const scoreBoard = document.getElementById('scoreBoard');
    if (scoreBoard) {
        scoreBoard.style.display = 'none';
    }

    atualizarProgressoQuiz();

    const primeiraQuestao = document.querySelector('.quiz-question');
    if (primeiraQuestao) {
        primeiraQuestao.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('scientificQuiz');

    if (form) {
        form.addEventListener('change', (event) => {
            if (event.target.matches('input[type="radio"]')) {
                event.target.closest('.quiz-question')?.classList.remove('unanswered');
                atualizarProgressoQuiz();
            }
        });
    }

    atualizarProgressoQuiz();
});
