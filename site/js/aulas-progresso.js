/* ==========================================================================
   BioTech University — Progresso das AULAS (compartilhado)
   Usado pela apostila.html (marca a aula como concluída) e pela
   dimensao.html (libera a imagem 3D do módulo correspondente).

   Regra de liberação da Dimensão 360:
     'todas'   -> a imagem do Módulo N só libera quando TODAS as aulas do
                  módulo N estiverem concluídas.
     'qualquer'-> a imagem do Módulo N libera assim que UMA aula do módulo N
                  for concluída.
   Para mudar o comportamento, basta alterar a constante abaixo.
   ========================================================================== */
const DIMENSAO_DEMOS_INICIAIS = Object.freeze([1, 2, 4]); // disponíveis sem progresso
const DIMENSAO_REGRA_LIBERACAO = 'todas'; // 'todas' | 'qualquer'

const CHAVE_AULAS_CONCLUIDAS = 'biotech_aulas_concluidas';

// Formato salvo: { "7": { total: 9, feitas: [0, 1, 4] }, ... }
function lerAulasConcluidas() {
    try {
        return JSON.parse(localStorage.getItem(CHAVE_AULAS_CONCLUIDAS)) || {};
    } catch (e) {
        return {};
    }
}

function salvarAulasConcluidas(dados) {
    try {
        localStorage.setItem(CHAVE_AULAS_CONCLUIDAS, JSON.stringify(dados));
    } catch (e) {
        console.warn('Não foi possível salvar o progresso das aulas:', e);
    }
}

function aulaEstaConcluida(modulo, indice) {
    const m = lerAulasConcluidas()[modulo];
    return !!(m && m.feitas && m.feitas.includes(Number(indice)));
}

// Marca ou desmarca uma aula. `total` = quantidade de aulas do módulo.
function definirAulaConcluida(modulo, indice, total, concluida) {
    const dados = lerAulasConcluidas();
    const atual = dados[modulo] || { total: Number(total) || 0, feitas: [] };
    const idx = Number(indice);

    atual.total = Number(total) || atual.total || 0;
    atual.feitas = atual.feitas.filter(i => i !== idx);
    if (concluida) atual.feitas.push(idx);
    atual.feitas.sort((a, b) => a - b);

    dados[modulo] = atual;
    salvarAulasConcluidas(dados);
    return atual;
}

function progressoDoModulo(modulo) {
    const m = lerAulasConcluidas()[modulo];
    return {
        feitas: m && m.feitas ? m.feitas.length : 0,
        total: m && m.total ? m.total : 0
    };
}

// Esta imagem da Dimensão 360 está liberada?
function moduloLiberadoNaDimensao(modulo) {
    if (DIMENSAO_DEMOS_INICIAIS.includes(Number(modulo))) return true;
    const { feitas, total } = progressoDoModulo(modulo);
    if (feitas === 0) return false;
    if (DIMENSAO_REGRA_LIBERACAO === 'qualquer') return true;
    return total > 0 && feitas >= total;
}


/* Conclusão automática: os quatro questionários são registrados POR AULA,
   sem reutilizar resultados de uma aula em outra. */
const CHAVE_QUIZZES_POR_AULA = 'biotech_questionarios_por_aula_v1';
const QUIZZES_DA_AULA = ['raciocinio', 'producao', 'bioetica', 'morfologia'];
function lerQuestionariosPorAula() {
    try {
        const dados = JSON.parse(localStorage.getItem(CHAVE_QUIZZES_POR_AULA) || '{}');
        return dados && typeof dados === 'object' && !Array.isArray(dados) ? dados : {};
    } catch (_) { return {}; }
}
function chaveDeAula(modulo, indice) {
    return `${Number(modulo)}:${Number(indice)}`;
}
function questionariosFeitosNaAula(modulo, indice) {
    const dados = lerQuestionariosPorAula()[chaveDeAula(modulo, indice)] || {};
    return QUIZZES_DA_AULA.filter(id => Object.prototype.hasOwnProperty.call(dados, id)).length;
}
function registrarQuestionarioDaAula(modulo, indice, questionario, percentual, totalAulas) {
    modulo = Number(modulo);
    indice = Number(indice);
    if (!Number.isInteger(modulo) || modulo < 1 || modulo > 12 ||
        !Number.isInteger(indice) || indice < 0 ||
        !QUIZZES_DA_AULA.includes(questionario) ||
        !Number.isFinite(Number(percentual))) return false;
    const dados = lerQuestionariosPorAula();
    const chave = chaveDeAula(modulo, indice);
    const resultados = dados[chave] || {};
    resultados[questionario] = Math.max(Number(percentual), Number(resultados[questionario]) || 0);
    dados[chave] = resultados;
    localStorage.setItem(CHAVE_QUIZZES_POR_AULA, JSON.stringify(dados));
    const completa = questionariosFeitosNaAula(modulo, indice) === QUIZZES_DA_AULA.length;
    if (completa && !aulaEstaConcluida(modulo, indice)) {
        definirAulaConcluida(modulo, indice, totalAulas, true);
    }
    window.dispatchEvent(new Event('biotech:aula-atualizada'));
    return completa;
}
