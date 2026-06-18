import './ComandasPage.css';
import { createHeader } from '../../shared/Header.js';
import { logout } from '../../shared/util.js';
import { isAuthenticated } from '../../shared/auth.js';
import { api } from '../../shared/api.js';

const pageName = 'Comandas';

class ComandasPage extends HTMLElement {
    async connectedCallback() {
        if (!isAuthenticated()) {
            document.querySelector('ion-router').push('/login', 'root');
            return;
        }

        this.classList.add('ion-page');
        this.innerHTML = `
            ${createHeader(pageName)}
            <ion-content class="comandas-page">
                <div class="comanda-shell">
                    <ion-card class="comanda-panel">
                        <ion-card-header>
                            <ion-card-title>Nova comanda</ion-card-title>
                            <ion-card-subtitle>Escolha uma mesa disponível</ion-card-subtitle>
                        </ion-card-header>
                        <ion-card-content>
                            <ion-item>
                                <ion-select id="mesa-select" label="Mesa" label-placement="floating"></ion-select>
                            </ion-item>
                            <ion-item>
                                <ion-input id="obs-comanda" label="Observação" label-placement="floating" placeholder="Ex: prioridade bebidas"></ion-input>
                            </ion-item>
                            <ion-button expand="block" id="btn-criar-comanda" class="ion-margin-top">
                                <ion-icon slot="start" name="add-circle-outline"></ion-icon>
                                Criar comanda
                            </ion-button>
                        </ion-card-content>
                    </ion-card>

                    <div>
                        <div id="comandas-list" class="comanda-list"></div>
                    </div>
                </div>
            </ion-content>
        `;

        this.querySelector('#logout-btn').addEventListener('click', logout);
        this.querySelector('#btn-criar-comanda').addEventListener('click', () => this.criarComanda());

        await this.loadData();
    }

    async loadData() {
        const [mesas, produtos, comandas] = await Promise.all([
            api.get('/mesa'),
            api.get('/produto'),
            api.get('/comanda')
        ]);

        this.mesas = mesas || [];
        this.produtos = produtos || [];
        this.comandas = (comandas || []).filter(comanda => !['FECHADA', 'CANCELADA'].includes(comanda.status_comanda));

        this.renderMesaOptions();
        this.renderComandas();
    }

    renderMesaOptions() {
        const select = this.querySelector('#mesa-select');
        const mesasDisponiveis = this.mesas.filter(mesa => mesa.status_mesa === 'DISPONIVEL');

        select.innerHTML = mesasDisponiveis.map(mesa => `
            <ion-select-option value="${mesa.id}">Mesa ${String(mesa.id).padStart(2, '0')} — ${mesa.qtd_cadeiras} lugares</ion-select-option>
        `).join('');
    }

    renderComandas() {
        const container = this.querySelector('#comandas-list');

        if (!this.comandas.length) {
            container.innerHTML = '<ion-card><ion-card-content>Nenhuma comanda aberta.</ion-card-content></ion-card>';
            return;
        }

        container.innerHTML = this.comandas.map(comanda => this.renderComandaCard(comanda)).join('');

        container.querySelectorAll('.btn-add-item').forEach(btn => {
            btn.addEventListener('click', () => this.adicionarItem(Number(btn.dataset.id)));
        });

        container.querySelectorAll('.btn-fechar-comanda').forEach(btn => {
            btn.addEventListener('click', () => this.fecharComanda(Number(btn.dataset.id)));
        });
    }

    renderComandaCard(comanda) {
        const total = this.totalComanda(comanda);
        const itens = comanda.itens || [];

        return `
            <ion-card class="comanda-card">
                <ion-card-header>
                    <ion-card-title>Comanda #${comanda.id}</ion-card-title>
                    <ion-card-subtitle>Mesa ${String(comanda.id_mesa).padStart(2, '0')}</ion-card-subtitle>
                    <div class="comanda-meta">
                        <ion-badge color="primary">${this.statusComandaLabel(comanda.status_comanda)}</ion-badge>
                        <ion-badge color="medium">${itens.length} itens</ion-badge>
                    </div>
                </ion-card-header>
                <ion-card-content>
                    ${comanda.obs_comanda ? `<p><strong>Obs:</strong> ${comanda.obs_comanda}</p>` : ''}
                    ${itens.length ? itens.map(item => this.renderItem(item)).join('') : '<p>Nenhum produto adicionado.</p>'}

                    <div class="add-item-grid">
                        <ion-select class="produto-select" data-id="${comanda.id}" label="Produto" label-placement="floating">
                            ${this.produtos.map(produto => `<ion-select-option value="${produto.id}">${produto.dsc_produto} — ${this.formatMoeda(produto.valor_unit)}</ion-select-option>`).join('')}
                        </ion-select>
                        <ion-input class="qtd-input" data-id="${comanda.id}" type="number" min="1" value="1" label="Qtd" label-placement="floating"></ion-input>
                    </div>

                    <ion-button expand="block" class="btn-add-item ion-margin-top" data-id="${comanda.id}">
                        <ion-icon slot="start" name="add-outline"></ion-icon>
                        Adicionar produto
                    </ion-button>

                    <div class="comanda-total">
                        <span>Total</span>
                        <span>${this.formatMoeda(total)}</span>
                    </div>

                    <ion-button expand="block" color="success" fill="outline" class="btn-fechar-comanda ion-margin-top" data-id="${comanda.id}">
                        <ion-icon slot="start" name="checkmark-done-outline"></ion-icon>
                        Fechar comanda e liberar mesa
                    </ion-button>
                </ion-card-content>
            </ion-card>
        `;
    }

