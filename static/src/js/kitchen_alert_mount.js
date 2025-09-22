/** @odoo-module **/

import { PosGlobalComponent } from "@point_of_sale/app/components/pos_global_component/pos_global_component";
import { KitchenAlertPollerComponent } from "./kitchen_alert_polling";

PosGlobalComponent.components.push(KitchenAlertPollerComponent);
