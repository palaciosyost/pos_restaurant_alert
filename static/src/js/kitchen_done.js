/** @odoo-module **/

import { patch } from "@web/core/utils/patch";
import { Order } from "@pos_preparation_display/components/order/order";  // 👈 usa el import correcto que te salga en consola

patch(Order.prototype, {
    async doneOrder() {
        // 1) Ejecuta la lógica original
        await super.doneOrder(...arguments);

        // 2) Tu lógica extra
        try {
            await this.rpc({
                model: "pos.order",
                method: "action_kitchen_done",
                args: [[this.props.order.id]],
            });
            console.log("✅ Notificación enviada al mesero", this.props.order.id);
        } catch (err) {
            console.error("❌ Error al notificar:", err);
        }
    },
});
