const API_URL = 'http://localhost:3000/projetos';

const form = document.getElementById('form-projeto');
const inputId = document.getElementById('id-projeto');
const inputCodigoProjeto = document.getElementById('codigo');
const inputTituloProjeto = document.getElementById('titulo');
const inputDescricao = document.getElementById('descricao');
const inputOrcamento = document.getElementById('orcamento');
const inputChaveAcesso = document.getElementById('chave-acesso');

const btnSalvar = document.getElementById('btn-salvar');
const btnCancelar = document.getElementById('btn-cancelar');
const btnRevelarChave = document.getElementById('btn-revelar-chave');
const forcaChaveEl = document.getElementById('forca-chave');
const mensagem = document.getElementById('mensagem');
const tabelaProjetos = document.getElementById('tabela-projetos');
const btnTema = document.getElementById('btn-tema');

const contadorDescricaoEl = document.getElementById('contador-descricao');

const LimiteOrcamento = 5000;
const totalOrcamentoEl = document.getElementById('total-orcamento');
const saldoOrcamentoEl = document.getElementById('saldo-orcamento');
const alertaOrcamentoEl = document.getElementById('alerta-orcamento');

const seletorDuracaoPomodoro = document.getElementById('seletor-duracao-pomodoro');
const pomodoroDisplayEl = document.getElementById('pomodoro-display');
const pomodoroCiclosEl = document.getElementById('pomodoro-ciclos');
const btnPomodoroIniciar = document.getElementById('btn-iniciar');
const btnPomodoroPausar = document.getElementById('btn-pausar');
const btnPomodoroResetar = document.getElementById('btn-resetar');

const submitBtn = form ? form.querySelector('[type="submit"]') : btnSalvar;

const DURACAO_PADRAO_POMODORO = 25 * 60;
let projetosCarregados = [];
let antiSpamAtivo = false;
let duracaoConfigurada = DURACAO_PADRAO_POMODORO;
let tempoRestante = duracaoConfigurada;
let intervaloPomodoro = null;
let ciclosConcluidos = 0;

function exibirMensagem(texto, tipo) {
    mensagem.textContent = texto;
    mensagem.className = `mensagem ${tipo}`;

    setTimeout(() => {
        mensagem.className = 'mensagem';
        mensagem.textContent = '';
    }, 4000);
}

function atualizarResumoOrcamento(projetos) {
    const totalAlocado = (projetos || []).reduce((acc, projeto) => {
        const valor = parseFloat(projeto.orcamento);
        return acc + (Number.isNaN(valor) ? 0 : valor);
    }, 0);

    const saldoDisponivel = LimiteOrcamento - totalAlocado;

    if (totalOrcamentoEl) {
        totalOrcamentoEl.textContent = `R$ ${totalAlocado.toFixed(2).replace('.', ',')}`;
    }
    if (saldoOrcamentoEl) {
        saldoOrcamentoEl.textContent = `R$ ${saldoDisponivel.toFixed(2).replace('.', ',')}`;
    }

    if (alertaOrcamentoEl) {
        if (totalAlocado >= LimiteOrcamento * 0.8) {
            alertaOrcamentoEl.classList.add('visivel');
        } else {
            alertaOrcamentoEl.classList.remove('visivel');
        }
    }
}

function atualizarTextoBotaoTema() {
    if (!btnTema) return;
    const escuroAtivo = document.body.classList.contains('modo-escuro');
    btnTema.textContent = escuroAtivo ? 'Modo Claro' : 'Modo Escuro';
}

if (btnTema) {
    btnTema.addEventListener('click', () => {
        document.body.classList.toggle('modo-escuro');
        atualizarTextoBotaoTema();
    });
}

function atualizarContadorDescricao() {
    const tamanho = inputDescricao ? inputDescricao.value.length : 0;
    const restantes = Math.max(0, 140 - tamanho);

    if (contadorDescricaoEl) {
        contadorDescricaoEl.textContent = `${tamanho}/140 (${restantes} restantes)`;
    }

    if (submitBtn && !antiSpamAtivo) {
        submitBtn.disabled = tamanho === 0 || tamanho > 140;
    }
}

function esconderChave() {
    if (inputChaveAcesso) {
        inputChaveAcesso.type = 'password';
    }
}

function atualizarForcaChave() {
    if (!inputChaveAcesso || !forcaChaveEl) return;

    const tamanho = inputChaveAcesso.value.length;
    forcaChaveEl.classList.remove('fraca', 'media', 'forte');

    if (tamanho >= 12) {
        forcaChaveEl.textContent = 'Força: Forte';
        forcaChaveEl.classList.add('forte');
    } else if (tamanho >= 8) {
        forcaChaveEl.textContent = 'Força: Média';
        forcaChaveEl.classList.add('media');
    } else if (tamanho >= 4) {
        forcaChaveEl.textContent = 'Força: Fraca';
        forcaChaveEl.classList.add('fraca');
    } else {
        forcaChaveEl.textContent = 'Força: —';
    }
}

