import sqlite3
import os
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS

# --- CONFIGURAÇÃO ---
app = Flask(__name__)
CORS(app) 

DATABASE = 'podcast_db.sqlite'
STATIC_DIR = os.path.dirname(os.path.abspath(__file__))

# --- FUNÇÕES DE BANCO DE DADOS ---
def get_db_connection():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def create_table():
    conn = get_db_connection()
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
    conn.commit()
    conn.close()

create_table()


# --- ROTAS DA API (BACK-END) ---

# Rota 1: Registro e Login (Melhorada)
@app.route('/api/auth/register', methods=['POST'])
def register_or_login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    if not username or not password:
        return jsonify({'message': 'Nome de usuário e senha são obrigatórios'}), 400
    
    conn = get_db_connection()
    try:
        # Tenta Registrar
        cursor = conn.execute('INSERT INTO users (username, password) VALUES (?, ?)', (username, password))
        conn.commit()
        user_id = cursor.lastrowid
        # Retorna 201 (Created) para registro bem-sucedido
        return jsonify({'message': 'Usuário registrado com sucesso', 'user_id': user_id, 'username': username}), 201
    except sqlite3.IntegrityError:
        # Se falhou, o usuário já existe. Tenta fazer o Login.
        user = conn.execute('SELECT id FROM users WHERE username = ? AND password = ?', (username, password)).fetchone()
        if user:
            # Retorna 200 (OK) para login bem-sucedido
            return jsonify({'message': 'Login realizado com sucesso', 'user_id': user['id'], 'username': username}), 200
        else:
             return jsonify({'message': 'Nome de usuário já existe, e a senha está incorreta'}), 401
    finally:
        conn.close()

# Rota 2: Criação de Episódio (POST)
@app.route('/api/episodes', methods=['POST'])
def create_episode():
    data = request.get_json()
    title = data.get('title')
    description = data.get('description')
    audio_url = data.get('audio_url')
    user_id = data.get('user_id')
    
    # Validação simples
    if not title or not audio_url or not user_id:
        return jsonify({'message': 'Título, URL e User ID são obrigatórios'}), 400
    
    conn = get_db_connection()
    try:
        # Garante que o user_id existe antes de inserir
        user = conn.execute('SELECT id FROM users WHERE id = ?', (user_id,)).fetchone()
        if not user:
            return jsonify({'message': 'User ID inválido. Faça login novamente.'}), 401
            
        conn.execute('INSERT INTO episodes (title, description, audio_url, user_id) VALUES (?, ?, ?, ?)',
                     (title, description, audio_url, user_id))
        conn.commit()
        return jsonify({'message': 'Episódio criado com sucesso'}), 201
    except Exception as e:
        return jsonify({'message': f'Erro ao criar episódio: {e}'}), 500
    finally:
        conn.close()

# Rota 3: Listar Episódios (GET)
@app.route('/api/episodes', methods=['GET'])
def list_episodes():
    conn = get_db_connection()
    # Retorna o nome do usuário (author_username) junto com os dados do episódio (JOIN)
    episodes = conn.execute('''
        SELECT 
            e.id, e.title, e.description, e.audio_url, 
            u.username AS author_username, e.user_id 
        FROM episodes e 
        JOIN users u ON e.user_id = u.id
        ORDER BY e.id DESC
    ''').fetchall()
    conn.close()
    episodes_list = [dict(row) for row in episodes]
    return jsonify(episodes_list), 200

# Rota 4: Deletar Episódio (DELETE)
@app.route('/api/episodes/<int:episode_id>', methods=['DELETE'])
def delete_episode(episode_id):
    conn = get_db_connection()
    cursor = conn.execute('SELECT * FROM episodes WHERE id = ?', (episode_id,))
    if cursor.fetchone() is None:
        conn.close()
        return jsonify({'message': 'Episódio não encontrado'}), 404
    
    conn.execute('DELETE FROM episodes WHERE id = ?', (episode_id,))
    conn.commit()
    conn.close()
    return jsonify({'message': f'Episódio {episode_id} deletado com sucesso'}), 200

# Rota 5: Editar Episódio (PUT)
@app.route('/api/episodes/<int:episode_id>', methods=['PUT'])
def edit_episode(episode_id):
    data = request.get_json()
    title = data.get('title')
    description = data.get('description')
    audio_url = data.get('audio_url')

    if not title or not audio_url:
        return jsonify({'message': 'Título e URL do áudio são obrigatórios'}), 400
    
    conn = get_db_connection()
    try:
        cursor = conn.execute('''
            UPDATE episodes 
            SET title = ?, description = ?, audio_url = ?
            WHERE id = ?
        ''', (title, description, audio_url, episode_id))
        conn.commit()
        
        if cursor.rowcount == 0:
            return jsonify({'message': 'Episódio não encontrado para edição'}), 404
            
        return jsonify({'message': f'Episódio {episode_id} atualizado com sucesso'}), 200
    except Exception as e:
        return jsonify({'message': f'Erro ao editar episódio: {e}'}), 500
    finally:
        conn.close()


# --- ROTAS PARA SERVIR O FRONT-END (HTML, JS, CSS) ---

@app.route('/', defaults={'filename': 'index.html'})
@app.route('/<path:filename>')
def serve_static(filename):
    full_path = os.path.join(STATIC_DIR, filename)
    if os.path.exists(full_path):
        return send_file(full_path)

    return jsonify({'message': 'Arquivo não encontrado'}), 404

if __name__ == '__main__':
    # EXECUTAR NA PORTA 8080 com IP 127.0.0.1
    app.run(host='127.0.0.1', port=8080, debug=True)