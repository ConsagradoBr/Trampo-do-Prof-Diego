import './ListProdutoPage.css'
import { createHeader } from '../../shared/Header.js'
import { logout } from '../../shared/util.js';
import { isAuthenticated } from '../../shared/auth.js';
import { api } from '../../shared/api.js';

const pageName = 'Produto';

class ListProdutoPage extends HTMLElement {
    async connectedCallback() {
        if (!isAuthenticated()) {
            document.querySelector('ion-router').push('/login', 'root');
            return;
        }
        this.classList.add('ion-page');
        const cabecalho = createHeader(pageName);
        this.innerHTML = `
            ${cabecalho}
            <ion-content>
                <div class="list-produto"></div>
            </ion-content>
        `;
        this.querySelector('#logout-btn')
        .addEventListener('click', logout);

        const container = this.querySelector(".list-produto");
        container.innerHTML = '<p class="ion-padding">Carregando produtos...</p>';

        try {
            // buscando os produtos cadastrados no backend
            const produtos = await this.fetchProdutos();

            // renderizando os produtos no HTML
            this.renderProdutos(produtos || []);
        } catch (error) {
            container.innerHTML = '<p class="ion-padding">Erro ao carregar produtos.</p>';
            console.error('Erro ao carregar produtos:', error);
        }
    }

    async fetchProdutos() {
        return await api.get('/produto');
    }

    renderProdutos(produtos) {
        const container = this.querySelector(".list-produto");

        // SE PRODUTO VAZIO, MOSTRAR MENSAGEM AO USUÁRIO
        if (produtos.length === 0) {
            container.innerHTML = '<p> Nenhum produto encontrado </p>'
            return;
        }

        // FORMATANDO VALORES EM REAIS
        const formatMoeda = (value) => {
            return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        }
        
        
        const produtoItems = produtos.map(produto => `
            <ion-item>
                <ion-label>
                    <h2 style="display: flex; align-items: center; gap: 8px;">
                        <ion-icon
                            name="${produto.status ? 'checkmark-circle' : 'close-circle'}"
                            color="${produto.status ? 'success' : 'danger'}"
                            style="flex-shrink: 0;"
                        ></ion-icon>
                        <span>${produto.dsc_produto}</span>
                    </h2>
                    <p>${formatMoeda(produto.valor_unit)}</p>
                </ion-label>

                <ion-buttons slot="end">
                    <ion-button fill="clear" class="btn-edit" data-id="${produto.id}">
                        <ion-icon slot="icon-only" name="create-outline"></ion-icon>
                    </ion-button>
                    <ion-button fill="clear" color="danger" class="btn-delete" data-id="${produto.id}">
                        <ion-icon slot="icon-only" name="trash-outline"></ion-icon>
                    </ion-button>
                </ion-buttons>
            </ion-item>`).join('');
    
        container.innerHTML = `<ion-list>${produtoItems}</ion-list>`;
    }

}

customElements.define('list-produto-page', ListProdutoPage);
