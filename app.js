/**
 * RACHA QUADRA - ECOSSISTEMA JS ENCAPSULADO
 * Focado em clareza lógica, imutabilidade de estados e performance.
 */

class RachaQuadraApp {
    constructor() {
        // Estados centrais da aplicação
        this.configHorarios = { quantidade: 0, mesmoValor: true, valores: [] };
        this.jogadores = []; 
        this.vinculos = {};  // Mapeia { idHorario: [Nomes_dos_Jogadores] }
        this.resultadosCalculados = [];
        this.dadosPix = { recebedor: '', chave: '' };

        // Inicializa o binding assim que a árvore DOM estiver mapeada
        document.addEventListener('DOMContentLoaded', () => this.inicializarSistema());
    }

    async inicializarSistema() {
        this.carregarLocalStorage();
        this.configurarSeletoresTema();
        this.renderizarListaJogadoresBase();
    }

    /* CONTROLE DE TEMAS (3 NÍVEIS) */
    configurarSeletoresTema() {
        const seletor = document.getElementById('themeSelector');
        const temaPersistido = localStorage.getItem('@rachaquadra:tema') || 'claro';
        
        document.documentElement.setAttribute('data-theme', temaPersistido);
        seletor.value = temaPersistido;

        seletor.addEventListener('change', (e) => {
            const novoTema = e.target.value;
            document.documentElement.setAttribute('data-theme', novoTema);
            localStorage.setItem('@rachaquadra:tema', novoTema);
        });
    }

    /* SISTEMA DE PERSISTÊNCIA LOCALSTORAGE */
    carregarLocalStorage() {
        const dadosLocais = localStorage.getItem('@rachaquadra:jogadores');
        if (dadosLocais) {
            try { this.jogadores = JSON.parse(dadosLocais); } catch (e) { this.jogadores = []; }
        } else {
            // Carga inicial amigável sugerida
            this.jogadores = [];
            this.salvarLocalStorage();
        }
    }

    salvarLocalStorage() {
        localStorage.setItem('@rachaquadra:jogadores', JSON.stringify(this.jogadores));
    }

    /* GERENCIAMENTO DE TOP LAYER (MODAIS) */
    abrirModal(idModal) {
        const modal = document.getElementById(idModal);
        if (modal) modal.showModal();
    }

    fecharModal(idModal) {
        const modal = document.getElementById(idModal);
        if (modal) modal.close();
    }

    abrirModalHorarios() { this.abrirModal('modalHorarios'); }
    voltarParaHorarios() { this.fecharModal('modalJogadores'); this.abrirModal('modalHorarios'); }
    abrirModalPix() { this.abrirModal('modalPix'); }

    /* REQUISITO DE RELAÇÃO DINÂMICA DE INPUTS DE VALORES */
    toggleModoValores() {
    const chk = document.getElementById('chkTodosMesmoValor').checked;
    const grupoUnico = document.getElementById('grupoValorUnico');
    const listaIndividuais = document.getElementById('listaValoresIndividuais');
    const inputFixo = document.getElementById('valorFixoTodos');
    const qtd = parseInt(document.getElementById('qtdHorarios').value) || 0;

    if (chk) {
        grupoUnico.style.display = 'flex';
        listaIndividuais.style.display = 'none';
        
        // Torna o fixo obrigatório e remove a obrigatoriedade dos ocultos
        inputFixo.required = true;
        listaIndividuais.innerHTML = ''; 
    } else {
        grupoUnico.style.display = 'none';
        listaIndividuais.style.display = 'grid';
        listaIndividuais.innerHTML = '';
        
        // Remove a obrigatoriedade do fixo que agora está oculto
        inputFixo.required = false;

        if (qtd < 1) {
            listaIndividuais.innerHTML = '<p style="grid-column:1/-1; color:var(--danger-color); font-size:9pt;">Defina a quantidade primeiro!</p>';
            return;
        }

        // Adiciona name e garante o required apenas nos elementos visíveis
        for (let i = 0; i < qtd; i++) {
            listaIndividuais.innerHTML += `
                <div class="form-group-ios">
                    <label>Horário ${i+1} (R$)</label>
                    <input type="number" 
                           step="0.01" 
                           name="valor_horario_${i}" 
                           class="ios-input input-valor-individual" 
                           required 
                           placeholder="Valor">
                </div>
            `;
        }
    }
}

