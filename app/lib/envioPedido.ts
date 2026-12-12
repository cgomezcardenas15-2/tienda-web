const ESTADOS_ENVIO_EDITABLES = new Set(["confirmado", "pagado", "preparando", "enviado"]);

export function puedeEditarEnvioPedido({
  estadoPago,
  estadoPedido,
  metodoPago,
}: {
  estadoPago: string;
  estadoPedido: string;
  metodoPago: string;
}) {
  const pagoPermitePrepararEnvio = estadoPago === "aprobado" || metodoPago === "contraentrega";
  return pagoPermitePrepararEnvio && ESTADOS_ENVIO_EDITABLES.has(estadoPedido);
}
