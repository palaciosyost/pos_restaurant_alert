# -*- coding: utf-8 -*-
{
    "name": "POS Restaurant – Kitchen Change Alerts",
    "summary": "Muestra alertas en el POS cuando cocina cambia pedidos",
    "version": "0.1",
    "category": "Point of Sale",
    "license": "LGPL-3",
    "depends": [
        "point_of_sale",
        "pos_restaurant",
        "pos_hr_preparation_display",
        "bus",
        "web",
        "hr"
    ],
    "data" : [
        "security/ir.model.access.csv",
    ],
    "assets": {
        "point_of_sale._assets_pos": [
            "pos_restaurant_alert/static/src/js/kitchen_alert_polling.js",
            'pos_restaurant_alert/static/src/xml/kitchen_alert_poll.xml',
            # 'pos_restaurant_alert/static/src/js/kitchen_alert_mount.js',
        ],
        "pos_preparation_display.assets": [
            "pos_restaurant_alert/static/src/js/kitchen_done.js",
        ],
    },
    "installable": True,
    "application": False,
}
