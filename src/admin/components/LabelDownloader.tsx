import type { OrderDetailsWidgetProps } from "@medusajs/admin";
import { Button } from "@medusajs/ui";
import { useState } from "react";
import { downloadLabel } from "../utils/label-downloader";
import { adminRequest } from "../utils/medusa-request";
import LabelModal, { PackageSize } from "./LabelModal";

const LabelDownloader = ({ order, notify }: OrderDetailsWidgetProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const currentWeight = order.shipping_address?.metadata?.weight as
    | number
    | undefined;
  const currentLength = order.shipping_address?.metadata?.length as
    | number
    | undefined;
  const currentWidth = order.shipping_address?.metadata?.width as
    | number
    | undefined;
  const currentHeight = order.shipping_address?.metadata?.height as
    | number
    | undefined;
  const currentSize = {
    length: currentLength,
    width: currentWidth,
    height: currentHeight,
  };

  const updateOrderMetadata = async (weight: number, size: PackageSize) => {
    try {
      if (!order.shipping_address?.id) {
        throw new Error("No se encontró la dirección de envío");
      }

      // Actualizar los metadatos de la dirección de envío
      const updatedMetadata = {
        ...(order.shipping_address.metadata || {}),
        weight,
        length: size.length,
        width: size.width,
        height: size.height,
      };
      const shippingAddress = { ...order.shipping_address };
      delete shippingAddress.id;
      delete shippingAddress.created_at;
      delete shippingAddress.updated_at;
      delete shippingAddress.deleted_at;
      delete shippingAddress.customer_id;

      // const _order = await adminRequest("GET", `/orders/${order.id}`);

      const response = await adminRequest("POST", `/orders/${order.id}`, {
        body: {
          shipping_address: {
            ...shippingAddress,
            metadata: updatedMetadata,
          },
        },
      });

      if (!response.ok) {
        throw new Error("No se pudo actualizar los metadatos del pedido");
      }

      return response.body;
    } catch (error) {
      console.error("Error updating order metadata:", error);
      throw error;
    }
  };

  const handleModalConfirm = async (weight: number, size: PackageSize) => {
    setIsModalOpen(false);
    setIsLoading(true);

    try {
      // Actualizar metadatos del pedido
      await updateOrderMetadata(weight, size);
      notify?.success(
        "Éxito",
        "Información del paquete actualizada correctamente"
      );

      // Descargar etiqueta usando el pedido original (los metadatos ya están actualizados en el servidor)
      try {
        await downloadLabel(order);
        notify?.success("Éxito", "Etiqueta descargada correctamente");
      } catch (dlErr) {
        console.error("Error downloading label after update:", dlErr);
        notify?.error(
          "Error",
          "No se pudo descargar la etiqueta.\n" + dlErr.message
        );
      }
    } catch (error) {
      console.error("Error in label download process:", error);
      notify?.error(
        "Error",
        "No se pudo completar el proceso. Intente nuevamente."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const onDownloadLabel = () => {
    if (!order) {
      notify?.error("Error", "No se pudo obtener la información del pedido");
      return;
    }

    setIsModalOpen(true);
  };

  return (
    <>
      <Button
        variant="secondary"
        size="small"
        onClick={onDownloadLabel}
        disabled={!order || isLoading}
      >
        {isLoading ? "Descargando..." : "Descargar etiqueta"}
      </Button>

      <LabelModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleModalConfirm}
        initialWeight={currentWeight}
      />
    </>
  );
};

export default LabelDownloader;