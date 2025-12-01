// admin.js
const API_BASE = 'http://127.0.0.1:8080';

const authForm = document.getElementById('auth-form');
const episodeForm = document.getElementById('episode-form');
const messageElement = document.getElementById('message');
const episodeMessageElement = document.getElementById('episode-message');
const currentUserStatus = document.getElementById('current-user-status');
const userDetails = document.getElementById('user-details');
const currentUsername = document.getElementById('current-username');
const currentUserId = document.getElementById('current-user-id');
const episodeTab = document.getElementById('episode-tab');
const logoutBtn = document.getElementById('logout-btn');

// Elementos para Edição
const editEpisodeModal = document.getElementById('edit-episode-modal');
const editEpisodeForm = document.getElementById('edit-episode-form');
const closeBtn = document.querySelector('.close-btn');
const editMessageElement = document.getElementById('edit-message');


// Função para atualizar o status do usuário
function updateAuthStatus() {
    const userId = localStorage.getItem('user_id');
    const username = localStorage.getItem('username');

    if (userId) {
        currentUserStatus.textContent = 'CONECTADO';
        currentUserStatus.style.color = 'green';
        currentUsername.textContent = username;
        currentUserId.textContent = userId;
        userDetails.classList.remove('hidden');
        episodeTab.classList.remove('hidden'); 
        
        // CORREÇÃO: Não esconde o formulário de login/cadastro, mas reseta.
        authForm.style.display = 'block'; 
    } else {
        currentUserStatus.textContent = 'DESCONECTADO';
        currentUserStatus.style.color = 'red';
        userDetails.classList.add('hidden');
        episodeTab.classList.add('hidden'); 
        authForm.style.display = 'block'; 
    }
}

// Função para Logout
function handleLogout() {
    localStorage.removeItem('user_id');
    localStorage.removeItem('username');
    alert('Desconectado com sucesso!');
    updateAuthStatus(); 
}

// Função que checa se viemos do index.html para abrir o modal de Edição
function checkEditRedirection() {
    const editData = localStorage.getItem('edit_episode_data');
    if (editData) {
        try {
            const episode = JSON.parse(editData);
            
            document.getElementById('edit-id').value = episode.id;
            document.getElementById('editing-episode-id').textContent = episode.id;
            document.getElementById('edit-title').value = episode.title;
            document.getElementById('edit-description').value = episode.description;
            document.getElementById('edit-audio_url').value = episode.audio_url;

            editEpisodeModal.classList.remove('hidden');
            localStorage.removeItem('edit_episode_data'); 
        } catch (e) {
            console.error('Falha ao processar dados de edição:', e);
            localStorage.removeItem('edit_episode_data'); 
        }
    }
}


// 1. Lógica para Cadastro/Login (AJUSTADA)
authForm.addEventListener('submit', async (e) => {
    e.preventDefault(); 
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    messageElement.textContent = 'Processando...';
    messageElement.style.color = 'gray';

    try {
        const response = await fetch(`${API_BASE}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();
        
        if (response.status === 201) { // Sucesso no Registro
            messageElement.textContent = `Usuário \"${data.username}\" registrado com sucesso! Agora, insira a mesma senha e clique novamente para fazer o login.`;
            messageElement.style.color = 'green';
            // NÃO CHAMA updateAuthStatus, apenas informa o sucesso e espera o login
            
        } else if (response.status === 200) { // Sucesso no Login
             // SALVA DADOS NO LOCAL STORAGE E ATUALIZA O STATUS DA PÁGINA
             localStorage.setItem('user_id', data.user_id); 
             localStorage.setItem('username', data.username);
             messageElement.textContent = `Login realizado com sucesso! Bem-vindo(a), ${data.username}.`;
             messageElement.style.color = 'green';
             authForm.reset();
             updateAuthStatus(); 
             
        } else {
            messageElement.textContent = `Erro: ${data.message || 'Falha desconhecida.'}`;
            messageElement.style.color = 'red';
        }

    } catch (error) {
        messageElement.textContent = 'ERRO DE CONEXÃO: Verifique se o Flask está ativo.';
        messageElement.style.color = 'red';
    }
});

// 2. Lógica para Cadastro de Episódio
episodeForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const userId = localStorage.getItem('user_id');

    if (!userId) {
        episodeMessageElement.textContent = 'ERRO: Usuário não conectado. Faça login para cadastrar.';
        episodeMessageElement.style.color = 'red';
        return;
    }

    const episodeData = {
        title: document.getElementById('title').value,
        description: document.getElementById('description').value,
        audio_url: document.getElementById('audio_url').value, 
        user_id: userId 
    };

    episodeMessageElement.textContent = 'Salvando episódio...';
    episodeMessageElement.style.color = 'gray';

    try {
        const response = await fetch(`${API_BASE}/api/episodes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(episodeData)
        });

        const data = await response.json();

        if (response.ok) {
            episodeMessageElement.textContent = `Episódio \"${episodeData.title}\" criado com sucesso!`;
            episodeMessageElement.style.color = 'green';
            episodeForm.reset(); 
            
            setTimeout(() => {
                episodeMessageElement.textContent = ''; 
                window.location.href = 'index.html'; 
            }, 1000);

        } else {
            episodeMessageElement.textContent = `Erro ao salvar: ${data.message || 'Falha desconhecida'}`;
            episodeMessageElement.style.color = 'red';
        }

    } catch (error) {
        episodeMessageElement.textContent = 'ERRO DE CONEXÃO: Falha ao enviar para o Flask.';
        episodeMessageElement.style.color = 'red';
    }
});

// 3. Lógica para Edição de Episódio (PUT)
editEpisodeForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const episodeId = document.getElementById('edit-id').value;
    
    editMessageElement.textContent = 'Atualizando episódio...';
    editMessageElement.style.color = 'gray';

    const updatedData = {
        title: document.getElementById('edit-title').value,
        description: document.getElementById('edit-description').value,
        audio_url: document.getElementById('edit-audio_url').value, 
    };

    try {
        const response = await fetch(`${API_BASE}/api/episodes/${episodeId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedData)
        });

        const data = await response.json();

        if (response.ok) {
            editMessageElement.textContent = `Episódio ${episodeId} atualizado com sucesso!`;
            editMessageElement.style.color = 'green';
            
            setTimeout(() => {
                editEpisodeModal.classList.add('hidden');
                editMessageElement.textContent = '';
                window.location.href = 'index.html'; 
            }, 1000);
            
        } else {
            editMessageElement.textContent = `Erro ao atualizar: ${data.message || 'Falha desconhecida'}`;
            editMessageElement.style.color = 'red';
        }

    } catch (error) {
        editMessageElement.textContent = 'ERRO DE CONEXÃO: Falha ao enviar atualização para o Flask.';
        editMessageElement.style.color = 'red';
    }
});

// Listener para o botão de Logout
if (logoutBtn) {
    logoutBtn.addEventListener('click', handleLogout);
}

// Fechar modal ao clicar no 'x'
if (closeBtn) {
    closeBtn.onclick = function() {
        editEpisodeModal.classList.add('hidden');
    }
}

// Fechar modal ao clicar fora dele
window.onclick = function(event) {
    if (event.target == editEpisodeModal) {
        editEpisodeModal.classList.add('hidden');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    updateAuthStatus();
    checkEditRedirection(); 
});