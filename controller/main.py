from odoo import http
from odoo.http import request
import json

class KitchenAlertController(http.Controller):

    @http.route('/pos/kitchen_alerts_http', type='http', auth='user', csrf=False)
    def kitchen_alerts_http(self, **kw):
        employee_id = int(kw.get("employee_id") or request.env.user.employee_id.id or 0)

        alerts = request.env['pos.kitchen.alert'].sudo().search([
            ('status', '=', 'pending'),
            ('waiter_id', '=', employee_id),
        ], limit=5)
        result = []
        for alert in alerts:
            result.append({
                'id': alert.id,
                'order_id': alert.order_id,
                'order_name': alert.order_name,
                'waiter_name': alert.waiter_name,
                'table_number': alert.table_number,
                'message': alert.message,
            })
            alert.status = 'sent'

        return request.make_response(
            json.dumps({'alerts': result}),
            headers=[('Content-Type', 'application/json')]
        )