    /* PROCESSAMENTO ETAPA 1 (HORÁRIOS) */
    salvarHorarios(event) {
        event.preventDefault();
        const qtd = parseInt(document.getElementById('qtdHorarios').value);
        const mesmoValor = document.getElementById('chkTodosMesmoValor').checked;
        let arrayValores = [];

        if (mesmoValor) {
            const valorFixo = parseFloat(document.getElementById('valorFixoTodos').value) || 0;
            for (let i = 0; i < qtd; i++) arrayValores.push(valorFixo);
        } else {
            const inputs = document.querySelectorAll('.input-valor-individual');
            inputs.forEach(input => arrayValores.push(parseFloat(input.value) || 0));
        }

        this.configHorarios = { quantidade: qtd, mesmoValor, valores: arrayValores };
        
        // Inicializa estrutura limpa de vínculos para cada horário escolhido
        this.vinculos = {};
        for (let i = 0; i < qtd; i++) this.vinculos[i] = [];

        this.fecharModal('modalHorarios');
        this.renderizarMatrizAssociacaoHorarios();
        this.abrirModal('modalJogadores');
    }

    /* OPERAÇÕES BASE DOS JOGADORES (CRUD NO LOCALSTORAGE) */
    adicionarJogadorBase() {
        const input = document.getElementById('novoJogadorNome');
        const nome = input.value.trim();
        if (!nome) return;

        if (this.jogadores.includes(nome)) {
            alert('Este nome já existe!');
            return;
        }

        this.jogadores.push(nome);
        this.salvarLocalStorage();
        input.value = '';
        this.renderizarListaJogadoresBase();
        this.renderizarMatrizAssociacaoHorarios();
    }

    deletarJogadorBase(nome) {
        this.jogadores = this.jogadores.filter(j => j !== nome);
        this.salvarLocalStorage();
        this.renderizarListaJogadoresBase();
        this.renderizarMatrizAssociacaoHorarios();
    }

    renderizarListaJogadoresBase() {
        const lista = document.getElementById('listaJogadoresBase');
        lista.innerHTML = '';
        this.jogadores.forEach(j => {
            const li = document.createElement('li');
            li.className = 'ios-list-item';
            li.innerHTML = `<span>👤 ${j}</span><button class="btn-delete-item" onclick="app.deletarJogadorBase('${j}')">Remover</button>`;
            lista.appendChild(li);
        });
    }

    /* GERADOR DA GRID DINÂMICA DE PRESENÇAS */
    renderizarMatrizAssociacaoHorarios() {
        const container = document.getElementById('containerAssociacaoHorarios');
        container.innerHTML = '';

        if (this.jogadores.length === 0) {
            container.innerHTML = '<p style="color:var(--text-secondary); text-align:center; font-size:9.5pt;">Cadastre jogadores para vincular.</p>';
            return;
        }

        for (let i = 0; i < this.configHorarios.quantidade; i++) {
            const bloco = document.createElement('div');
            bloco.className = 'bloco-horario-associacao';
            
            let checkboxesHTML = '';
            this.jogadores.forEach(j => {
                checkboxesHTML += `
                    <label class="checkbox-label-ios">
                        <input type="checkbox" class="chk-vinculo" data-horario="${i}" data-jogador="${j}" onchange="app.sincronizarCheck(this)">
                        ${j}
                    </label>
                `;
            });

            bloco.innerHTML = `
                <h4>Horário ${i+1} (R$ ${this.configHorarios.valores[i].toFixed(2)})</h4>
                <div class="grid-check-jogadores">${checkboxesHTML}</div>
            `;
            container.appendChild(bloco);
        }
    }

    sincronizarCheck(elemento) {
        const hIdx = parseInt(elemento.getAttribute('data-horario'));
        const jogador = elemento.getAttribute('data-jogador');

        if (elemento.checked) {
            if (!this.vinculos[hIdx].includes(jogador)) this.vinculos[hIdx].push(jogador);
        } else {
            this.vinculos[hIdx] = this.vinculos[hIdx].filter(j => j !== jogador);
        }
    }

    marcarTodosTodosHorarios() {
        for (let i = 0; i < this.configHorarios.quantidade; i++) {
            this.vinculos[i] = [...this.jogadores];
        }
        document.querySelectorAll('.chk-vinculo').forEach(cb => cb.checked = true);
    }

