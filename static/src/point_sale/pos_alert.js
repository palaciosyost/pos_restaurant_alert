/** @odoo-module **/
import { registry } from "@web/core/registry";
import { onMounted } from "@odoo/owl";
import { useService } from "@web/core/utils/hooks";

const WaiterAlert = {
    setup() {
        const bus = useService("bus_service");
        const popup = useService("popup");
        const db = odoo.session_info.db;
        const uid = odoo.session_info.uid;

        onMounted(() => {
            bus.addChannel([db, "pos.waiter.alert", uid]);
            bus.addEventListener("notification", ({ detail: notifs }) => {
                for (const [channel, payload] of notifs) {
                    if (!Array.isArray(channel)) continue;
                    if (channel[1] !== "pos.waiter.alert" || channel[2] !== uid) continue;
                    if (payload?.type !== "order_done") continue;

                    popup.add({
                        title: "Pedido listo",
                        body: `Tu pedido ${payload.order_name} (${payload.table}) está listo.`,
                        confirmText: "OK",
                    });
                }
            });
        });
    },
};
registry.category("pos_screens").add("waiter_alert", WaiterAlert);
