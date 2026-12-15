const CHAVE_STORAGE = 'lista_compras_itens';

export function carregarItens() {
    try {
        const dadosSalvos = localStorage.getItem(CHAVE_STORAGE);

        if (!dadosSalvos) {
            return [];
        }

        const dados = JSON.parse(dadosSalvos);
        return Array.isArray(dados) ? dados : [];
    } catch (erro) {
        console.error('Erro ao carregar o cache local:', erro);
        return [];
    }
}

export function salvarItens(itens) {
    try {
        localStorage.setItem(CHAVE_STORAGE, JSON.stringify(itens));
    } catch (erro) {
        console.error('Erro ao salvar o cache local:', erro);
    }
}
