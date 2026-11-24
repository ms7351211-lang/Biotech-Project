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
        alert("Atenção, pesquisador! Por favor, responda todas as 15 questões antes de enviar o manuscrito para o corpo editorial.");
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
    
    scoreBoard.style.display = 'block';
    scoreText.innerHTML = `Sua revisão foi concluída. Você acertou <strong>${score}</strong> de <strong>${totalQuestions}</strong> cenários (${percentage}% de acerto).`;
    
    // Altera a mensagem baseado no desempenho acadêmico do aluno
    if (percentage >= 80) {
        feedbackText.innerHTML = "<i class='fas fa-check-double'></i> <strong>Artigo Aceito sem Revisões!</strong> Excelente domínio das regras de indexação, ética de dados e estrutura de redação internacional.";
        feedbackText.style.color = "#1b5e20";
    } else if (percentage >= 50) {
        feedbackText.innerHTML = "<i class='fas fa-edit'></i> <strong>Revisões Maiores Requeridas.</strong> Seus conceitos sobre métricas e patentes estão corretos, mas ajuste a integridade e os métodos antes de submeter novamente.";
        feedbackText.style.color = "#e65100";
    } else {
        feedbackText.innerHTML = "<i class='fas fa-times-circle'></i> <strong>Manuscrito Rejeitado (Desk Reject).</strong> Alto índice de equívocos metodológicos e infrações éticas (salami slicing/p-hacking). Estude as diretrizes COPE na apostila.";
        feedbackText.style.color = "#b71c1c";
    }

    // Desloca a visualização para o topo da nota de forma suave
    scoreBoard.scrollIntoView({ behavior: 'smooth' });
}

function resetQuiz() {
    const form = document.getElementById('scientificQuiz');
    
    // Limpa todas as bolinhas (inputs radio) marcadas
    form.reset();

    // Destrava o formulário para novos testes
    form.classList.remove('submited');

    // Remove os estilos visuais de certo e errado
    const allContainers = document.querySelectorAll('.option-container');
    allContainers.forEach(container => {
        container.classList.remove('correct-answer', 'wrong-answer');
    });

    // Esconde o painel do topo
    const scoreBoard = document.getElementById('scoreBoard');
    scoreBoard.style.display = 'none';
}