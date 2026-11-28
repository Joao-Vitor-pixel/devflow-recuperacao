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
            });
        }else {
            throw new Error(projetos.error || 'Erro ao carregar projetos');
         }

    } catch (error) {
        exibirMensagem(error.message, 'erro');
    }};

    document.addEventListener('DOMContentLoaded', carregarProjetos);

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const dadosProjeto = {
            codigo: inputCodigoProjeto.value.trim(),
            titulo: inputTituloProjeto.value.trim(),
            descricao: inputDescricao.value.trim(),
            orcamento: parseFloat(inputOrcamento.value),
            chave_acesso: inputChaveAcesso.value.trim()
        };
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(dadosProjeto)
        });

        const resultado = await response.json();
        if (!response.ok) {
            exibirMensagem(resultado.error || 'Erro ao salvar projeto', 'erro');
            return;
        }
        exibirMensagem('Projeto salvo com sucesso!', 'sucesso');
        form.reset();
        carregarProjetos();
        
    });