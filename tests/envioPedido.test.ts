import assert from "node:assert/strict";
import test from "node:test";
import { puedeEditarEnvioPedido } from "../app/lib/envioPedido.ts";

test("permite preparar la transportadora en una contraentrega confirmada", () => {
  assert.equal(
    puedeEditarEnvioPedido({
      estadoPago: "pendiente",
      estadoPedido: "confirmado",
      metodoPago: "contraentrega",
    }),
    true
  );
});

test("permite guardar la logística de un pago Wompi aprobado", () => {
  assert.equal(
    puedeEditarEnvioPedido({
      estadoPago: "aprobado",
      estadoPedido: "pagado",
      metodoPago: "wompi",
    }),
    true
  );
});

test("permite completar la guía mientras el pedido está preparando o enviado", () => {
  for (const estadoPedido of ["preparando", "enviado"]) {
    assert.equal(
      puedeEditarEnvioPedido({
        estadoPago: "pendiente",
        estadoPedido,
        metodoPago: "contraentrega",
      }),
      true
    );
  }
});

test("rechaza pedidos Wompi sin pago aprobado", () => {
  assert.equal(
    puedeEditarEnvioPedido({
      estadoPago: "pendiente",
      estadoPedido: "preparando",
      metodoPago: "wompi",
    }),
    false
  );
});

test("bloquea cambios después de entregar o cancelar", () => {
  for (const estadoPedido of ["entregado", "cancelado"]) {
    assert.equal(
      puedeEditarEnvioPedido({
        estadoPago: "aprobado",
        estadoPedido,
        metodoPago: "wompi",
      }),
      false
    );
  }
});
