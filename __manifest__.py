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
        "bus",
    ],
    "assets": {
        "point_of_sale.assets": [
            "pos_restaurant_alert/static/src/js/point_sale/*.js",
        ],
        "pos_preparation_display.assets": [
            "pos_restaurant_alert/static/src/js/*.js",
        ],
    },
    "installable": True,
    "application": False,
}
