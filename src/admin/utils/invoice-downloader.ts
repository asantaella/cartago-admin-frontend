import { Order } from "@medusajs/medusa";

function getPdfFileName(order: Order): string {
  const orderRef = order.display_id || order.id;
  const invoiceId =
    order.billing_address?.metadata?.invoice_id ||
    order.shipping_address?.metadata?.invoice_id ||
    order.metadata?.invoice_number;
  const orderCreatedAt = new Date(order.created_at)
    .toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
    })
    .replace(/\//g, "");

  return `Cartago4x4_factura_${orderRef}_${invoiceId}.pdf`;
}

export async function downloadInvoice(order: Order): Promise<void> {
  const ENDPOINT = process.env.MEDUSA_BACKEND_URL || "http://localhost:9000";
  const orderId = order.id;
  const res = await fetch(`${ENDPOINT}/admin/orders/${orderId}/invoice`, {
    method: "GET",
    credentials: "include", // usa la sesión admin
    headers: {
      Accept: "application/pdf",
    },
  });
  console.log("Downloading invoice for order:", orderId);
  if (!res.ok) throw new Error("No se pudo descargar la factura");
  const blob = await res.blob();
  console.log("Parsed invoice for order:", orderId);
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  const fileName = getPdfFileName(order);
  link.setAttribute("download", fileName);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
