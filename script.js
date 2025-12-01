// script.js
const API_URL_BASE = 'http://127.0.0.1:8080'; // URL FIXA E CORRETA

document.addEventListener('DOMContentLoaded', () => {
    fetchAndDisplayEpisodes();
});

// Abre o modal de edição na página admin.html (Função nova)
function openEditModal(episode) {
    // Redireciona para a página admin, passando os dados do episódio via localStorage
    // Isso é necessário porque o modal está no admin.html
    localStorage.setItem('edit_episode_data', JSON.stringify(episode));
    window.location.href = 'admin.html'; 
}

async function fetchAndDisplayEpisodes() {
    const episodesContainer = document.getElementById('episodes-list'); 
    episodesContainer.innerHTML = '<h2>Carregando Episódios...</h2>';

    try {
        const response = await fetch(`${API_URL_BASE}/api/episodes`);
        
        if (!response.ok) {
            throw new Error(`Erro HTTP! Status: ${response.status}`);
        }
        
        const episodes = await response.json();

        episodesContainer.innerHTML = ''; 
        
        if (episodes.length === 0) {
            episodesContainer.innerHTML = '<p>Nenhum episódio cadastrado ainda. Use a Área Administrativa!</p>';
            return;
        }

        episodes.forEach(episode => {
            const card = createEpisodeCard(episode);
            episodesContainer.appendChild(card);
        });

    } catch (error) {
        episodesContainer.innerHTML = `<p style="color: red;">[ERRO LOCAL] Falha na conexão com a API. Verifique se o servidor Flask está ativo em http://127.0.0.1:8080.</p>`;
    }
}

function createEpisodeCard(episode) {
    const card = document.createElement('div');
    card.className = 'episode-card';
    
    // Adiciona o username do autor
    const authorHtml = episode.author_username 
        ? `<p class="author">Publicado por: <strong>${episode.author_username}</strong></p>` 
        : '';

    card.innerHTML = `
        <h3>${episode.title}</h3>
        ${authorHtml}
        <p>${episode.description || 'Nenhuma descrição fornecida.'}</p>
        <audio controls>
            <source src="${episode.audio_url}" type="audio/mp3">
            Seu navegador não suporta o elemento de áudio.
        </audio>
        <div class="card-actions">
             <button class="edit-btn" data-id="${episode.id}">Editar</button>
             <button class="delete-btn" data-id="${episode.id}">Excluir</button>
        </div>
    `;
    
    // Lógica de Exclusão (Mantida)
    card.querySelector('.delete-btn').addEventListener('click', async (e) => {
        const episodeId = e.target.getAttribute('data-id');
        if (confirm(`Tem certeza que deseja deletar o episódio ${episode.title}?`)) {
            try {
                const deleteUrl = `${API_URL_BASE}/api/episodes/${episodeId}`;
                
                const response = await fetch(deleteUrl, {
                    method: 'DELETE',
                });
                
                if (response.ok) {
                    alert('Episódio deletado com sucesso!');
                    fetchAndDisplayEpisodes(); 
                } else {
                    const data = await response.json();
                    alert(`Erro ao deletar: ${data.message || 'Falha na exclusão'}`);
                }
            } catch (error) {
                alert('Erro de conexão ao tentar deletar o episódio.');
            }
        }
    });

    // Lógica de Edição (NOVA)
    card.querySelector('.edit-btn').addEventListener('click', () => {
        // Usa a função openEditModal para redirecionar e preparar a edição
        openEditModal(episode);
    });

    return card;
}