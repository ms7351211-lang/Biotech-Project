/* ==========================================================
   QUESTIONÁRIOS DINÂMICOS POR AULA
   O questionário acompanha a aula selecionada na Apostila.
   ========================================================== */
(function () {
    const STORAGE = 'biotech_aula_ativa';

    const nomesModulos = {
        1:'Fundamentos Científicos e Acadêmicos',2:'Biologia e Saúde Humana',3:'Química e Biomoléculas',
        4:'Biologia Celular e Genética',5:'Microbiologia e Processos Biológicos',6:'Tecnologia Laboratorial e Métodos',
        7:'Biotecnologia Molecular',8:'Bioinformática',9:'Biotecnologia Industrial e Inovação',
        10:'Biotecnologia Vegetal e Ambiental',11:'Biotecnologia Aplicada',12:'Inovação e Mercado'
    };

    const aulas = {
      1:['Leitura e Escrita Acadêmica','Raciocínio Científico','Metodologia Científica','Bioética em Pesquisa','Produção Científica','Ética','Vida e Sociedade na Era da Biotecnologia'],
      2:['Aspectos Estruturais e Funcionais do Tecido Humano','Biofísica','Imunologia','Farmacologia Geral','Imunobiologia Aplicada ao Diagnóstico e Terapia','Imunodiagnóstico'],
      3:['Química Fundamental','Estrutura, Composição e Propriedades da Matéria','Química Orgânica','Estrutura e Propriedade dos Compostos de Carbono','Bioquímica','Estruturas de Biomoléculas e Metabolismo'],
      4:['DNA e RNA','Genética Básica','Biologia Celular Animal','Biologia Celular Vegetal','Genética Estrutural e Herança','Genômica','Ciências Ômicas','Engenharia Genética','Técnicas de Biologia Molecular','Bioinformática'],
      5:['Introdução à Microbiologia','Microrganismos de Importância Biotecnológica','Parasitologia Aplicada à Biotecnologia','Virologia Molecular','Microbiologia Industrial','Biotecnologia de Microrganismos e Bioprospecção','Tecnologia dos Processos Fermentativos','Enzimas de Aplicação Industrial'],
      6:['Biossegurança','Equipamentos Laboratoriais','Técnicas de Microscopia','Preparo de Amostras','Métodos Analíticos em Biotecnologia','Métodos Analíticos e Instrumentais','Bioestatística','Garantia da Qualidade','Análise de Dados Biotecnológicos','Biossensores','Radioisótopos','Biossegurança'],
      7:['Engenharia Genética','PCR','CRISPR-Cas9','Clonagem Molecular','Biotecnologia de Proteínas','Expressão Gênica','Tecnologia do DNA Recombinante','Edição Genômica','Aplicações da Engenharia Genética'],
      8:['Introdução à Bioinformática','Sequenciamento Genético','Big Data Biológico','Inteligência Artificial na Biologia','Análise de Sequências Biológicas','Bancos de Dados Biológicos','Modelagem Molecular','Proteômica','Transcriptômica','Aplicações de Bioinformática na Biotecnologia'],
      9:['Fundamentos de Biotecnologia','Operações Unitárias e Biorreatores','Processos Industriais Biotecnológicos','Engenharia de Produtos Biotecnológicos','Nanotecnologia e Biomateriais','Biopolímeros e Nanotecnologia','Cultura de Células e Tecidos','Biofármacos','Medicina Regenerativa','Desenvolvimento de Produtos e Projetos Biotecnológicos','Bionegócios, Inovação e Propriedade Intelectual'],
      10:['Biologia Vegetal','Bioquímica e Fisiologia Molecular Vegetal','Biotecnologia Vegetal','Plantas in Vitro','Melhoramento e Transformação Genética de Plantas','Biotecnologia Ambiental','Tratamento de Resíduos Convencionais e Alternativos','Meio Ambiente, Sustentabilidade e Saúde','Bioenergia e Biomassa','Biocombustíveis e Biorrefinarias'],
      11:['Biotecnologia na Saúde','Biotecnologia Industrial','Biotecnologia Ambiental','Biotecnologia na Agricultura','Biotecnologia Farmacêutica','Diagnóstico Molecular','Biotecnologia na Agricultura','Biotecnologia e Saúde Pública'],
      12:['Empreendedorismo Científico','Startups de Biotecnologia','Inovação Tecnológica','Mercado de Biotecnologia','Gestão de Projetos Biotecnológicos','Carreira e Mercado de Trabalho em Biotecnologia']
    };

    function esc(v) {
        return String(v).replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
    }

    function getState() {
        const q = new URLSearchParams(location.search);
        let saved = null;
        try { saved = JSON.parse(localStorage.getItem(STORAGE) || 'null'); } catch (_) {}
        let modulo = Number(q.get('modulo') || saved?.modulo || 1);
        let indice = Number(q.get('aula') ?? saved?.indice ?? 0);
        if (!aulas[modulo]) modulo = 1;
        if (!aulas[modulo][indice]) indice = 0;
        return { modulo, indice, tema: aulas[modulo][indice] };
    }

    function profileFor(topic) {
        const t = topic.toLowerCase();
        const p = {
            foco: `compreender os conceitos centrais de ${topic.toLowerCase()} e sua relação com a biotecnologia`,
            aplicacao: `usar os conhecimentos de ${topic.toLowerCase()} para interpretar problemas reais e propor soluções biotecnológicas`,
            metodo: `definir uma pergunta, selecionar um método adequado, analisar os dados e justificar a conclusão`,
            cuidado: `verificar a qualidade dos dados, as limitações do método e os possíveis impactos da aplicação`
        };
        const rules = [
            [/pcr|amplifica/i, 'amplificar regiões específicas de DNA para posterior análise', 'usar primers específicos e controles adequados para garantir a especificidade da amplificação', 'evitar contaminação e interpretar controles positivos e negativos'],
            [/crispr|edição genômica/i, 'editar uma sequência de DNA de forma direcionada usando um sistema de edição', 'projetar um RNA-guia e avaliar o alvo e possíveis efeitos fora do alvo', 'confirmar a edição e avaliar possíveis efeitos fora do alvo'],
            [/sequenciamento|genômica|dna e rna|genética/i, 'analisar informação genética para identificar, comparar ou interpretar sequências', 'combinar dados de sequência com ferramentas de análise e controles de qualidade', 'considerar qualidade, cobertura, erros de leitura e contexto biológico'],
            [/bioinformática|big data|bancos de dados|inteligência artificial|modelagem|proteômica|transcriptômica|análise de sequências/i, 'transformar dados biológicos em informação interpretável por métodos computacionais', 'organizar, filtrar e analisar dados com métodos computacionais adequados ao problema', 'validar resultados computacionais e não confundir previsão com evidência experimental'],
            [/microbiologia|microrganismos|virologia|parasitologia|fermentativ|enzimas/i, 'estudar organismos ou processos microbianos relevantes para aplicações biotecnológicas', 'selecionar condições de cultivo ou análise que favoreçam o processo de interesse', 'controlar contaminação, condições experimentais e reprodutibilidade'],
            [/bioética|ética|direitos humanos|biossegurança/i, 'avaliar benefícios, riscos, responsabilidades e limites éticos de uma aplicação biotecnológica', 'considerar segurança, autonomia, justiça, responsabilidade e contexto social antes da aplicação', 'avaliar riscos e impactos sobre pessoas, animais, ambiente e sociedade'],
            [/química|bioquímica|biomoléculas|carbono|metabolismo/i, 'relacionar estrutura molecular, propriedades químicas e função biológica', 'usar propriedades químicas e relações estrutura-função para interpretar fenômenos biológicos', 'considerar condições de reação, estabilidade e interações moleculares'],
            [/tecido humano|morfologia|biofísica|imunologia|farmacologia|imunodiagnóstico|saúde/i, 'relacionar estrutura e função biológica com aplicações na saúde', 'interpretar mecanismos biológicos e resultados experimentais ou diagnósticos', 'considerar variabilidade biológica, controles e limitações da interpretação'],
            [/laboratoriais|microscopia|amostras|métodos analíticos|instrumentais|bioestatística|qualidade|dados|biossensores|radioisótopos|biossegurança/i, 'aplicar métodos laboratoriais com controle de qualidade e interpretação adequada dos dados', 'selecionar técnica, controles, preparo de amostra e análise compatíveis com o objetivo', 'garantir calibração, rastreabilidade, segurança e qualidade dos dados'],
            [/vegetal|plantas|bioenergia|biocombustíveis|biorrefinarias|ambiental|resíduos|sustentabilidade/i, 'aplicar conhecimentos biotecnológicos a plantas, recursos ambientais ou processos sustentáveis', 'avaliar uma solução considerando desempenho biológico, eficiência e impacto ambiental', 'considerar sustentabilidade, segurança ambiental e efeitos de longo prazo'],
            [/industrial|biorreatores|biopolímeros|biofármacos|regenerativa|produtos|bionegócios|inovação|startups|mercado|empreendedorismo|projetos|carreira/i, 'transformar conhecimento biotecnológico em processos, produtos ou inovação aplicável', 'integrar ciência, tecnologia, viabilidade, qualidade e necessidades do mercado ou da sociedade', 'considerar escala, custos, qualidade, propriedade intelectual e viabilidade'],
            [/leitura|escrita|raciocínio|metodologia|produção científica/i, 'construir e avaliar conhecimento científico de forma organizada, crítica e baseada em evidências', 'formular perguntas, selecionar evidências confiáveis e comunicar resultados com clareza', 'diferenciar evidência de opinião e explicitar limitações e fontes']
        ];
        for (const [re, foco, aplicacao, cuidado] of rules) {
            if (re.test(t)) {
                p.foco = foco.charAt(0).toUpperCase()+foco.slice(1)+'.';
                p.aplicacao = aplicacao.charAt(0).toUpperCase()+aplicacao.slice(1)+'.';
                p.cuidado = cuidado.charAt(0).toUpperCase()+cuidado.slice(1)+'.';
                p.metodo = 'relacionar a pergunta da aula com um método adequado, controles e uma análise coerente dos resultados.';
                break;
            }
        }
        return p;
    }

    function embaralhar(lista) {
        const copia = [...lista];
        // Fisher-Yates com fonte criptograficamente aleatória quando disponível.
        // Isso evita que a ordem das alternativas pareça fixa entre carregamentos.
        for (let i = copia.length - 1; i > 0; i--) {
            const buffer = new Uint32Array(1);
            const aleatorio = window.crypto?.getRandomValues
                ? window.crypto.getRandomValues(buffer)[0] / 4294967296
                : Math.random();
            const j = Math.floor(aleatorio * (i + 1));
            [copia[i], copia[j]] = [copia[j], copia[i]];
        }
        return copia;
    }

    // Garante que uma nova tentativa não reapresente exatamente a mesma ordem
    // de alternativas da tentativa anterior. A ordem anterior fica apenas na
    // sessionStorage (não interfere no conteúdo nem guarda respostas).
    function embaralharAlternativasDiferente(lista, chave) {
        const original = lista.map((_, i) => i).join('');
        let anterior = null;
        try { anterior = sessionStorage.getItem(`quiz_ordem_${chave}`); } catch (_) {}

        let ordem = null;
        let tentativa = 0;
        do {
            ordem = embaralhar(lista.map((_, i) => i));
            tentativa++;
        } while (
            tentativa < 20 &&
            (ordem.join('') === anterior || (anterior === null && ordem.join('') === original))
        );

        try { sessionStorage.setItem(`quiz_ordem_${chave}`, ordem.join('')); } catch (_) {}
        return ordem.map(i => lista[i]);
    }

    function makeQuestions(tipo, tema, modulo) {
        const p = profileFor(tema);
        const commonWrong = [
            'ignorar controles e concluir apenas com base em uma impressão inicial.',
            'usar o mesmo procedimento em qualquer situação, sem considerar a pergunta ou o contexto.',
            'considerar uma previsão ou opinião como prova suficiente, sem verificar os dados.'
        ];
        const qs = [
            [`1. Conceito central de ${tema}`, `Qual alternativa melhor representa o foco principal de ${tema}?`, p.foco, commonWrong[0], commonWrong[1], commonWrong[2]],
            [`2. Aplicação de ${tema}`, `Em um projeto biotecnológico relacionado a ${tema.toLowerCase()}, qual abordagem é mais adequada?`, p.aplicacao, commonWrong[1], commonWrong[2], commonWrong[0]],
            [`3. Método e evidência`, `Ao investigar ${tema.toLowerCase()}, qual procedimento fortalece a qualidade da conclusão?`, p.metodo.charAt(0).toUpperCase()+p.metodo.slice(1), commonWrong[2], commonWrong[0], commonWrong[1]],
            [`4. Interpretação de resultados`, `Um resultado experimental relacionado a ${tema.toLowerCase()} deve ser interpretado principalmente considerando:`, p.cuidado, 'apenas o resultado que confirma a hipótese inicial.', 'somente a opinião do pesquisador responsável.', 'a aparência do resultado, sem controles ou comparação.'],
            [`5. Pensamento crítico`, `Por que ${tema.toLowerCase()} deve ser estudado dentro do contexto do Módulo ${modulo}?`, `Porque o tema se conecta a conhecimentos, métodos e aplicações do eixo ${nomesModulos[modulo].replace(/^Módulo \d+ — /,'').toLowerCase()}.`, 'Porque todo tema de biotecnologia pode ser analisado sem contexto.', 'Porque a teoria substitui a necessidade de evidências.', 'Porque apenas aplicações comerciais são relevantes.'],
            [`6. Situação-problema`, `Durante uma atividade sobre ${tema.toLowerCase()}, o estudante encontra dois resultados diferentes. Qual é a melhor reação?`, 'Revisar método, controles, qualidade dos dados e contexto antes de concluir.', 'Escolher automaticamente o resultado mais alto.', 'Descartar o resultado que não combina com a hipótese.', 'Publicar o primeiro resultado sem repetir a análise.'],
            [`7. Relação com a prática`, `Qual atitude demonstra domínio de ${tema.toLowerCase()}?`, p.aplicacao, commonWrong[0], commonWrong[2], commonWrong[1]],
            [`8. Limitações`, `Qual ponto deve sempre ser considerado ao aplicar conhecimentos de ${tema.toLowerCase()}?`, p.cuidado, 'Que toda técnica produz resultados perfeitos.', 'Que uma única observação elimina qualquer incerteza.', 'Que a interpretação não depende da qualidade dos dados.']
        ];
        if (tipo === 1) qs[2][1] = `Ao raciocinar sobre ${tema.toLowerCase()}, qual sequência é mais consistente?`;
        if (tipo === 2) qs[5][1] = `Em uma situação de produção científica ligada a ${tema.toLowerCase()}, qual decisão é mais responsável?`;
        if (tipo === 3) qs[3][1] = `Ao avaliar uma questão ética envolvendo ${tema.toLowerCase()}, o que deve ser priorizado?`;
        if (tipo === 4) qs[1][1] = `Em uma análise aplicada de ${tema.toLowerCase()}, qual relação entre estrutura, função ou processo é mais importante?`;

        // Cada entrada guarda explicitamente qual alternativa é a correta.
        // Depois embaralhamos tanto as questões quanto as alternativas.
        return embaralhar(qs.map((q) => {
            const alternativasBase = [
                { text: q[2], correta: true },
                { text: q[3], correta: false },
                { text: q[4], correta: false },
                { text: q[5], correta: false }
            ];
            // As alternativas também são reordenadas a cada nova tentativa.
            // A chave diferencia aula + tipo + questão para cada questionário.
            const chave = `${modulo}_${tema}_${tipo}_${q[0]}`.replace(/[^a-zA-Z0-9_À-ÿ-]/g, '_');
            const alternativas = embaralharAlternativasDiferente(alternativasBase, chave);
            return { title: q[0], text: q[1], options: alternativas };
        }));
    }

    function render() {
        const form = document.getElementById('scientificQuiz');
        if (!form) return;
        const state = getState();
        const tipo = Number(new URLSearchParams(location.search).get('questionario') || 0);
        const nomes = ['Raciocínio Científico','Produção Científica','Bioética e Ética','Aplicação e Estrutura'];
        const descricao = [
            'Questões de interpretação, lógica e análise de evidências.',
            'Questões de metodologia, produção e qualidade científica.',
            'Questões de ética, responsabilidade e impactos da aplicação.',
            'Questões de estrutura, mecanismos e aplicação biotecnológica.'
        ][tipo] || 'Questões relacionadas à aula selecionada.';

        const header = document.querySelector('.article-header');
        if (header) header.innerHTML = `<span class="article-tag">Módulo ${state.modulo} — ${esc(nomesModulos[state.modulo])}</span><h1>${esc(nomes[tipo])}: ${esc(state.tema)}</h1><p class="article-subtitle">Questionário atualizado automaticamente conforme a aula selecionada na Apostila.</p>`;
        const intro = document.querySelector('.quiz-intro-copy p');
        if (intro) intro.textContent = `${descricao} Todas as questões abaixo foram vinculadas ao assunto “${state.tema}”.`;
        const progressText = document.getElementById('quizProgressText');
        if (progressText) progressText.textContent = '0 de 8 respondidas';

        const qs = makeQuestions(tipo, state.tema, state.modulo);
        form.innerHTML = qs.map((q, i) => {
            const alternativas = q.options;
            const correctIndex = alternativas.findIndex(opt => opt.correta);
            const correctLetter = String.fromCharCode(65 + correctIndex);
            return `
            <div class="quiz-question" data-correct="${correctLetter}">
                <h3>${esc(q.title.replace(/^\d+\.\s*/, `${i + 1}. `))}</h3>
                <p class="question-text">${esc(q.text)}</p>
                <div class="quiz-options">
                    ${alternativas.map((opt, j) => `<label class="option-container"><input type="radio" name="q${i+1}" value="${String.fromCharCode(65+j)}"><span class="checkmark"></span>${String.fromCharCode(65+j)}) ${esc(opt.text)}</label>`).join('')}
                </div>
            </div>`;
        }).join('') + `
            <div class="quiz-actions-panel">
                <button type="button" class="btn-quiz btn-validate" onclick="validateQuiz()"><i class="fas fa-check-circle"></i> Verificar respostas</button>
                <button type="button" class="btn-quiz btn-reset" onclick="resetQuiz()"><i class="fas fa-undo"></i> Resetar Questões</button>
            </div>`;

        // A cada entrada na página ou nova renderização, o conjunto nasce limpo e aleatório.
        form.classList.remove('submited');
        if (typeof restaurarBotaoValidacao === 'function') restaurarBotaoValidacao();

        const scoreTitle = document.querySelector('#scoreBoard h2');
        if (scoreTitle) scoreTitle.innerHTML = `<i class="fas fa-award"></i> Resultado — ${esc(state.tema)}`;
        document.title = `Questionário — ${state.tema} | BioTech University`;
    }

    // O botão Resetar Questões recria o questionário do zero,
    // incluindo uma nova ordem de perguntas e de alternativas.
    window.resetQuiz = function () {
        render();
        const form = document.getElementById('scientificQuiz');
        const scoreBoard = document.getElementById('scoreBoard');
        if (form) form.classList.remove('submited');
        if (scoreBoard) scoreBoard.style.display = 'none';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    document.addEventListener('DOMContentLoaded', render);

    // Navegação por voltar/avançar pode restaurar a página via bfcache.
    // Nessa situação também criamos uma nova ordem aleatória.
    window.addEventListener('pageshow', function (event) {
        if (event.persisted) render();
    });
})();
