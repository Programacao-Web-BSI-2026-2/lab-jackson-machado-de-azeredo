import { ItemCompra, ControleOrcamento } from './models.js';
import { ComprasApi } from './api.js';
import { carregarItens, salvarItens } from './storage.js';

const api = new ComprasApi();
const orcamento = new ControleOrcamento(100);
let itens = [];

const inputNome = document.querySelector('#nome');
const inputPreco = document.querySelector('#preco');
const inputQuantidade = document.querySelector('#quantidade');
const inputCategoria = document.querySelector('#categoria');
const btnAdicionar = document.querySelector('#btn-adicionar');
const btnDesfazer = document.querySelector('#btn-desfazer');
const btnLimpar = document.querySelector('#btn-limpar');
const mensagemEl = document.querySelector('#mensagem');
const qtdItensEl = document.querySelector('#qtd-itens');
const totalEl = document.querySelector('#total');
const saldoEl = document.querySelector('#saldo');
const descontoEl = document.querySelector('#desconto');
const statusEl = document.querySelector('#status-orcamento');
const listaEl = document.querySelector('#lista');

function atualizarTela() {
    listaEl.textContent = '';

    for (const item of itens) {
        const li = document.createElement('li');
        li.textContent = item.formatarTexto();
        listaEl.appendChild(li);
    }

    const resumo = orcamento.calcularResumo(itens);
    qtdItensEl.textContent = String(resumo.quantidadeItens);
    totalEl.textContent = `R$ ${resumo.total.toFixed(2)}`;
    saldoEl.textContent = `R$ ${resumo.saldo.toFixed(2)}`;

    if (resumo.estourado) {
        statusEl.textContent = 'Orçamento estourado!';
        statusEl.classList.add('alerta');
    } else {
        statusEl.textContent = 'Dentro do orçamento';
        statusEl.classList.remove('alerta');
    }

    descontoEl.textContent =
        resumo.valorComDesconto === null
            ? ''
            : `Total com 10% de desconto: R$ ${resumo.valorComDesconto.toFixed(2)}`;
}

async function carregarLista() {
    mensagemEl.textContent = 'Carregando lista...';
    btnAdicionar.disabled = true;
    btnDesfazer.disabled = true;
    btnLimpar.disabled = true;

    try {
        const dados = await api.listar();
        itens = dados.map((dado) => new ItemCompra(dado));
        salvarItens(itens);
        atualizarTela();
        mensagemEl.textContent =
            itens.length === 0
                ? 'Nenhum item na lista.'
                : 'Lista carregada com sucesso.';
    } catch (erro) {
        itens = carregarItens().map((dado) => new ItemCompra(dado));
        atualizarTela();
        mensagemEl.textContent = erro.message.includes('HTTP ')
            ? `${erro.message}. Modo offline: exibindo dados salvos localmente.`
            : 'Modo offline: exibindo dados salvos localmente.';
    } finally {
        btnAdicionar.disabled = false;
        btnDesfazer.disabled = false;
        btnLimpar.disabled = false;
    }
}

btnAdicionar.addEventListener('click', async () => {
    const nome = inputNome.value.trim();
    const preco = Number(inputPreco.value);
    const quantidade = Number(inputQuantidade.value);
    const categoriaValor = inputCategoria.value.trim();

    if (
        nome === '' ||
        preco <= 0 ||
        !Number.isFinite(preco) ||
        quantidade < 1 ||
        !Number.isInteger(quantidade)
    ) {
        mensagemEl.textContent =
            'Informe nome válido, preço e quantidade maiores que zero (quantidade inteira).';
        return;
    }

    const payload = {
        nome,
        preco,
        quantidade,
        detalhes: categoriaValor ? { categoria: categoriaValor } : null,
    };

    mensagemEl.textContent = 'Salvando item...';
    btnAdicionar.disabled = true;

    try {
        const itemCriado = await api.criar(payload);
        itens = [...itens, new ItemCompra(itemCriado)];
        salvarItens(itens);
        atualizarTela();

        inputNome.value = '';
        inputPreco.value = '';
        inputQuantidade.value = '1';
        inputCategoria.value = '';
        inputNome.focus();
        mensagemEl.textContent = 'Item adicionado com sucesso.';
    } catch (erro) {
        mensagemEl.textContent = `Erro ao salvar item: ${erro.message}`;
    } finally {
        btnAdicionar.disabled = false;
    }
});

btnDesfazer.addEventListener('click', () => {
    if (itens.length === 0) {
        mensagemEl.textContent = 'Nenhum item na lista.';
        return;
    }

    itens = itens.slice(0, -1);
    salvarItens(itens);
    atualizarTela();
    mensagemEl.textContent =
        itens.length === 0 ? 'Nenhum item na lista.' : 'Último item removido.';
});

btnLimpar.addEventListener('click', () => {
    itens = [];
    salvarItens(itens);
    atualizarTela();
    mensagemEl.textContent = 'Nenhum item na lista.';
});

atualizarTela();
carregarLista();
