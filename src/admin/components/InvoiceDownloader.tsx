import type { OrderDetailsWidgetProps } from "@medusajs/admin";
import { Button } from "@medusajs/ui";
import { useState } from "react";
import { downloadInvoice } from "../utils/invoice-downloader";

const InvoiceDownloader = ({ order, notify }: OrderDetailsWidgetProps) => {
  const [isLoading, setIsLoading] = useState(false);

  const invoiceNumber =
    order.billing_address?.metadata?.invoice_id ||
    order.shipping_address?.metadata?.invoice_id ||
    order.metadata?.invoice_number;

  const onDownloadInvoice = async () => {
    if (!order) {
      notify?.error("Error", "No se pudo obtener la información del pedido");
      return;
    }

    setIsLoading(true);
    try {
      await downloadInvoice(order);
      notify?.success("Éxito", "Factura descargada correctamente");
    } catch (error) {
      console.error("Error downloading invoice:", error);
      notify?.error(
        "Error",
        "No se pudo descargar la factura. Intente nuevamente."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant="secondary"
      size="small"
      onClick={onDownloadInvoice}
      disabled={!order || isLoading}
    >
      {isLoading ? "Descargando..." : "Descargar factura"}
    </Button>
  );
};

export default InvoiceDownloader;