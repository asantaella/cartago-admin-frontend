import { Button } from "@medusajs/ui";
import { useState } from "react";

export interface PackageSize {
  length: number;
  width: number;
  height: number;
}

interface LabelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (weight: number, size: PackageSize) => void;
  initialWeight?: number;
  initialSize?: string;
}

const LabelModal = ({
  isOpen,
  onClose,
  onConfirm,
  initialWeight,
  initialSize,
}: LabelModalProps) => {
  const [weight, setWeight] = useState(initialWeight?.toString() || "");
  const [length, setLength] = useState("");
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");

  // Parsear dimensiones iniciales si existen
  useState(() => {
    if (initialSize) {
      const parts = initialSize.split("x").map((p) => p.trim());
      if (parts.length === 3) {
        setLength(parts[0]);
        setWidth(parts[1]);
        setHeight(parts[2]);
      }
    }
  });

  const handleConfirm = () => {
    const weightNum = parseFloat(weight);
    if (isNaN(weightNum) || weightNum <= 0) {
      alert("Por favor ingrese un peso válido en gramos");
      return;
    }

    const lengthNum = parseFloat(length);
    const widthNum = parseFloat(width);
    const heightNum = parseFloat(height);

    if (
      isNaN(lengthNum) ||
      isNaN(widthNum) ||
      isNaN(heightNum) ||
      lengthNum <= 0 ||
      widthNum <= 0 ||
      heightNum <= 0
    ) {
      alert("Por favor ingrese dimensiones válidas en centímetros");
      return;
    }

    // const size = `${lengthNum}x${widthNum}x${heightNum}`;
    onConfirm(weightNum, {
      length: lengthNum,
      width: widthNum,
      height: heightNum,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            Información del Paquete
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Ingrese el peso y las dimensiones del paquete
          </p>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {/* Peso */}
          <div>
            <label
              htmlFor="weight"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Peso (gramos)
            </label>
            <input
              id="weight"
              type="number"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="ej. 500"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              min="0"
              step="1"
            />
          </div>

          {/* Dimensiones */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Dimensiones (mm)
            </label>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <input
                  type="number"
                  value={length}
                  onChange={(e) => setLength(e.target.value)}
                  placeholder="Largo"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0"
                  step="0.1"
                />
              </div>
              <div>
                <input
                  type="number"
                  value={width}
                  onChange={(e) => setWidth(e.target.value)}
                  placeholder="Ancho"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0"
                  step="0.1"
                />
              </div>
              <div>
                <input
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  placeholder="Alto"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0"
                  step="0.1"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
          <Button variant="secondary" size="small" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" size="small" onClick={handleConfirm}>
            Descargar
          </Button>
        </div>
      </div>
    </div>
  );
};

export default LabelModal;