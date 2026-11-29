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
const mensagem = document.getElementById('mensagem');
const tabelaProjetos = document.getElementById('tabela-projetos');

function exibirMensagem(texto, tipo) {
    mensagem.textContent = texto;
    mensagem.className = `mensagem ${tipo}`;

    setTimeout(() => {
        mensagem.className = 'mensagem';
        mensagem.textContent = '';
    }, 4000);
}

async function carregarProjetos() {
    try {
        const response = await fetch(API_URL);
        const projetos = await response.json();
        if (response.ok) {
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
                row.querySelector('.btn-editar').addEventListener('click',  () => editarProjeto(projeto));
                row.querySelector('.btn-excluir').addEventListener('click', () => excluirProjeto(projeto.id));
            });
        }else {
            throw new Error(projetos.error || 'Erro ao carregar projetos');
         }

    } catch (error) {
        exibirMensagem(error.message, 'erro');
    }};

    document.addEventListener('DOMContentLoaded', carregarProjetos);

const submitBtn = form.querySelector('[type="submit"]');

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
    
    const metodo = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL}/${id}` : API_URL;
    

    if (submitBtn){ 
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
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Aguarde 3s...';
        }
        setTimeout(() => {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = inputId.value.trim() ? 'Atualizar' : 'Salvar';
            }
        }, 3000);


    } catch (err) {
        console.error('Erro na requisição:', err);
        exibirMensagem('Erro de conexão ao salvar projeto.', 'erro');
    } finally {
        if (!AntiSpam && submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = id ? 'Atualizar' : 'Salvar';
        }
    }
});

function resetForm() {
    form.reset();
    inputId.value = '';
    submitBtn.textContent = 'Salvar';
    if (btnCancelar){ 
        btnCancelar.style.display = 'none';
    }
}if (btnCancelar) {
    btnCancelar.addEventListener('click', resetForm);
       
    };

function editarProjeto(projeto) {
    inputId.value = projeto.id;
    inputCodigoProjeto.value = projeto.codigo;
    inputTituloProjeto.value = projeto.titulo;
    inputDescricao.value = projeto.descricao;
    inputOrcamento.value = projeto.orcamento;
    inputChaveAcesso.value = projeto.chave_acesso;

    if(submitBtn){
        submitBtn.textContent = 'Atualizar';
    }

    if (btnCancelar) {
        btnCancelar.style.display = 'inline-block';
    } 

    inputTituloProjeto.focus();
}

async function excluirProjeto(id) {
    if (!confirm('Tem certeza que deseja excluir este projeto?'))
        return;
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
