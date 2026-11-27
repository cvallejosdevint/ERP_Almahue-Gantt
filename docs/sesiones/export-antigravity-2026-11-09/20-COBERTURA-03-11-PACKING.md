# Cobertura código · acuerdos 03/11 + packing 05/11

Fuente: [Cobertura 03/11 + packing](7f044369-c560-4f0d-8ead-f38e33f91847)

| # | Ítem | Veredicto |
|---|---|---|
| 23 | No reabrir periodo desde Traspaso | CUBIERTO |
| 24 | Wizard reversa motivo + 2 VºBº | CUBIERTO |
| 25 | Grilla proformas mes exacto | CUBIERTO |
| 26 | Libro Compras gate OC/Proforma | CUBIERTO |
| 27 | Solo última guía ajusta madre | CUBIERTO |
| 28 | Calce por código artículo | CUBIERTO |
| 37 | Recetas packing + reparto | CUBIERTO |
| 38 | Promedio ponderado (no FIFO) | CUBIERTO |
| 39 | Stock al confirmar **con** adjuntos/fotos | **PARCIAL** |

## Gap #39

`confirmarGuiaInsumoRecibida` mueve stock al confirmar pero **no exige** adjuntos. Front habilita Confirmar sin foto.

Fix: BadRequest si no hay adjuntos + disabled en UI.
