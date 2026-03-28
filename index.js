const express = require('express');
const app = express();
const produtosRoutes = require('./routes/produtos');

app.use(express.json());

// ↓ Usando rotas de um arquivo separado (routes/produtos.js)
app.use('/produtos', produtosRoutes);

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando com sucesso na porta http://localhost:${PORT}/produtos`);
});   // ↑ Abrindo o servidor diretamente na lista de produtos.