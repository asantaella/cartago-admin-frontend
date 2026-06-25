import type { WidgetConfig, OrderDetailsWidgetProps } from "@medusajs/admin";
import { Text } from "@medusajs/ui";
import InvoiceDownloader from "../components/InvoiceDownloader";
import LabelDownloader from "../components/LabelDownloader";

const OrderActionsWidget = (props: OrderDetailsWidgetProps) => {
  return (
    <div className="bg-white p-6 mb-4 border border-gray-200 rounded-lg shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Text className="text-lg font-semibold text-gray-900 mb-1">
            Acciones de Pedido
          </Text>
        </div>
        <div className="flex items-center gap-4">
          <InvoiceDownloader {...props} />
          <LabelDownloader {...props} />
        </div>
      </div>
    </div>
  );
};

export const config: WidgetConfig = {
  zone: "order.details.before",
};

export default OrderActionsWidget;