    /* MOTOR MATEMÁTICO: CÁLCULO PROPORCIONAL DE VALORES */
    async processarDivisaoFinal() {
        let temPresenca = false;
        for (let i = 0; i < this.configHorarios.quantidade; i++) {
            if (this.vinculos[i].length > 0) temPresenca = true;
        }

        if (!temPresenca) {
            alert('Preencha os jogadores ativos em pelo menos um horário!');
            return;
        }

        this.fecharModal('modalJogadores');

        // Cria mapa limpo de saldos zerados
        const mapaSaldos = {};
        this.jogadores.forEach(j => mapaSaldos[j] = 0);

        // Algoritmo de rateio por hora fracionada
        for (let i = 0; i < this.configHorarios.quantidade; i++) {
            const valorTotalHora = this.configHorarios.valores[i];
            const ativosNoHorario = this.vinculos[i];
            const divisor = ativosNoHorario.length;

            if (divisor > 0) {
                const custoPorPessoa = valorTotalHora / divisor;
                ativosNoHorario.forEach(jogador => {
                    mapaSaldos[jogador] += custoPorPessoa;
                });
            }
        }

        // Converte em array estruturado removendo quem ficou com saldo zero
        this.resultadosCalculados = Object.keys(mapaSaldos)
            .map(nome => ({ nome, valorTotal: mapaSaldos[nome] }))
            .filter(item => item.valorTotal > 0);

        this.renderizarTabelaPrincipal();
    }

    renderizarTabelaPrincipal() {
        const tbody = document.querySelector('#tabelaResultados tbody');
        tbody.innerHTML = '';

        this.resultadosCalculados.forEach(item => {
            let countHorarios = 0;
            for (let i = 0; i < this.configHorarios.quantidade; i++) {
                if (this.vinculos[i].includes(item.nome)) countHorarios++;
            }

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${item.nome}</strong></td>
                <td><span class="badge-ios">${countHorarios} hor.</span></td>
                <td class="text-right" style="font-weight:700; color:var(--accent-color);">R$ ${item.valorTotal.toFixed(2)}</td>
            `;
            tbody.appendChild(tr);
        });

        document.getElementById('badgeResumo').innerText = `${this.configHorarios.quantidade} horário(s)`;
        document.getElementById('stateEmpty').classList.remove('active');
        document.getElementById('stateResults').classList.add('active');
    }

    /* CONFIGURAÇÃO PIX E ARQUIVAMENTO WHATSAPP */
    salvarPixEGerarTexto(event) {
        event.preventDefault();
        this.dadosPix.recebedor = document.getElementById('nomeRecebedor').value.trim();
        this.dadosPix.chave = document.getElementById('chavePix').value.trim();

        this.fecharModal('modalPix');
        this.construirTemplateWhatsappTexto();
        this.abrirModal('modalTextoFinal');
    }

    construirTemplateWhatsappTexto() {
    // Usando template strings (crases) para pular linhas naturalmente de forma visual
    let t = `⚽ *DIVISÃO DO RACHA QUADRA* ⚽
📊 Horários: ${this.configHorarios.quantidade} | Jogadores Ativos: ${this.resultadosCalculados.length}
────────────

`;

    this.resultadosCalculados.forEach(item => {
        t += `👤 *${item.nome}*: R$ ${item.valorTotal.toFixed(2)}\nt`; // Aqui mantemos o += concatenando cada linha
    });
    
    // Pequeno ajuste para garantir que cada jogador pule a linha corretamente no laço
    let textoJogadores = '';
    this.resultadosCalculados.forEach(item => {
        textoJogadores += `👤 *${item.nome}*: R$ ${item.valorTotal.toFixed(2)}\n`;
    });

    // Montagem final limpa e visualmente idêntica ao que irá para o WhatsApp
    let textoFinal = `⚽ *DIVISÃO DO RACHA QUADRA*
📊 Horários: ${this.configHorarios.quantidade} | Jogadores: ${this.resultadosCalculados.length}
────────────

${textoJogadores}
────────────
💰 *Dados para Pagamento*
👤 Pagar para: ${this.dadosPix.recebedor}
🔑 PIX: ${this.dadosPix.chave}

_Powered By OLS Sistemas_`;

    // Alimenta a tag <pre> que renderizará exatamente com as quebras nativas
    document.getElementById('outputTextoWhatsapp').innerText = textoFinal;
}

    async copiarTextoWhatsapp() {
        const textoParaCopiar = document.getElementById('outputTextoWhatsapp').innerText;
        try {
            await navigator.clipboard.writeText(textoParaCopiar);
            const toast = document.getElementById('toastFeedback');
            toast.style.display = 'block';
            setTimeout(() => toast.style.display = 'none', 2500);
        } catch (e) {
            alert('Não foi possível copiar automaticamente. Copie selecionando o texto.');
        }
    }
}

// Inicializa a instância única global do sistema
const app = new RachaQuadraApp();