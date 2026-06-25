import { useEffect, useReducer } from "react";
import { adminRequest } from "../../utils/medusa-request";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

type State = {
  current: number | null;
  edited: string;
  loading: boolean;
  saving: boolean;
  error: string | null;
  success: string | null;
};

type Action =
  | { type: "LOADED"; counter: number }
  | { type: "SET_EDITED"; value: string }
  | { type: "SAVING" }
  | { type: "SAVED"; counter: number }
  | { type: "ERROR"; message: string }
  | { type: "CLEAR_FEEDBACK" };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "LOADED":
      return {
        ...state,
        current: action.counter,
        edited: String(action.counter),
        loading: false,
        error: null,
      };
    case "SET_EDITED":
      return { ...state, edited: action.value, error: null };
    case "SAVING":
      return { ...state, saving: true, error: null, success: null };
    case "SAVED":
      return {
        ...state,
        saving: false,
        current: action.counter,
        edited: String(action.counter),
        success: `Contador actualizado a ${action.counter}`,
      };
    case "ERROR":
      return { ...state, saving: false, loading: false, error: action.message };
    case "CLEAR_FEEDBACK":
      return { ...state, error: null, success: null };
    default:
      return state;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function extractCounter(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  if (!value || typeof value !== "object") {
    return null;
  }

  const record = value as Record<string, unknown>;
  const candidates = [
    record.counter,
    record.invoice_counter,
    record.current,
    record.value,
    record.data,
    record.invoice,
  ];

  for (const candidate of candidates) {
    const extracted = extractCounter(candidate);
    if (extracted !== null) {
      return extracted;
    }
  }

  return null;
}

async function fetchCounter(): Promise<number> {
  const result = await adminRequest("GET", "/invoice");
  if (!result.ok) throw new Error(`Error ${result.status} al leer el contador`);

  const counter = extractCounter(result.body);
  if (counter === null) {
    throw new Error("La respuesta del contador no tiene el formato esperado");
  }

  return counter;
}

async function putCounter(value: number): Promise<number> {
  const result = await adminRequest("PUT", "/invoice", {
    body: { counter: value },
  });

  if (!result.ok) {
    const message =
      typeof result.body === "object" && result.body !== null
        ? (result.body as Record<string, unknown>).message
        : undefined;
    throw new Error(
      typeof message === "string" ? message : `Error ${result.status} al guardar`
    );
  }

  const counter = extractCounter(result.body);
  if (counter === null) {
    throw new Error("La respuesta guardada no tiene el formato esperado");
  }

  return counter;
}

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────

const InvoiceCounterPage = () => {
  const [state, dispatch] = useReducer(reducer, {
    current: null,
    edited: "",
    loading: true,
    saving: false,
    error: null,
    success: null,
  });

  useEffect(() => {
    fetchCounter()
      .then((counter) => dispatch({ type: "LOADED", counter }))
      .catch((err) =>
        dispatch({
          type: "ERROR",
          message: err instanceof Error ? err.message : "Error de carga",
        }),
      );
  }, []);

  useEffect(() => {
    if (!state.success && !state.error) return;
    const t = setTimeout(() => dispatch({ type: "CLEAR_FEEDBACK" }), 4000);
    return () => clearTimeout(t);
  }, [state.success, state.error]);

  const handleSave = async () => {
    const parsed = parseInt(state.edited, 10);
    if (isNaN(parsed) || parsed < 0) {
      dispatch({ type: "ERROR", message: "Introduce un entero no negativo" });
      return;
    }
    dispatch({ type: "SAVING" });
    try {
      const updated = await putCounter(parsed);
      dispatch({ type: "SAVED", counter: updated });
    } catch (err: unknown) {
      dispatch({
        type: "ERROR",
        message: err instanceof Error ? err.message : "Error al guardar",
      });
    }
  };

  const parsedEdited = Number.parseInt(state.edited, 10);
  const hasValidEditedValue =
    state.edited.trim() !== "" && Number.isInteger(parsedEdited) && parsedEdited >= 0;
  const isDirty =
    hasValidEditedValue &&
    !state.saving &&
    (state.current === null || parsedEdited !== state.current);

  const year = new Date().getFullYear();
  const nextFormatted =
    state.current !== null
      ? `${year}-${(state.current + 1).toString().padStart(5, "0")}`
      : "—";

  return (
    <div className="px-xlarge py-large">
      <div className="mb-large">
        <h1 className="inter-xlarge-semibold text-grey-90">
          Contador de facturas
        </h1>
        <p className="inter-small-regular text-grey-50 mt-1">
          Número de la última factura emitida. El siguiente envío generará el
          número siguiente. El contador es global para toda la tienda.
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-rounded p-6 max-w-lg">
        {state.loading ? (
          <p className="inter-small-regular text-grey-50">Cargando…</p>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center gap-8">
              <div>
                <p className="inter-small-semibold text-grey-50 mb-1">
                  Último asignado
                </p>
                <p className="inter-xlarge-semibold text-grey-90">
                  {state.current !== null ? state.current : "—"}
                </p>
              </div>
              <div>
                <p className="inter-small-semibold text-grey-50 mb-1">
                  Próxima factura
                </p>
                <p className="inter-xlarge-semibold text-violet-600">
                  {nextFormatted}
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="invoice-counter-input"
                className="inter-small-semibold text-grey-50 block mb-1"
              >
                Establecer contador manualmente
              </label>
              <div className="flex items-center gap-3">
                <input
                  id="invoice-counter-input"
                  type="number"
                  min="0"
                  step="1"
                  value={state.edited}
                  onChange={(e) =>
                    dispatch({ type: "SET_EDITED", value: e.target.value })
                  }
                  disabled={state.saving}
                  className="border border-gray-300 rounded px-3 py-2 text-sm w-36 focus:outline-none focus:border-violet-600"
                />
                <button
                  onClick={handleSave}
                  disabled={!isDirty || state.saving}
                  className={
                    "px-4 py-2 rounded text-sm font-medium " +
                    (isDirty && !state.saving
                      ? "bg-violet-600 text-white hover:bg-violet-700 cursor-pointer"
                      : "bg-gray-100 text-gray-400 cursor-not-allowed")
                  }
                >
                  {state.saving ? "Guardando…" : "Guardar"}
                </button>
              </div>
              <p className="inter-small-regular text-grey-40 mt-2">
                Úsalo solo para corregir desfases. El próximo envío tomará el
                valor siguiente al contador guardado.
              </p>
            </div>

            {state.error && (
              <p className="inter-small-regular text-red-500">{state.error}</p>
            )}
            {state.success && (
              <p className="inter-small-regular text-green-600">
                {state.success}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default InvoiceCounterPage;
