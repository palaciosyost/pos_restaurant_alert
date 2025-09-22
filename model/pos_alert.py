from odoo import models, fields, api
import logging

_logger = logging.getLogger(__name__)

class PosKitchenAlertLine(models.Model):
    _name = "pos.kitchen.alert.line"
    _description = "Línea de producto en alerta de cocina"

    alert_id = fields.Many2one("pos.kitchen.alert", string="Alerta", required=True, ondelete="cascade")
    product_id = fields.Many2one("product.product", string="Producto", ondelete="set null")
    product_name = fields.Char("Nombre del Producto", required=True)
    qty = fields.Float("Cantidad", digits="Product Unit of Measure", required=True)

class PosKitchenAlert(models.Model):
    _name = "pos.kitchen.alert"
    _description = "Notificación de cocina al mesero"
    _order = "create_date desc"

    # Datos de la alerta
    order_id = fields.Char("ID de Orden POS")
    order_name = fields.Char("Nombre de la Orden", required=True)
    message = fields.Char("Mensaje", required=True)
    status = fields.Selection([
        ('pending', 'Pendiente'),
        ('sent', 'Enviado'),
    ], default='pending')
    notified_at = fields.Datetime("Fecha de Envío")

    # Información adicional
    table_number = fields.Char("Número de Mesa")
    waiter_id = fields.Many2one("hr.employee", string="Mozo", ondelete="set null")
    waiter_name = fields.Char("ID de Orden POS")

    # Productos
    line_ids = fields.One2many("pos.kitchen.alert.line", "alert_id", string="Líneas de Producto")

    @api.model_create_multi
    def create(self, vals_list):
        alerts = super().create(vals_list)
        _logger.info("📦 Alerta(s) creada(s) con productos: %s", alerts.ids)
        return alerts

    @api.model
    def get_pending_alerts(self, waiter_id=None):
        domain = [('status', '=', 'pending')]
        if waiter_id:
            domain.append(('waiter_id', '=', waiter_id))
        alerts = self.search(domain, limit=10)
        alerts_data = []

        for alert in alerts:
            alerts_data.append({
                'id': alert.id,
                'order_id': alert.order_id,
                'order_name': alert.order_name,
                'message': alert.message,
                'table_number': alert.table_number,
                'waiter_id': alert.waiter_id.id if alert.waiter_id else False,
                'products': [{
                    'product_name': line.product_name,
                    'qty': line.qty,
                } for line in alert.line_ids],
            })
            alert.write({'status': 'sent', 'notified_at': fields.Datetime.now()})
        return alerts_data


class PosOrder(models.Model):
    _inherit = "pos.order"

    @api.model
    def action_kitchen_done_light(self, data):
        order_id = data.get("order_id")
        order = self.env['pos.order'].sudo().browse(order_id)

        if not order.exists():
            _logger.warning("⚠️ Order no encontrada para ID %s", order_id)
            return False

        _logger.info("📥 [Kitchen Done Light] Datos recibidos: %s", data)

        # Validar productos del frontend
        frontend_lines = data.get("products", [])
        alert_lines = []
        for line in frontend_lines:
            if not line.get("product_name") or not line.get("qty"):
                continue
            alert_lines.append((0, 0, {
                "product_id": line.get("product_id"),
                "product_name": line.get("product_name"),
                "qty": line.get("qty"),
            }))
        waiter_name = data.get("waiter_name")
        waiter_id = False

        if waiter_name:
            waiter = self.env["hr.employee"].sudo().search([("name", "=", waiter_name)], limit=1)
            if waiter:
                waiter_id = waiter.id

        alert_vals = {
            'order_id': str(order.id),
            'order_name': data.get("order_name") or order.name or "Sin nombre",
            'message': data.get("message", "Pedido listo 🚀"),
            'table_number': data.get("table_number") or (order.table_id.name if order.table_id else "sin mesa"),
            'waiter_id': waiter_id,
            'waiter_name': data.get("waiter_name") or order.employee_id.name or "Sin nombre",
            'line_ids': alert_lines,
        }

        self.env['pos.kitchen.alert'].sudo().create(alert_vals)
        return True