    renderItem(item) {
        return `
            <div class="item-row">
                <div>
                    <strong>${item.qtd_item}x ${item.produto?.dsc_produto || `Produto #${item.id_produto}`}</strong>
                    <div>${this.statusPreparoLabel(item.status_preparo)} • ${this.formatMoeda(Number(item.valor_venda))} un.</div>
                </div>
                <strong>${this.formatMoeda(Number(item.qtd_item) * Number(item.valor_venda))}</strong>
            </div>
        `;
    }

    async criarComanda() {
        const mesaId = Number(this.querySelector('#mesa-select').value);
        const obs = this.querySelector('#obs-comanda').value || '';

        if (!mesaId) {
            this.toast('Selecione uma mesa disponível.');
            return;
        }

        await api.post('/comanda', {
            id_mesa: mesaId,
            obs_comanda: obs,
            status_comanda: 'ABERTA'
        });

        this.querySelector('#obs-comanda').value = '';
        this.toast('Comanda criada com sucesso.', 'success');
        await this.loadData();
    }

    async adicionarItem(comandaId) {
        const produtoSelect = this.querySelector(`.produto-select[data-id="${comandaId}"]`);
        const qtdInput = this.querySelector(`.qtd-input[data-id="${comandaId}"]`);
        const produtoId = Number(produtoSelect.value);
        const quantidade = Number(qtdInput.value || 1);
        const produto = this.produtos.find(item => Number(item.id) === produtoId);
        const comanda = this.comandas.find(item => Number(item.id) === comandaId);

        if (!produto || !quantidade || quantidade < 1) {
            this.toast('Selecione produto e quantidade válidos.');
            return;
        }

        const itemExistente = (comanda.itens || []).find(item => Number(item.id_produto) === produtoId);

        if (itemExistente) {
            await api.patch(`/comanda-item/${comandaId}/${produtoId}`, {
                id_comanda: comandaId,
                id_produto: produtoId,
                qtd_item: Number(itemExistente.qtd_item) + quantidade,
                valor_venda: Number(produto.valor_unit),
                status_preparo: itemExistente.status_preparo || 'A_PREPARAR'
            });
        } else {
            await api.post('/comanda-item', {
                id_comanda: comandaId,
                id_produto: produtoId,
                qtd_item: quantidade,
                valor_venda: Number(produto.valor_unit),
                status_preparo: 'A_PREPARAR'
            });
        }

        this.toast('Produto adicionado.', 'success');
        await this.loadData();
    }

    async fecharComanda(comandaId) {
        await api.patch(`/comanda/${comandaId}`, {
            id: comandaId,
            status_comanda: 'FECHADA'
        });

        this.toast('Comanda fechada e mesa liberada.', 'success');
        await this.loadData();
    }

    totalComanda(comanda) {
        return (comanda.itens || []).reduce((total, item) => total + (Number(item.qtd_item) * Number(item.valor_venda)), 0);
    }

    statusComandaLabel(status) {
        return ({ ABERTA: 'Aberta', EM_PREPARO: 'Em preparo', FECHADA: 'Fechada', CANCELADA: 'Cancelada' }[status] || 'Aberta');
    }

    statusPreparoLabel(status) {
        return ({ A_PREPARAR: 'A preparar', EM_PREPARO: 'Em preparo', ENTREGUE: 'Entregue' }[status] || 'A preparar');
    }

    formatMoeda(value) {
        return Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }

    async toast(mensagem, color = 'danger') {
        const toast = document.createElement('ion-toast');
        toast.message = mensagem;
        toast.color = color;
        toast.duration = 1800;
        toast.position = 'bottom';
        document.body.appendChild(toast);
        return toast.present();
    }
}

customElements.define('comandas-page', ComandasPage);
