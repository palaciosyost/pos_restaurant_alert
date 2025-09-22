/** @odoo-module **/

import { Order } from "@pos_preparation_display/app/components/order/order";
import { patch } from "@web/core/utils/patch";
import { rpc } from "@web/core/network/rpc";

patch(Order.prototype, {
    async doneOrder() {
        const order = this.props.order;

        const orderId = order.posOrderId; // ✅ ID real de pos.order
        const orderName = "El chef ha terminado tu pedido"; // order.name; // ⚠️ Nombre, no ID
        const tableNumber = order.table?.table_number || "sin mesa";
        const tableId = order.table?.id || null;
        const waiterName = order.responsible || "Desconocido"; // ⚠️ Nombre, no ID

        const message = 'El pedido ya fue preparado 👌';

        // Productos
        const products = (order.orderlines || []).map((line) => ({
            product_id: line.productId,
            product_name: line.productName,
            qty: line.productQuantity,
        }));

        const orderData = {
            order_id: orderId,
            order_name: orderName,
            table_number: tableNumber,
            table_id: tableId,
            waiter_name: waiterName, // ⚠️ No es ID
            message: message,
            products: products,
        };

        console.log("📤 Notificación al mozo:", orderData);

        try {
            await rpc("/web/dataset/call_kw", {
                model: "pos.order",
                method: "action_kitchen_done_light",
                args: [orderData],
                kwargs: {},
            });
        } catch (err) {
            console.error("❌ Error al enviar notificación:", err);
        }

        await super.doneOrder(...arguments);
    },
});
