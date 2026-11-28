/* Conteúdo dinâmico das páginas de artigos da apostila */
(function () {
    const STORAGE = 'biotech_aula_ativa';
    const temas = {
        fundamentos: 'Conceitos, definições e fundamentos que ajudam a compreender o tema estudado.',
        aplicacoes: 'Aplicações do tema em pesquisa, laboratório, saúde, indústria, agricultura ou meio ambiente.',
        tecnologia: 'Métodos, ferramentas e tecnologias usados para transformar o conhecimento em soluções biotecnológicas.',
        perspectivas: 'Desafios atuais, cuidados necessários e perspectivas de desenvolvimento para os próximos anos.'
    };
    const icons = ['fa-dna','fa-flask-vial','fa-microscope','fa-chart-line'];
    function getState() {
        const q = new URLSearchParams(location.search);
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE) || 'null');
            return {
                modulo: Number(q.get('modulo') || saved?.modulo || 1),
                aula: Number(q.get('aula') || saved?.indice || 0),
                artigo: Number(q.get('artigo') || 0)
            };
        } catch (_) { return { modulo:1, aula:0, artigo:0 }; }
    }
    const nomesModulos = {
        1:'Fundamentos Científicos e Acadêmicos',2:'Biologia e Saúde Humana',3:'Química e Biomoléculas',
        4:'Biologia Celular e Genética',5:'Microbiologia e Processos Biológicos',6:'Tecnologia Laboratorial e Métodos',
        7:'Biotecnologia Molecular',8:'Bioinformática',9:'Biotecnologia Industrial e Inovação',
        10:'Biotecnologia Vegetal e Ambiental',11:'Biotecnologia Aplicada',12:'Inovação e Mercado'
    };
    // As aulas são obtidas do título exibido na apostila; este fallback permite abrir a página diretamente.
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
    function escapar(valor) {
        return String(valor).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
    }
    function conteudoDidatico(temaOriginal, tipo, moduloOriginal) {
        const t = escapar(temaOriginal);
        const modulo = escapar(moduloOriginal);
        const tMinusculo = escapar(temaOriginal.toLocaleLowerCase('pt-BR'));
        const enfoque = tipo.toLowerCase();
        const topicos = {
          'Leitura e Escrita Acadêmica': {
            conceito: 'A leitura acadêmica envolve identificar a pergunta de pesquisa, distinguir argumentos de evidências e reconhecer as limitações apontadas pelo autor. A escrita acadêmica organiza essas informações em um texto objetivo, coerente e verificável.',
            exemplo: 'Ao ler um estudo sobre biofertilizantes, identifique o objetivo, a amostra, o método de comparação e os resultados. Em vez de afirmar que o produto funciona sempre, descreva em quais condições a pesquisa encontrou benefícios.',
            tecnica: 'Utilize fichamentos com referência, pergunta central, metodologia, resultados e limitações. Revise a coerência entre introdução, desenvolvimento e conclusão e confira as citações antes de entregar o trabalho.'
          },
          'Raciocínio Científico': {
            conceito: 'Raciocinar cientificamente significa propor explicações que possam ser testadas, confrontar hipóteses com evidências e revisar conclusões quando novos dados contradizem expectativas.',
            exemplo: 'Para investigar se a luz influencia o crescimento de plantas, compare grupos semelhantes submetidos a diferentes intensidades luminosas, mantendo outros fatores tão constantes quanto possível.',
            tecnica: 'Formule perguntas mensuráveis, registre variáveis independentes e dependentes, estabeleça controles, planeje replicações e diferencie correlação de causalidade.'
          },
          'Metodologia Científica': {
            conceito: 'A metodologia científica descreve procedimentos para responder a uma pergunta de forma transparente, replicável e adequada ao tipo de dado coletado.',
            exemplo: 'Em um experimento sobre germinação, informe a origem das sementes, as condições de cultivo, o número de repetições, o critério de contagem e como os resultados serão analisados.',
            tecnica: 'Delimite o problema, escolha um desenho de estudo, preveja controles, padronize registros e explique possíveis fontes de viés e limitações.'
          },
          'Bioética em Pesquisa': {
            conceito: 'A bioética examina como decisões científicas afetam pessoas, animais, comunidades e o meio ambiente, considerando autonomia, justiça, beneficência e prevenção de danos.',
            exemplo: 'Antes de usar dados de voluntários, avalie consentimento informado, necessidade de coleta, privacidade, aprovação ética aplicável e formas de comunicar resultados.',
            tecnica: 'Use uma lista de verificação ética: finalidade do estudo, riscos e benefícios, proteção de dados, tratamento equitativo e responsabilidade sobre os resultados.'
          },
          'DNA e RNA': {
            conceito: 'O DNA armazena a informação hereditária em dupla-hélice antiparalela composta por desoxirribonucleotídeos (A, T, C, G), enquanto o RNA atua na transcrição, processamento e tradução dessa informação em proteínas funcionais por meio dos tipos mRNA, tRNA e rRNA.',
            exemplo: 'Durante a expressão gênica em eucariotos, a RNA polimerase II sintetiza o pré-mRNA a partir da fita molde 3\'→5\', seguido pela adição do cap 5\', cauda poli-A e remoção de íntrons pelo spliceossomo antes da tradução nos ribossomos.',
            tecnica: 'Compare pareamento de bases, polaridade das fitas, diferenças químicas entre ribose e desoxirribose e etapas de iniciação, elongação e terminação da transcrição e tradução.'
          },
          'CRISPR-Cas9': {
            conceito: 'O sistema CRISPR-Cas9 é uma endonuclease programável guiada por um RNA-guia (sgRNA) complementar à sequência-alvo do DNA, exigindo o motivo adjacente ao protoespaçador (PAM, como 5\'-NGG-3\' na SpCas9) para realizar a clivagem de dupla fita.',
            exemplo: 'Após a quebra de dupla fita induzida pela Cas9, a célula repara o DNA por junção de extremidades não homólogas (NHEJ, gerando indels para knockout gênico) ou por reparo dirigido por homologia (HDR, inserindo sequências específicas com molde doador).',
            tecnica: 'Avalie a especificidade da região seed do sgRNA, a presença do sítio PAM e o rastreamento de possíveis edições fora do alvo (off-target) por sequenciamento.'
          },
          'Introdução à Bioinformática': {
            conceito: 'A bioinformática integra biologia molecular, estatística e ciência da computação para armazenar, alinhar, anotar e modelar grandes volumes de dados genômicos, transcriptômicos e proteômicos.',
            exemplo: 'Utilizando algoritmos de alinhamento local como BLAST ou matrizes de substituição BLOSUM62, pesquisadores identificam regiões conservadas e inferem homologia funcional entre sequências recém-sequenciadas e bancos como GenBank e UniProt.',
            tecnica: 'Inspecione formatos padrão como FASTA e FASTQ, controle a qualidade das leituras (Phred score) e valide predições in silico com evidências experimentais.'
          },
          'Produção Científica': {
            conceito: 'A produção científica transforma perguntas investigáveis em resultados apresentados com métodos, análises e referências transparentes, permitindo a avaliação crítica por outras pessoas.',
            exemplo: 'Ao relatar um ensaio com microrganismos, apresente o problema, a metodologia, os resultados observados e a discussão sobre o que esses resultados permitem ou não concluir.',
            tecnica: 'Organize relatórios pelas seções introdução, métodos, resultados e discussão; mantenha dados e referências consistentes e evite extrapolar conclusões.'
          }
        };
        const especifico = topicos[temaOriginal] || {
          conceito: `No estudo de ${tMinusculo}, é necessário reconhecer conceitos-chave, termos técnicos, relações entre processos e quais evidências sustentam cada explicação. Isso ajuda a integrar o conteúdo de ${modulo} à formação em biotecnologia.`,
          exemplo: `Imagine uma equipe investigando um problema relacionado a ${tMinusculo}. Ela deve definir o fenômeno observado, levantar informações em fontes científicas confiáveis e escolher medidas adequadas para comparar resultados.`,
          tecnica: `Organize um mapa de conceitos de ${tMinusculo}, identifique variáveis relevantes, consulte literatura especializada e registre quais informações são observações e quais são interpretações.`
        };
        const intro = `<section><h2>1. Compreendendo ${t}</h2><p>${especifico.conceito}</p><p>O primeiro passo é separar o que já foi demonstrado do que ainda é uma hipótese. Um conceito bem compreendido pode ser explicado com suas próprias palavras, associado a um exemplo e relacionado às evidências que o fundamentam.</p><p>Para estudar melhor, anote os termos desconhecidos, procure definições em fontes acadêmicas e construa conexões entre as ideias. Esse processo evita a simples memorização e favorece a aplicação do conteúdo em situações novas.</p></section>`;
        const sessoes = [
          `<section><h2>2. Conceitos e fundamentos essenciais</h2><p>${especifico.tecnica}</p><p>Uma boa revisão do assunto deve responder três perguntas: o que está sendo estudado, como esse conhecimento foi construído e quais são seus limites. Identifique também as escalas envolvidas, como célula, organismo, população ou processo industrial, quando fizer sentido ao tema.</p><h3>Como organizar seu estudo</h3><ul><li>Defina os conceitos centrais e relacione-os a exemplos observáveis.</li><li>Diferencie fatos, interpretações, hipóteses e opiniões.</li><li>Verifique se as fontes apresentam métodos e dados que sustentam as conclusões.</li><li>Registre dúvidas para conferir na apostila e nas referências do curso.</li></ul><p>Esses cuidados tornam a leitura mais crítica e ajudam a perceber quando uma explicação precisa de evidências adicionais.</p></section>`,
          `<section><h2>2. Aplicações em situações reais</h2><p>${especifico.exemplo}</p><p>No laboratório, na indústria ou em projetos acadêmicos, a passagem da teoria para a prática exige planejar atividades, definir objetivos e registrar o que aconteceu de fato. Resultados inesperados são oportunidades de investigação, não motivos para alterar dados.</p><h3>Exercício de aplicação</h3><p>Imagine que você precisa explicar esse tema a uma equipe multidisciplinar. Descreva o problema, proponha uma pergunta investigável e indique quais observações seriam necessárias para responder a ela.</p><p>Ao comparar diferentes soluções, considere também custo, tempo, recursos disponíveis, segurança e impactos sociais ou ambientais. A decisão mais adequada depende do contexto e das evidências disponíveis.</p></section>`,
          `<section><h2>2. Ferramentas e métodos de investigação</h2><p>${especifico.tecnica}</p><p>Ferramentas digitais podem ajudar na busca bibliográfica, organização de referências, elaboração de tabelas, análise de dados e comunicação de resultados. Entretanto, nenhum programa substitui a necessidade de compreender o método usado e conferir a qualidade das informações.</p><h3>Fluxo de trabalho recomendado</h3><ol><li>Delimite a pergunta e as informações necessárias.</li><li>Escolha fontes, instrumentos ou métodos apropriados.</li><li>Registre procedimentos e dados de maneira organizada.</li><li>Analise resultados e identifique incertezas.</li><li>Comunique conclusões com linguagem clara e referências.</li></ol><p>Ao utilizar automação ou inteligência artificial, revise saídas, verifique referências e mantenha a responsabilidade humana pelas interpretações científicas.</p></section>`,
          `<section><h2>2. Desafios, limites e perspectivas</h2><p>${especifico.conceito}</p><p>O desenvolvimento científico não ocorre isoladamente. Disponibilidade de financiamento, infraestrutura, formação de profissionais, proteção de dados, biossegurança e acesso às tecnologias podem influenciar quais problemas são estudados e quem se beneficia das soluções.</p><h3>Perguntas para reflexão</h3><ul><li>Que evidências ainda faltam para explicar melhor esse assunto?</li><li>Quais riscos, limitações e possíveis efeitos indesejados devem ser considerados?</li><li>Como ampliar a transparência e a reprodutibilidade dos resultados?</li><li>De que maneira a inovação pode beneficiar diferentes comunidades?</li></ul><p>Novas técnicas podem ampliar possibilidades, mas os resultados precisam ser avaliados em seu contexto antes de se transformarem em recomendações gerais.</p></section>`
        ];
        const passos = [
          `<section><h2>3. Exemplo comentado</h2><p>${especifico.exemplo}</p><p>Observe como o exemplo conecta uma pergunta específica a um método e a uma interpretação. Se a pesquisa não controla variáveis importantes, as conclusões precisam ser mais cautelosas. Se os dados forem insuficientes, é necessário propor novos estudos.</p></section>`,
          `<section><h2>3. Da observação à conclusão</h2><p>Primeiro, registre o que foi observado. Depois, compare os resultados com a pergunta inicial e com trabalhos publicados. Por fim, descreva interpretações alternativas. Esse caminho ajuda a comunicar resultados sem confundir possibilidade com demonstração.</p></section>`,
          `<section><h2>3. Interpretando os dados</h2><p>Considere a origem dos dados, eventuais erros de medição e a representatividade das amostras. Gráficos e médias podem facilitar a leitura, mas devem vir acompanhados das unidades, condições de coleta e limitações da análise.</p></section>`,
          `<section><h2>3. Ciência e responsabilidade</h2><p>Antes de implementar uma novidade, discuta benefícios esperados, riscos e formas de acompanhamento. A participação de profissionais de diferentes áreas e a comunicação acessível ajudam a construir decisões mais responsáveis.</p></section>`
        ];
        const i = ['Fundamentos','Aplicações','Tecnologia','Perspectivas'].indexOf(tipo);
        const pos = Math.max(0, i);
        return `<h2>Resumo</h2><p>Este artigo aprofunda <strong>${t}</strong> com foco em <strong>${escapar(enfoque)}</strong>, dentro de ${modulo}. O texto apresenta conceitos, exemplos e atividades de reflexão para complementar a aula da apostila.</p><div class="keywords"><strong>Palavras-chave:</strong> ${t}; biotecnologia; ${modulo}; ${escapar(enfoque)}.</div>${intro}${sessoes[pos]}${passos[pos]}<section><h2>4. Para revisar o conteúdo</h2><ol><li>Explique, com suas palavras, o conceito central de ${tMinusculo}.</li><li>Apresente uma aplicação ou problema de pesquisa associado ao tema.</li><li>Identifique uma limitação ou questão que ainda precisa ser investigada.</li><li>Relacione o assunto com os conhecimentos de outras aulas do módulo.</li></ol></section><section><h2>5. Conclusão</h2><p>Compreender ${tMinusculo} exige conectar teoria, métodos e evidências. Ao revisar exemplos e questionar limites, o estudante desenvolve autonomia para aplicar os conhecimentos em novos contextos científicos e profissionais.</p><p>Retorne à apostila para revisar os objetivos da aula e avance para os questionários quando estiver preparado.</p></section>`;
    }
    function render() {
        const state = getState();
        const tema = (aulas[state.modulo] || aulas[1])[state.aula] || 'Tema da aula';
        const tipo = ['Fundamentos', 'Aplicações', 'Tecnologia', 'Perspectivas'][state.artigo] || 'Fundamentos';
        const header = document.querySelector('.article-header');
        const body = document.querySelector('.article-content');
        if (!header || !body) return;
        const modulo = nomesModulos[state.modulo] || 'Biotecnologia';
        header.innerHTML = `<span class="article-tag">Módulo ${state.modulo} — ${escapar(modulo)}</span><h1>${escapar(tema)}: ${tipo} na Biotecnologia</h1><p class="article-subtitle">Leitura complementar da aula, com explicações, exemplos e questões de revisão.</p>`;
        body.innerHTML = conteudoDidatico(tema, tipo, modulo);
    }
    document.addEventListener('DOMContentLoaded', render);
})();
