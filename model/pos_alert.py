# models/pos_order.py
from odoo import models, _

class PosOrder(models.Model):
    _inherit = "pos.order"

    def action_kitchen_done(self):
        for order in self:
            user = order.user_id  # mesero que creó el pedido
            if user:
                self.env["bus.bus"]._sendone(
                    (self._cr.dbname, "pos.waiter.alert", user.id),
                    {
                        "type": "order_done",
                        "order_id": order.id,
                        "order_name": order.name,
                        "table": order.table_id.display_name if order.table_id else _("Sin mesa"),
                    },
                )
        return True