function formatarTempo(segundos) {
    const minutos = Math.floor(segundos / 60);
    const segs = segundos % 60;
    return `${String(minutos).padStart(2, '0')}:${String(segs).padStart(2, '0')}`;
}

function atualizarDisplayPomodoro() {
    if (pomodoroDisplayEl) {
        pomodoroDisplayEl.textContent = formatarTempo(tempoRestante);
    }
    if (pomodoroCiclosEl) {
        pomodoroCiclosEl.textContent = `Ciclos concluídos: ${ciclosConcluidos}`;
    }
}

function pararIntervaloPomodoro() {
    if (intervaloPomodoro !== null) {
        clearInterval(intervaloPomodoro);
        intervaloPomodoro = null;
    }
}

function aplicarDuracaoSelecionada() {
    const segundos = seletorDuracaoPomodoro ? parseInt(seletorDuracaoPomodoro.value, 10) : DURACAO_PADRAO_POMODORO;
    duracaoConfigurada = Number.isNaN(segundos) || segundos <= 0 ? DURACAO_PADRAO_POMODORO : segundos;
    pararIntervaloPomodoro();
    tempoRestante = duracaoConfigurada;
    atualizarDisplayPomodoro();
}

function iniciarPomodoro() {
    if (intervaloPomodoro !== null) return;

    if (tempoRestante <= 0) {
        tempoRestante = duracaoConfigurada;
        atualizarDisplayPomodoro();
    }

    intervaloPomodoro = setInterval(() => {
        if (tempoRestante > 0) {
            tempoRestante -= 1;
            atualizarDisplayPomodoro();
        }

        if (tempoRestante <= 0) {
            pararIntervaloPomodoro();
            ciclosConcluidos += 1;
            atualizarDisplayPomodoro();
            exibirMensagem('Ciclo Pomodoro concluído! Faça uma pausa.', 'sucesso');
        }
    }, 1000);
}

function pausarPomodoro() {
    pararIntervaloPomodoro();
}

function resetarPomodoro() {
    pararIntervaloPomodoro();
    tempoRestante = duracaoConfigurada;
    atualizarDisplayPomodoro();
}

if (seletorDuracaoPomodoro) {
    seletorDuracaoPomodoro.addEventListener('change', aplicarDuracaoSelecionada);
}
if (btnPomodoroIniciar) {
    btnPomodoroIniciar.addEventListener('click', iniciarPomodoro);
}
if (btnPomodoroPausar) {
    btnPomodoroPausar.addEventListener('click', pausarPomodoro);
}
if (btnPomodoroResetar) {
    btnPomodoroResetar.addEventListener('click', resetarPomodoro);
}

if (btnRevelarChave && inputChaveAcesso) {
    btnRevelarChave.addEventListener('mousedown', () => {
        inputChaveAcesso.type = 'text';
    });
    btnRevelarChave.addEventListener('mouseup', esconderChave);
    btnRevelarChave.addEventListener('mouseleave', esconderChave);
}

if (inputChaveAcesso) {
    inputChaveAcesso.addEventListener('input', atualizarForcaChave);
}

if (inputDescricao) {
    inputDescricao.addEventListener('input', atualizarContadorDescricao);
}

async function carregarProjetos() {
    try {
        const response = await fetch(API_URL);
        const projetos = await response.json();
        if (response.ok) {
            projetosCarregados = projetos;
            atualizarResumoOrcamento(projetos);
            tabelaProjetos.innerHTML = '';
            projetos.forEach(projeto => {
                const row = tabelaProjetos.insertRow();
                row.insertCell(0).textContent = projeto.codigo;
                row.insertCell(1).textContent = projeto.titulo;
                row.insertCell(2).textContent = projeto.descricao;
                row.insertCell(3).textContent = projeto.orcamento;
                row.insertCell(4).textContent = projeto.chave_acesso;
                row.insertCell(5).innerHTML = `<button class="btn-editar" data-id="${projeto.id}">Editar</button>
                <button class="btn-excluir" data-id="${projeto.id}">Excluir</button>`;
                row.querySelector('.btn-editar').addEventListener('click', () => editarProjeto(projeto));
                row.querySelector('.btn-excluir').addEventListener('click', () => excluirProjeto(projeto.id));
            });
        } else {
            throw new Error(projetos.error || 'Erro ao carregar projetos');
        }
    } catch (error) {
        exibirMensagem(error.message, 'erro');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    atualizarContadorDescricao();
    atualizarForcaChave();
    atualizarTextoBotaoTema();
    if (seletorDuracaoPomodoro) {
        const segundos = parseInt(seletorDuracaoPomodoro.value, 10);
        if (!Number.isNaN(segundos) && segundos > 0) {
            duracaoConfigurada = segundos;
            tempoRestante = segundos;
        }
    }
    atualizarDisplayPomodoro();
    carregarProjetos();
});

