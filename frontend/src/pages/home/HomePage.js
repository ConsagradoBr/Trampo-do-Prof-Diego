import './HomePage.css'
import { createHeader } from '../../shared/Header.js'
import { logout } from '../../shared/util.js';
import { isAuthenticated } from '../../shared/auth.js';
import { api } from '../../shared/api.js';

const pageName = 'Cozinha';

class HomePage extends HTMLElement {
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
                <section class="kitchen-hero">
                    <div>
                        <p class="eyebrow">Painel da cozinha</p>
                        <h1>Pedidos por status de preparo</h1>
                    </div>
                    <ion-button id="refresh-kanban" fill="outline">
                        <ion-icon slot="start" name="refresh-outline"></ion-icon>
                        Atualizar
                    </ion-button>
                </section>
                <div id="kitchen-kanban" class="kitchen-kanban"></div>
            </ion-content>
        `;

        this.querySelector('#logout-btn')
        .addEventListener('click', logout);
        this.querySelector('#refresh-kanban')
        .addEventListener('click', () => this.loadKanban());

        await this.loadKanban();
    }

    async loadKanban() {
        const container = this.querySelector('#kitchen-kanban');
        container.innerHTML = '<p class="ion-padding">Carregando comandas...</p>';

        try {
            const comandas = await api.get('/comanda');
            const ativas = (comandas || []).filter(comanda => !['FECHADA', 'CANCELADA'].includes(comanda.status_comanda));
            this.renderKanban(ativas);
        } catch (error) {
            container.innerHTML = '<p class="ion-padding">Erro ao carregar comandas da cozinha.</p>';
            console.error('Erro ao carregar kanban:', error);
        }
    }

    renderKanban(comandas) {
        const container = this.querySelector('#kitchen-kanban');
        const columns = [
            { key: 'A_PREPARAR', label: 'A preparar', color: 'danger' },
            { key: 'EM_PREPARO', label: 'Em preparo', color: 'warning' },
            { key: 'ENTREGUE', label: 'Entregue', color: 'success' },
        ];

        container.innerHTML = columns.map(column => {
            const cards = this.cardsForStatus(comandas, column.key);
            return `
                <section class="kanban-column">
                    <div class="kanban-title">
                        <ion-badge color="${column.color}">${cards.length}</ion-badge>
                        <h2>${column.label}</h2>
                    </div>
                    <div class="kanban-cards">
                        ${cards.length ? cards.join('') : '<p class="empty-column">Nenhum pedido nesta coluna.</p>'}
                    </div>
                </section>
            `;
        }).join('');

        container.querySelectorAll('.btn-status').forEach(btn => {
            btn.addEventListener('click', () => this.updateStatus(Number(btn.dataset.comanda), Number(btn.dataset.produto), btn.dataset.status));
        });
    }

    cardsForStatus(comandas, status) {
        const cards = [];

        comandas.forEach(comanda => {
            const itens = (comanda.itens || []).filter(item => (item.status_preparo || 'A_PREPARAR') === status);
            if (!itens.length) return;

            cards.push(`
                <ion-card class="kitchen-card">
                    <ion-card-header>
                        <ion-card-title>Comanda #${comanda.id}</ion-card-title>
                        <ion-card-subtitle>Mesa ${String(comanda.id_mesa).padStart(2, '0')}</ion-card-subtitle>
                    </ion-card-header>
                    <ion-card-content>
                        ${itens.map(item => this.renderKitchenItem(item)).join('')}
                    </ion-card-content>
                </ion-card>
            `);
        });

        return cards;
    }

    renderKitchenItem(item) {
        const status = item.status_preparo || 'A_PREPARAR';
        const next = status === 'A_PREPARAR' ? 'EM_PREPARO' : 'ENTREGUE';
        const canAdvance = status !== 'ENTREGUE';

        return `
            <div class="kitchen-item">
                <div>
                    <strong>${item.qtd_item}x ${item.produto?.dsc_produto || `Produto #${item.id_produto}`}</strong>
                    <p>${this.statusLabel(status)}</p>
                </div>
                ${canAdvance ? `
                    <ion-button size="small" class="btn-status" data-comanda="${item.id_comanda}" data-produto="${item.id_produto}" data-status="${next}">
                        ${this.actionLabel(next)}
                    </ion-button>
                ` : '<ion-icon name="checkmark-done-circle-outline" color="success"></ion-icon>'}
            </div>
        `;
    }

    async updateStatus(idComanda, idProduto, status) {
        await api.patch(`/comanda-item/${idComanda}/${idProduto}`, {
            id_comanda: idComanda,
            id_produto: idProduto,
            status_preparo: status,
        });

        await this.loadKanban();
    }

    statusLabel(status) {
        return ({ A_PREPARAR: 'A preparar', EM_PREPARO: 'Em preparo', ENTREGUE: 'Entregue' }[status] || 'A preparar');
    }

    actionLabel(status) {
        return ({ EM_PREPARO: 'Iniciar', ENTREGUE: 'Entregar' }[status] || 'Avançar');
    }
}

customElements.define('home-page', HomePage);
