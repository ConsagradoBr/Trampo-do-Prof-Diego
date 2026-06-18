// UTIL
import { logout } from './util.js';

const createAndInjectionMenu = () => {
    if (document.querySelector('ion-menu'))
        return

    const mainContent = document.querySelector('ion-nav');
    const contentId = 'main-content';

    mainContent.id = contentId;

    const menu = document.createElement('ion-menu');
    menu.contentId = contentId;

    menu.innerHTML = `
        <ion-header>
            <ion-toolbar color='secondary'>
                <ion-title>Menu</ion-title>
            </ion-toolbar>
        </ion-header>
        <ion-content>
            <ion-list>
                <ion-item button class="menu-item" data-url="/home">
                    <ion-icon slot="start" name="restaurant-outline"></ion-icon>
                    <ion-label>Home</ion-label>
                </ion-item>
                <ion-item button class="menu-item" data-url="/comandas">
                    <ion-icon slot="start" name="receipt-outline"></ion-icon>
                    <ion-label>Comandas</ion-label>
                </ion-item>
                <ion-item button class="menu-item" data-url="/mesa">
                    <ion-icon slot="start" name="grid-outline"></ion-icon>
                    <ion-label>Mesas</ion-label>
                </ion-item>
                <ion-item button class="menu-item" data-url="/produto/list">
                    <ion-icon slot="start" name="cafe-outline"></ion-icon>
                    <ion-label>Produtos</ion-label>
                </ion-item>
                <ion-item button class="menu-item" data-url="/usuario/list">
                    <ion-icon slot="start" name="people-outline"></ion-icon>
                    <ion-label>Usuários</ion-label>
                </ion-item>
            </ion-list>
        </ion-content>
    `;

    menu.querySelectorAll('.menu-item').forEach(item => {
        item.addEventListener('click', async () => {
            const url = item.dataset.url;
            const router = document.querySelector('ion-router');

            // Verificando se a rota existe e se é a mesma página
            if (router && window.location.hash.substring(1) !== url)
                router.push(url, 'root')

            await menu.close();
        })
    });

    document.body.prepend(menu);

}

export function createHeader(pageName) {
    // Validar se não é página de login
    if (pageName !== 'Login')
        createAndInjectionMenu();

    const logout = pageName !== 'Login' ?
    `<ion-buttons slot="end">
        <ion-button id="logout-btn" onclick="logout()">
            <ion-icon name="log-out-outline" slot="icon-only">
            </ion-icon>
        </ion-button>
    </ion-buttons>` :  ""

    const start = pageName !== 'Login' ? 
    `<ion-buttons slot='start'>
        <ion-menu-button></ion-menu-button>
    </ion-buttons>` :
    `<ion-icon name="cafe" style="margin-left: 15px; font-size: 24px;"
    slot="start"></ion-icon>`
    
    return `
        <ion-header>
            <ion-toolbar color="secondary">
                ${start}
                <ion-title>Quero Café Bar - ${pageName}</ion-title>
                ${logout}
            </ion-toolbar>
        </ion-header>
    `;
}
