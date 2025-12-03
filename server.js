    const express = require('express');
    const sqlite3 = require('sqlite3').verbose();
    const app = express();
    const port = 3000;

    // Configura o servidor para aceitar JSON no corpo da requisição
    app.use(express.json());

    // Criação do banco de dados SQLite
    const db = new sqlite3.Database('./hospital.db', (err) => {
    if (err) {
        console.error("Erro ao abrir o banco de dados", err);
    } else {
        console.log("Banco de dados conectado!");
    }
    });

    // Criar a tabela de pacientes (se não existir)
    db.run(`CREATE TABLE IF NOT EXISTS patients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    age INTEGER NOT NULL,
    medical_record TEXT
    );`);

    // Rota para listar todos os pacientes
    app.get('/patients', (req, res) => {
    db.all('SELECT * FROM patients', (err, rows) => {
        if (err) {
        return res.status(500).json({ message: 'Erro ao buscar pacientes', error: err.message });
        }
        res.json(rows); // Retorna todos os pacientes
    });
    });

    // Rota para cadastrar um novo paciente
    app.post('/patients', (req, res) => {
    const { name, age, medical_record } = req.body;

    // Valida se os dados necessários foram passados
    if (!name || !age) {
        return res.status(400).json({ message: 'Nome e idade são obrigatórios!' });
    }

    // Inserir um novo paciente no banco de dados
    db.run('INSERT INTO patients (name, age, medical_record) VALUES (?, ?, ?)', [name, age, medical_record], function(err) {
        if (err) {
        return res.status(500).json({ message: 'Erro ao cadastrar paciente', error: err.message });
        }
        res.status(201).json({ message: 'Paciente cadastrado com sucesso', patient: { id: this.lastID, name, age, medical_record } });
    });
    });

    // Rota para obter um paciente específico
    app.get('/patients/:id', (req, res) => {
    const { id } = req.params;

    db.get('SELECT * FROM patients WHERE id = ?', [id], (err, row) => {
        if (err) {
        return res.status(500).json({ message: 'Erro ao buscar paciente', error: err.message });
        }

        if (!row) {
        return res.status(404).json({ message: 'Paciente não encontrado' });
        }

        res.json(row); // Retorna o paciente encontrado
    });
    });

    // Inicia o servidor
    app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
    });
