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