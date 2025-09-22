/** @odoo-module **/

import { patch } from "@web/core/utils/patch";
import { Chrome } from "@point_of_sale/app/pos_app";

console.log("🚨 KitchenAlertPoller cargado en Odoo 18");

let notificationSound;
const shownAlertIds = new Set();

function preloadSound() {
    notificationSound = new Audio('/point_of_sale/static/src/sounds/notification.ogg');
    notificationSound.load();
}

function playSound() {
    if (!notificationSound) return;
    try {
        notificationSound.currentTime = 0;
        notificationSound.play().catch(err => console.warn("⚠️ No se pudo reproducir sonido:", err));
    } catch (err) {
        console.error("❌ Error al reproducir sonido:", err);
    }
}

function showMessage(alert) {
    const containerId = "kitchen-alerts-container";
    let container = document.getElementById(containerId);

    if (!container) {
        container = document.createElement("div");
        container.id = containerId;
        container.style.position = "fixed";
        container.style.top = "20px";
        container.style.right = "20px";
        container.style.zIndex = "99999";
        container.style.display = "flex";
        container.style.flexDirection = "column-reverse";
        container.style.gap = "12px";
        document.body.appendChild(container);
    }

    const el = document.createElement("div");
    el.classList.add("kitchen-alert-popup");
    el.innerHTML = `
        <div class="kitchen-alert-header">
            <div class="title">🍽️ Orden: <strong>${alert.order_name}</strong></div>
            <button class="kitchen-alert-close">✖</button>
        </div>
        <div class="kitchen-alert-body">
            <div><strong>Mesa:</strong> ${alert.table_number || 'N/A'}</div>
            <div><strong>Mozo:</strong> ${alert.waiter_name}</div>
            <div><strong>Mensaje:</strong> ${alert.message}</div>
        </div>
    `;
    el.querySelector(".kitchen-alert-close").addEventListener("click", () => el.remove());

    container.appendChild(el);
    playSound();
}

function injectStyles() {
    if (document.getElementById("kitchen-alert-style")) return;
    preloadSound();

    const style = document.createElement("style");
    style.id = "kitchen-alert-style";
    style.innerHTML = `
        .kitchen-alert-popup {
            background: #2c3e50;
            color: #ecf0f1;
            padding: 15px;
            border-radius: 12px;
            box-shadow: 0 8px 18px rgba(0,0,0,0.4);
            font-size: 14px;
            max-width: 380px;
            animation: fadeIn 0.3s ease-in-out;
        }
        .kitchen-alert-header { display: flex; justify-content: space-between; margin-bottom: 8px; font-weight: bold; }
        .kitchen-alert-close { border: none; background: none; cursor: pointer; color: #bdc3c7; }
        .kitchen-alert-close:hover { color: #ecf0f1; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
    `;
    document.head.appendChild(style);
}

patch(Chrome.prototype, {
    setup() {
        super.setup();
        this.startPollingHTTP();
    },

    startPollingHTTP() {
        injectStyles();

        setInterval(async () => {
            try {
                const currentEmployee = this.pos?.get_cashier();
                if (!currentEmployee || !currentEmployee.id) {
                    console.warn("⚠️ No hay empleado POS activo.");
                    return;
                }

                const res = await fetch(`/pos/kitchen_alerts_http?employee_id=${currentEmployee.id}`, {
                    method: "GET",
                    credentials: "same-origin",
                });

                if (!res.ok) {
                    console.error("❌ Error HTTP:", res.status);
                    return;
                }

                const data = await res.json();

                if (data?.alerts?.length) {
                    for (const alert of data.alerts) {
                        if (shownAlertIds.has(alert.id)) continue;

                        shownAlertIds.add(alert.id);
                        showMessage(alert);
                    }
                }
            } catch (err) {
                console.error("❌ Error en polling:", err);
            }
        }, 5000);
    },
});
