const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/projetos', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM projetos');
    res.status(200).json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/projetos', async (req, res) => {
  const { codigo, titulo, descricao, orcamento, chave_acesso } = req.body;
  try {if (!codigo || !titulo || !descricao || orcamento === undefined || orcamento === '' || !chave_acesso) {
    return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
  }
  const [result] = await db.execute(
    'INSERT INTO projetos (codigo, titulo, descricao, orcamento, chave_acesso) VALUES (?, ?, ?, ?, ?)',
    [codigo, titulo, descricao, orcamento, chave_acesso]
  );
  res.status(201).json({ id: result.insertId, codigo, titulo, descricao, orcamento, chave_acesso });
} catch (error) {
   if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'Código do projeto já existe' });
  } 
  res.status(500).json({ error: error.message });
}
});

app.put('/projetos/:id', async (req, res) => {
  const { id } = req.params;
  const { codigo, titulo, descricao, orcamento, chave_acesso } = req.body;
    try {if (!codigo || !titulo || !descricao || orcamento === undefined || orcamento === '' || !chave_acesso) {
     return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
   }
   const [result] = await db.execute(
     'UPDATE projetos SET codigo = ?, titulo = ?, descricao = ?, orcamento = ?, chave_acesso = ? WHERE id = ?',
     [codigo, titulo, descricao, orcamento, chave_acesso, id]
   );
   if (result.affectedRows === 0) {
     return res.status(404).json({ error: 'Projeto não encontrado' });
   }
   res.status(200).json({ id, codigo, titulo, descricao, orcamento, chave_acesso });
 } catch (error) {
     if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'Código do projeto já existe' });
  }
   res.status(500).json({ error: error.message });
 }
});

app.delete('/projetos/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.execute('DELETE FROM projetos WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Projeto não encontrado' });
    }
    res.status(200).json({ message: 'Projeto excluído com sucesso' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});