form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const id = inputId.value.trim();
    const orcamentoNum = parseFloat(inputOrcamento.value);

    const dadosProjeto = {
        codigo: inputCodigoProjeto.value.trim(),
        titulo: inputTituloProjeto.value.trim(),
        descricao: inputDescricao.value.trim(),
        orcamento: Number.isNaN(orcamentoNum) ? null : orcamentoNum,
        chave_acesso: inputChaveAcesso.value.trim()
    };

    if (!dadosProjeto.codigo || !dadosProjeto.titulo) {
        exibirMensagem('Preencha código e título do projeto.', 'erro');
        return;
    }

    if (dadosProjeto.descricao.length === 0 || dadosProjeto.descricao.length > 140) {
        exibirMensagem('A descrição deve ter entre 1 e 140 caracteres.', 'erro');
        return;
    }

    if (
        dadosProjeto.orcamento === null ||
        Number.isNaN(dadosProjeto.orcamento) ||
        dadosProjeto.orcamento <= 0
    ) {
        exibirMensagem('Informe um orçamento maior que zero.', 'erro');
        return;
    }

    const totalOutrosProjetos = projetosCarregados.reduce((acc, p) => {
        if (id && String(p.id) === String(id)) return acc;
        const valor = parseFloat(p.orcamento);
        return acc + (Number.isNaN(valor) ? 0 : valor);
    }, 0);

    const saldoDisponivelParaProjeto = LimiteOrcamento - totalOutrosProjetos;

    if (dadosProjeto.orcamento > saldoDisponivelParaProjeto) {
        exibirMensagem('O orçamento excede o saldo disponível.', 'erro');
        return;
    }

    const metodo = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL}/${id}` : API_URL;

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Salvando...';
    }

    let AntiSpam = false;

    try {
        const response = await fetch(url, {
            method: metodo,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(dadosProjeto)
        });

        let resultado = {};
        try {
            resultado = await response.json();
        } catch {
            resultado = {};
        }

        if (!response.ok) {
            exibirMensagem(resultado.error || 'Erro ao salvar projeto', 'erro');
            return;
        }

        exibirMensagem(id ? 'Projeto atualizado com sucesso!' : 'Projeto salvo com sucesso!', 'sucesso');

        resetForm();
        await carregarProjetos();

        AntiSpam = true;
        antiSpamAtivo = true;
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Aguarde 3s...';
        }
        setTimeout(() => {
            antiSpamAtivo = false;
            if (submitBtn) {
                submitBtn.textContent = inputId.value.trim() ? 'Atualizar' : 'Salvar';
            }
            atualizarContadorDescricao();
        }, 3000);
    } catch (err) {
        console.error('Erro na requisição:', err);
        exibirMensagem('Erro de conexão ao salvar projeto.', 'erro');
    } finally {
        if (!AntiSpam && submitBtn) {
            submitBtn.textContent = id ? 'Atualizar' : 'Salvar';
            atualizarContadorDescricao();
        }
    }
});

function resetForm() {
    form.reset();
    inputId.value = '';
    if (submitBtn) {
        submitBtn.textContent = 'Salvar';
    }
    if (btnCancelar) {
        btnCancelar.style.display = 'none';
    }
    esconderChave();
    atualizarContadorDescricao();
    atualizarForcaChave();
}

if (btnCancelar) {
    btnCancelar.addEventListener('click', resetForm);
}

function editarProjeto(projeto) {
    inputId.value = projeto.id;
    inputCodigoProjeto.value = projeto.codigo;
    inputTituloProjeto.value = projeto.titulo;
    inputDescricao.value = projeto.descricao;
    inputOrcamento.value = projeto.orcamento;
    inputChaveAcesso.value = projeto.chave_acesso;

    if (submitBtn) {
        submitBtn.textContent = 'Atualizar';
    }

    if (btnCancelar) {
        btnCancelar.style.display = 'inline-block';
    }

    esconderChave();
    atualizarContadorDescricao();
    atualizarForcaChave();
    inputTituloProjeto.focus();
}

async function excluirProjeto(id) {
    if (!confirm('Tem certeza que deseja excluir este projeto?')) {
        return;
    }
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        let resultado = {};
        try {
            resultado = await response.json();
        } catch {
            resultado = {};
        }
        if (!response.ok) {
            exibirMensagem(resultado.error || 'Erro ao excluir projeto', 'erro');
            return;
        }
        exibirMensagem('Projeto excluído com sucesso!', 'sucesso');
        await carregarProjetos();
    } catch (err) {
        console.error('Erro ao excluir projeto:', err);
        exibirMensagem('Erro de conexão ao excluir projeto.', 'erro');
    }
}