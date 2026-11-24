document.addEventListener('DOMContentLoaded', () => {

    // 1. Efeito na Navbar ao rolar a página (muda a opacidade/blur)
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // 2. Abrir/Fechar o Card de Perfil do Usuário
    const userProfile = document.getElementById('userProfile');
    const userTrigger = document.getElementById('userTrigger');

    userTrigger.addEventListener('click', (e) => {
        e.stopPropagation(); // Evita fechar imediatamente ao clicar no trigger
        userProfile.classList.toggle('open');
    });

    // Fecha o card se clicar em qualquer outro lugar do documento
    document.addEventListener('click', () => {
        userProfile.classList.remove('open');
    });

    // 3. Sistema de sanfona (Accordion) para o FAQ
    const faqQuestions = document.querySelectorAll('.faq-question');

    faqQuestions.forEach(question => {
        question.addEventListener('click', () => {
            const item = question.parentElement;
            item.classList.toggle('open');
        });
    });

    // 4. Alternar botões de controle do Laboratório 3D
    const bioButtons = document.querySelectorAll('.bio-btn');
    const canvasSimulation = document.getElementById('bioCanvas');

    bioButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove classe ativa de todos
            bioButtons.forEach(btn => btn.classList.remove('active'));
            // Adiciona no botão atual
            button.classList.add('active');

            // Simulação visual de troca de conteúdo 3D
            const title = button.querySelector('h4').innerText;
            canvasSimulation.innerText = `[Simulação do Renderizador: exibindo ${title}]`;
        });
    });
});