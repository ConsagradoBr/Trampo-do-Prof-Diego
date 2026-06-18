import './ListMesaPage.css'
import { createHeader } from '../../shared/Header.js'
import { logout } from '../../shared/util.js';
import { isAuthenticated } from '../../shared/auth.js';
import { api } from '../../shared/api.js';

const pageName = 'Mesa';

class ListMesaPage extends HTMLElement {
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
                <div class="list-mesa"></div>
            </ion-content>
        `;
        this.querySelector('#logout-btn')
        .addEventListener('click', logout);

        await this.loadMesas();
    }

    async loadMesas() {
        const container = this.querySelector(".list-mesa");
        container.innerHTML = '<p class="ion-padding">Carregando mesas...</p>';

        try {
            const [mesas, comandas] = await Promise.all([
                api.get('/mesa'),
                api.get('/comanda')
            ]);
            this.renderMesas(mesas || [], comandas || []);
        } catch (error) {
            container.innerHTML = '<p class="ion-padding">Erro ao carregar mesas.</p>';
            console.error('Erro ao carregar mesas:', error);
        }
    }

    renderMesas(mesas, comandas) {
        const container = this.querySelector(".list-mesa");

        if (mesas.length === 0) {
            container.innerHTML = '<p> Nenhuma mesa encontrada </p>'
            return;
        }

        const comandasAtivas = comandas.filter(comanda => !['FECHADA', 'CANCELADA'].includes(comanda.status_comanda));
        const comandaPorMesa = new Map(comandasAtivas.map(comanda => [Number(comanda.id_mesa), comanda]));

        const labelStatus = (status) => ({
            DISPONIVEL: 'Disponível',
            OCUPADA: 'Ocupada',
            INATIVA: 'Inativa'
        }[status] || 'Disponível');

        const colorStatus = (status) => ({
            DISPONIVEL: 'success',
            OCUPADA: 'warning',
            INATIVA: 'medium'
        }[status] || 'success');

        const mesaItems = mesas.map(mesa => `
            <ion-card class="mesa-card mesa-${mesa.status_mesa || 'DISPONIVEL'}">
                <ion-card-header>
                    <div class="mesa-card-top">
                        <ion-card-title>Mesa ${String(mesa.id).padStart(2, '0')}</ion-card-title>
                        <ion-badge color="${colorStatus(mesa.status_mesa)}">${labelStatus(mesa.status_mesa)}</ion-badge>
                    </div>
                </ion-card-header>
                <ion-card-content>
                    <p><ion-icon name="people-outline"></ion-icon> ${mesa.qtd_cadeiras} lugares</p>
                    ${comandaPorMesa.has(Number(mesa.id)) ? `<p><ion-icon name="receipt-outline"></ion-icon> Comanda #${comandaPorMesa.get(Number(mesa.id)).id}</p>` : '<p><ion-icon name="checkmark-circle-outline"></ion-icon> Pronta para nova comanda</p>'}
                </ion-card-content>
            </ion-card>`).join('');

        container.innerHTML = `<div class="mesa-grid">${mesaItems}</div>`;
    }
}

customElements.define('list-mesa-page', ListMesaPage);
