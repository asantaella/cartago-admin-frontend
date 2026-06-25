import { Order } from "@medusajs/medusa";

function getPdfFileName(order: Order): string {
  const orderRef = order.display_id || order.id;

  return `Cartago4x4_etiqueta_${orderRef}.pdf`;
}

export async function downloadLabel(order: Order): Promise<void> {
  const ENDPOINT = process.env.MEDUSA_BACKEND_URL || "http://localhost:9000";
  const orderId = order.id;
  const res = await fetch(`${ENDPOINT}/admin/orders/${orderId}/label`, {
    method: "GET",
    credentials: "include", // usa la sesión admin
    headers: {
      Accept: "application/pdf",
    },
  });
  console.log("Downloading label for order:", orderId);
  if (!res.ok) throw new Error("No se pudo descargar la etiqueta");

  const blob = await res.blob();
  console.log("Parsed label for order:", orderId);
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.setAttribute("target", "_blank");
  link.setAttribute("href", url);
  const fileName = getPdfFileName(order);
  link.setAttribute("download", fileName);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
