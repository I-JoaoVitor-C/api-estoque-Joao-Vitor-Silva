const express = require('express');
const router = express.Router();
const fs = require('fs');
const caminho_de_dados = './data/produtos.json';   // ← Definindo o caminho para chegar no produtos.json.


function lerArquivo() {   // ← Função para ler todo o arquivo produtos.json.
    const dados = fs.readFileSync(caminho_de_dados, 'utf-8');
    return JSON.parse(dados);   // ← O JSON.parse converte string em objeto ou array js.
};

// ——————————ROTA—PARA—LISTAR—TODOS—OS—PRODUTOS—(GET)——————————
router.get('/', (req, res) => {
    try {
        const produtos = lerArquivo();
        res.json(produtos);
    } catch (erro) {   // ← catch (erro) vai pegar qualquer erro, sendo confirmado verdadeiro, para o try.
        res.status(500).json({ mensagem: "Erro ao ler os dados." });   // ← Mostra o código 500 (genérico) se o catch for confirmado verdadeiro.
    }
});

// ——————————ROTA—PARA—CADASTRAR—PRODUTOS—(POST)———————————————
router.post('/', (req, res) => {
    try {
        const { nome, preco, descricao, quantidade, categoria } = req.body;

        // ↓ Verificando a entrada, pois, nome e preço são obrigatórios.
        if (!nome || preco === undefined) {   // ← "!" expressa oposto, nulo ou indefinido. "||" expressa "ou". "===" expressa igualdade de tipo de dado e de valor de entrada.
            return res.status(400).json({ mensagem: "Nome e preço são campos obrigatórios." });
        }

        // ↓ Verificando a entrada, pois, preço deve ser maior que 0 (não somos ONG para fazer doação)
        if (typeof preco !== 'number' || preco <= 0) {   // ← "!==" expressa desigualdade de tipo de dado e de valor de entrada.
            return res.status(400).json({ mensagem: "O preço deve ser um número maior que zero." });
        }

        // ↓ Verificando a entrada, pois, quantidade deve ser inteiro e maior ou igual a zero (já que não existe meia unidade de algo ou quantidade negativa)
        if (quantidade !== undefined && (!Number.isInteger(quantidade) || quantidade < 0)) {   // ← "&&" expressa "e".
            return res.status(400).json({ mensagem: "A quantidade deve ser um número inteiro maior ou igual a zero." });
        }

        const produtos = lerArquivo();

        // ↓ Criando objeto (id automaticamente gerado)
        const novoProduto = {
            id: Date.now(),   // ← Date.now() serve para registrar o id com o momento em ms que o produto foi gerado (para garantir que seja único).
            nome,   // ← Importante lembrar, quando o nome da propriedade e da variavel for a mesma, não precisa repetir.
            preco,
            descricao: descricao || "",
            quantidade: quantidade || 0,   // ← Os "ous" foram usados para definir uma registro padrão caso o usuário não entre com algo.
            categoria: categoria || "Geral"
        };

        produtos.push(novoProduto);   // ← Vai adicionar o que foi entrado ao final do arquivo json.
        fs.writeFileSync(caminho_de_dados, JSON.stringify(produtos, null, 2));   // ← Aqui serve para salvar o que foi feito.

        res.status(201).json(novoProduto);   // ← Código 201 quer dizer que deu tudo certo, está ok.
    } catch (erro) {
        res.status(500).json({ mensagem: "Erro ao salvar o produto." });
    }
});

// ——————————ROTA—PARA—BUSCAR—PRODUTOS—POR—ID—(GET)—————————————
router.get('/:id', (req, res) => {
    try {
        const produtos = lerArquivo();
        const produto = produtos.find(produto_atual => produto_atual.id == req.params.id);   // ← produto é onde será armazenado o resultado do produtos.find.
                                                                                             // Isso vai percorrer a lista inteira e se encontrar o id que vc digitou na URL do Thunder, ele vai salvar, se não, ele vai retornar como indefinido.


        if (!produto) {   // ← Se o produto for indefinido, vai retornar que o produto não foi encontrado.
            return res.status(404).json({ mensagem: "Produto não encontrado." });
        }

        res.json(produto);  // ← Se o produto foi encontrado, vai retornar ele.
    } catch (erro) {
        res.status(500).json({ mensagem: "Erro ao buscar o produto." });
    }
});

// ——————————ROTA—PARA—ATUALIZAR—PRODUTOS—(PUT)———————————————
router.put('/:id', (req, res) => {
    try {
        const { id } = req.params;
        const { nome, preco, descricao, quantidade, categoria } = req.body;
        
        const produtos = lerArquivo(); 

        const index = produtos.findIndex(produto_atual => produto_atual.id == id);

        if (index === -1) {   // ← Diferente do python, o -1 não retorna o último item da lista, aqui se trata de um valor impossível, que não foi encontrado.
            return res.status(404).json({ mensagem: "Produto não encontrado." });
        }

        // ↓ Atualiza o objeto na posição que ele foi encontrado.
        produtos[index] = {
            ...produtos[index], // ← O "..." mantém o que já existia e traz para nós aqui, serve muito bem para não complicar com o id.
            nome,   // ← js permite escrever por cima, ou seja, quem for o mais novo vai ter maior prioridade.
            preco,   // ← Exemplo: preço antigo era 10, agora você põe 20. O que vai ficar será o 20.
            descricao,
            quantidade,
            categoria
        };

        // ↓ Aqui se salva as alterações.
        fs.writeFileSync('./data/produtos.json', JSON.stringify(produtos, null, 2));

        res.json(produtos[index]);

    } catch (error) {
        // ↓ Isso daqui vai mostrar o erro detalhado, coloquei aqui pois era onde estava dando muito erro 😥
        console.error("Erro detalhado:", error); 
        res.status(500).json({ mensagem: "Erro ao atualizar o produto." });
    }
});

// ——————————ROTA—PARA—EXCLUIR—PRODUTOS—(DELETE)———————————————
router.delete('/:id', (req, res) => {
    try {
        let produtos = lerArquivo();
        const index = produtos.findIndex(produto_atual => produto_atual.id == req.params.id); // ← Já explicado anteriormente.

        if (index === -1) {   // ← Já explicado anteriormente.
            return res.status(404).json({ mensagem: "Produto não encontrado para exclusão." });
        }

        produtos.splice(index, 1);   // ← O splice serve para modificar a lista original, ali se diz: pegue o item pelo id tal e apague apenas 1 item a partir dele (ou seja, ele mesmo).
        fs.writeFileSync(caminho_de_dados, JSON.stringify(produtos, null, 2));

        res.json({ mensagem: "Produto removido com sucesso!" });
    } catch (erro) {
        res.status(500).json({ mensagem: "Erro ao excluir o produto." });
    }
});

module.exports = router;   // ← Exporta para que outros arquivos (nesse caso só o index.js) possam utilizar dele.