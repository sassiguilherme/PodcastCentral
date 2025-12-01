import sqlite3
import os

DATABASE = 'podcast_db.sqlite'

# Conecta e garante que as tabelas estão na estrutura correta
conn = sqlite3.connect(DATABASE)

# 1. Cria as tabelas se não existirem
conn.execute('''
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL
    );
''')
conn.execute('''
    CREATE TABLE IF NOT EXISTS episodes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        audio_url TEXT NOT NULL,
        user_id INTEGER,
        FOREIGN KEY (user_id) REFERENCES users (id)
    );
''')

# 2. CRIA O USUÁRIO PADRÃO (ID=1) se ele não existir
try:
    conn.execute("INSERT INTO users (id, username, password) VALUES (?, ?, ?)",
                 (1, 'admin_padrao', '12345'))
    print("Usuário padrão 'admin_padrao' criado (ID 1).")
except sqlite3.IntegrityError:
    # Se o ID 1 já existir, ignora
    print("Usuário padrão (ID 1) já existia.")

# 3. INSERE OS EPISÓDIOS (agora garantido que o user_id=1 existe)
conn.execute("INSERT INTO episodes (title, description, audio_url, user_id) VALUES (?, ?, ?, ?)",
             ('Exemplo 1: Ciência no Dia a Dia', 'Uma breve introdução aos conceitos de física.', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', 1))
conn.execute("INSERT INTO episodes (title, description, audio_url, user_id) VALUES (?, ?, ?, ?)",
             ('Exemplo 2: O Futuro da Tecnologia', 'Discussão sobre IA e Big Data na próxima década.', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', 1))
conn.execute("INSERT INTO episodes (title, description, audio_url, user_id) VALUES (?, ?, ?, ?)",
             ('Exemplo 3: Música Clássica', 'A beleza das sonatas de Mozart.', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', 1))

conn.commit()
conn.close()
print("Dados de exemplo inseridos com sucesso.")