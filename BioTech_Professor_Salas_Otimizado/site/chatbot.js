/* =========================================================
   Assistente BioTech - navegação por categorias e FAQ
   Sem API externa: respostas e links são definidos no projeto.
   ========================================================= */
(function () {
  'use strict';

  const isRoot = !window.location.pathname.includes('/site/');
  const base = isRoot ? 'site/' : '';

  const apostilaMaterias = [
    { icon: '🧬', title: 'Biotecnologia Vegetal', file: 'biotecnologia-vegetal.html' },
    { icon: '💻', title: 'Bioinformática', file: 'bioinformatica.html' },
    { icon: '🧪', title: 'CRISPR', file: 'crispr.html' },
    { icon: '⚖️', title: 'Ética na Biotecnologia', file: 'etica-biotecnologia.html' },
    { icon: '🔬', title: 'Morfologia Humana', file: 'morfologia-humana.html' },
    { icon: '📚', title: 'Produção Científica', file: 'producao-cientifica.html' },
    { icon: '🤝', title: 'Bioética e Direitos Humanos', file: 'bioetica-direitos-humanos.html' },
    { icon: '🧠', title: 'Raciocínio Científico', file: 'raciocinio-cientifico.html' }
  ];

  const menu = [
    ['📚', 'Quero estudar', 'study'],
    ['🧬', 'Quero saber sobre Biotecnologia', 'biotech'],
    ['💻', 'Quero saber sobre Bioinformática', 'bioinfo'],
    ['🧪', 'Quero aprender sobre CRISPR', 'crispr'],
    ['🌐', 'Quero conhecer a Dimensão 360', 'dimension'],
    ['📝', 'Quero acessar o Blog', 'blog'],
    ['📖', 'Quero acessar a Apostila', 'apostila'],
    ['❓', 'Preciso de ajuda para usar o site', 'help']
  ];

  const categories = {
    study: {
      title: '📚 Quero estudar',
      intro: 'Claro! Posso te ajudar a encontrar os conteúdos disponíveis para estudo.',
      options: [
        ['Quais matérias estão disponíveis?', 'apostila'],
        ['Onde encontro os conteúdos?', 'apostila'],
        ['Como acesso uma matéria?', 'apostila'],
        ['Onde encontro os materiais para estudar?', 'study-materials'],
        ['↩️ Voltar ao menu', 'home']
      ]
    },
    biotech: {
      title: '🧬 Biotecnologia',
      intro: 'Escolha uma dúvida sobre Biotecnologia:',
      options: [
        ['O que é Biotecnologia?', 'bio-what'],
        ['Para que serve a Biotecnologia?', 'bio-purpose'],
        ['Onde a Biotecnologia é utilizada?', 'bio-uses'],
        ['Qual a importância da Biotecnologia?', 'bio-importance'],
        ['Como está presente no nosso dia a dia?', 'bio-daily'],
        ['↩️ Voltar ao menu', 'home']
      ]
    },
    bioinfo: {
      title: '💻 Bioinformática',
      intro: 'Escolha uma dúvida sobre Bioinformática:',
      options: [
        ['O que é Bioinformática?', 'bioinfo-what'],
        ['Para que serve a Bioinformática?', 'bioinfo-purpose'],
        ['Como se relaciona com a Biotecnologia?', 'bioinfo-relation'],
        ['Onde ela é utilizada?', 'bioinfo-uses'],
        ['Quero voltar para os conteúdos', 'apostila'],
        ['↩️ Voltar ao menu', 'home']
      ]
    },
    crispr: {
      title: '🧪 CRISPR',
      intro: 'Escolha uma dúvida sobre CRISPR:',
      options: [
        ['O que é CRISPR?', 'crispr-what'],
        ['Como funciona?', 'crispr-how'],
        ['Para que pode ser utilizado?', 'crispr-uses'],
        ['Qual sua importância para a Biotecnologia?', 'crispr-importance'],
        ['Quero voltar para os conteúdos', 'apostila'],
        ['↩️ Voltar ao menu', 'home']
      ]
    },
    dimension: {
      title: '🌐 Dimensão 360',
      intro: 'A Dimensão 360 é uma área do projeto voltada para uma experiência mais imersiva de aprendizagem.',
      options: [
        ['O que é a Dimensão 360?', 'dimension-what'],
        ['Como acessar?', 'dimension-access'],
        ['O que posso encontrar nela?', 'dimension-content'],
        ['↩️ Voltar ao menu', 'home']
      ]
    },
    blog: {
      title: '📝 Blog',
      intro: 'No Blog você encontra notícias, artigos e atualizações relacionadas à Biotecnologia.',
      options: [
        ['Abrir o Blog', 'open-blog'],
        ['↩️ Voltar ao menu', 'home']
      ]
    },
    help: {
      title: '❓ Ajuda',
      intro: 'Posso te orientar pelas principais áreas do site:',
      options: [
        ['Ir para a Apostila', 'apostila'],
        ['Ir para o Blog', 'open-blog'],
        ['Conhecer a Dimensão 360', 'dimension'],
        ['Voltar para o início do site', 'open-home'],
        ['↩️ Voltar ao menu', 'home']
      ]
    }
  };

  const answers = {
    'bio-what': 'Biotecnologia é a área que utiliza organismos, células ou componentes biológicos para desenvolver produtos, processos e soluções úteis para a sociedade.',
    'bio-purpose': 'Ela pode ser aplicada em áreas como saúde, agricultura, alimentos, indústria e meio ambiente, ajudando a criar soluções e melhorar processos.',
    'bio-uses': 'Ela está presente em medicamentos e vacinas, melhoramento de plantas, produção de alimentos, bioinsumos, diagnósticos e diversos processos industriais.',
    'bio-importance': 'A Biotecnologia contribui para avanços científicos e tecnológicos e pode ajudar a enfrentar desafios relacionados à saúde, produção de alimentos e sustentabilidade.',
    'bio-daily': 'Ela aparece em situações do cotidiano como alimentos produzidos com processos biotecnológicos, medicamentos, vacinas, produtos fermentados e tecnologias agrícolas.',
    'bioinfo-what': 'Bioinformática combina Biologia, computação, estatística e análise de dados para organizar e interpretar informações biológicas, como sequências de DNA.',
    'bioinfo-purpose': 'Ela ajuda pesquisadores a analisar grandes volumes de dados biológicos, encontrar padrões e apoiar estudos em genética, saúde e Biotecnologia.',
    'bioinfo-relation': 'A Bioinformática fornece ferramentas computacionais para analisar dados gerados pela Biotecnologia, aproximando programação, dados e pesquisa biológica.',
    'bioinfo-uses': 'Pode ser usada em análise de genomas, comparação de sequências, pesquisa de doenças, descoberta de moléculas e estudos de expressão gênica.',
    'crispr-what': 'CRISPR é uma tecnologia de edição genética baseada em um sistema de defesa encontrado em bactérias. Ela permite direcionar alterações em regiões específicas do DNA.',
    'crispr-how': 'De forma simplificada, uma molécula-guia direciona o sistema CRISPR até uma sequência de DNA específica, onde uma enzima pode realizar um corte ou outra alteração planejada.',
    'crispr-uses': 'A tecnologia é estudada e utilizada em pesquisa genética, agricultura, biotecnologia e desenvolvimento de estratégias terapêuticas, sempre dentro de regras técnicas e éticas.',
    'crispr-importance': 'CRISPR tornou a edição genética mais direcionável e acessível à pesquisa, ampliando possibilidades de estudo de genes e desenvolvimento de novas aplicações biotecnológicas.',
    'dimension-what': 'É uma área do projeto que busca apresentar conteúdos de Biotecnologia de forma mais visual e interativa.',
    'dimension-access': 'Use o botão da Dimensão 360 no menu do site. O Assistente também pode te levar diretamente para essa página.',
    'dimension-content': 'A proposta é reunir uma experiência visual e interativa relacionada aos conteúdos de Biotecnologia apresentados no projeto.',
    'study-materials': 'Na Apostila, você encontra as matérias disponíveis e pode entrar diretamente na página de cada conteúdo. Também há artigos, aula e atividades na área de estudos.'
  };

  function createChatbot() {
    if (document.getElementById('biotechChatbot')) return;

    const launcher = document.createElement('button');
    launcher.className = 'chatbot-launcher';
    launcher.id = 'chatbotLauncher';
    launcher.type = 'button';
    launcher.setAttribute('aria-label', 'Abrir Assistente BioTech');
    launcher.setAttribute('aria-expanded', 'false');
    launcher.textContent = '🤖';

    const chat = document.createElement('section');
    chat.className = 'chatbot';
    chat.id = 'biotechChatbot';
    chat.setAttribute('aria-label', 'Assistente BioTech');
    chat.innerHTML = `
      <header class="chatbot-header">
        <div class="chatbot-title">
          <div class="chatbot-avatar">🧬</div>
          <div><strong>Assistente BioTech</strong><small>Como posso ajudar?</small></div>
        </div>
        <button class="chatbot-close" type="button" aria-label="Fechar Assistente">×</button>
      </header>
      <div class="chatbot-messages" id="chatbotMessages"></div>
      <footer class="chatbot-footer"><span class="chatbot-footer-note">Assistente de navegação e informações do site</span></footer>
    `;

    document.body.appendChild(launcher);
    document.body.appendChild(chat);

    const messages = chat.querySelector('#chatbotMessages');
    const close = chat.querySelector('.chatbot-close');

    function addMessage(text, type) {
      const bubble = document.createElement('div');
      bubble.className = `chatbot-message ${type}`;
      bubble.textContent = text;
      messages.appendChild(bubble);
      messages.scrollTop = messages.scrollHeight;
    }

    function addOptions(options) {
      const wrap = document.createElement('div');
      wrap.className = 'chatbot-options';
      options.forEach(([label, action]) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chatbot-option';
        btn.textContent = label;
        btn.dataset.action = action;
        wrap.appendChild(btn);
      });
      messages.appendChild(wrap);
      messages.scrollTop = messages.scrollHeight;
    }

    function showHome() {
      addMessage('Olá! 👋 Sou o Assistente BioTech. Como posso ajudar?', 'bot');
      addOptions(menu.map(([icon, label, action]) => [`${icon} ${label}`, action]));
    }

    function showCategory(key) {
      const category = categories[key];
      if (!category) return;
      addMessage(category.title, 'user');
      addMessage(category.intro, 'bot');
      addOptions(category.options);
    }

    function showApostila() {
      addMessage('📖 Quero acessar a Apostila', 'user');
      addMessage('Estas são as matérias que já possuem conteúdo próprio no projeto:', 'bot');
      addOptions([
        ...apostilaMaterias.map(item => [item.icon + ' ' + item.title, 'subject:' + item.file]),
        ['↩️ Voltar ao menu', 'home']
      ]);
    }

    function openPage(file) {
      window.location.href = base + file;
    }

    function handleAction(action, label) {
      if (action === 'home') return showHome();
      if (action === 'apostila') return showApostila();
      if (categories[action]) return showCategory(action);
      if (answers[action]) {
        addMessage(label, 'user');
        addMessage(answers[action], 'bot');
        addOptions([
          ['📖 Ver matérias da Apostila', 'apostila'],
          ['↩️ Voltar ao menu', 'home']
        ]);
        return;
      }
      if (action === 'open-blog') return openPage('blog.html');
      if (action === 'open-home') return openPage(isRoot ? 'index.html' : '../index.html');
      if (action === 'dimension-what' || action === 'dimension-access' || action === 'dimension-content') {
        addMessage(label, 'user');
        addMessage(answers[action], 'bot');
        addOptions([['🌐 Abrir Dimensão 360', 'open-dimension'], ['↩️ Voltar ao menu', 'home']]);
        return;
      }
      if (action === 'open-dimension') return openPage('dimensao.html');
      if (action.startsWith('subject:')) return openPage(action.slice(8));
    }

    messages.addEventListener('click', (event) => {
      const btn = event.target.closest('.chatbot-option');
      if (!btn) return;
      handleAction(btn.dataset.action, btn.textContent);
    });

    function toggle(force) {
      const shouldOpen = typeof force === 'boolean' ? force : !chat.classList.contains('open');
      chat.classList.toggle('open', shouldOpen);
      launcher.setAttribute('aria-expanded', String(shouldOpen));
      if (shouldOpen && messages.children.length === 0) showHome();
    }

    launcher.addEventListener('click', () => toggle());
    close.addEventListener('click', () => toggle(false));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createChatbot);
  } else {
    createChatbot();
  }
})();
