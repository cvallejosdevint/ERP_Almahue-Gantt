# Reunion Almahue / GoSocket - 15/12/2026 (Minuta)

| Parametro | Detalle |
|---|---|
| **Fecha** | 15/12/2026 (martes), grabacion `12:18` (00:11:53) |
| **Fuente** | `C:\Users\c\Videos\Screen Recordings\Screen Recording 2026-12-15 121840.mp4` |
| **Copia workspace** | `docs/reuniones/medios/screen-recordings/` (gitignored) |
| **Transcripcion** | [`transcripcion-2026-12-15-gosocket.md`](../transcripciones/transcripcion-2026-12-15-gosocket.md) |
| **Modelo STT** | faster-whisper `large-v3` cuda float16 + lexico ERP |

**Sala:** Pablo Rodriguez (GoSocket), Maria Jesus Rodriguez, Carlos. Teams. Tema: flujo de acuses comerciales (codigos 32 / 30 / 34), no el recorrido del ERP.

Si esta minuta y la transcripcion chocan, **gana la transcripcion**.

---

## 1. Orden de acuses: 32, despues 30, despues 34 `[03:27 - 06:27]`

* No se puede disparar el **30** directo. Sin el paso anterior el API responde que no puede. `[03:33]`, `[03:44]`
* Orden acordado del camino de aceptacion: **32** (acuse comercial) > **30** (recepcion de mercaderia / recibo de bienes o prestacion) > **34**. `[05:51]`, `[06:04]`, `[06:12]`
* **Nota 17/12 (PDF Pablo):** los numeros mandan: 32 ERM, 30 ARR, 33 ACD. El 34 es tacito (SII). La sala mezclo nombres; no POSTEar 34.
* En la practica hay dos caminos: **rechazar** o **aceptar**. Hay que seguir el flujo; si no, los codigos siguientes quedan bloqueados. `[06:16]`, `[06:21]`
* Si ya se genero un **rechazo**, no se puede mandar un ERM ni aceptar la mercaderia. Tras aceptar o rechazar el reclamo del contenido, el API bloquea las acciones que ya no corresponden. `[05:13]`, `[05:28]`, `[05:33]`
* El ERP debe usar el **estado del documento** para mostrar solo las acciones disponibles. `[05:45]`
* Los **ACD** tienen como maximo **8 dias** para completar el flujo. Pasado ese plazo el documento se cierra solo (en la grabacion se oye "se factura automaticamente"). Conviene avisar en el ERP cuantos dias le quedan al usuario y que documentos faltan por aceptar o rechazar. `[06:34]`, `[06:48]`, `[07:00]`

## 2. Lo que se intercambian hoy `[02:46 - 07:35]`

* Pablo envia a Carlos, por el chat interno, el documento de consumo del metodo (incluye `chain document status`) y una imagen con los codigos y el orden de los acuses. `[02:46]`, `[04:24]`, `[04:39]`, `[07:07]`
* Carlos regenera las colecciones de Postman (se borraron al cerrar sesion) y en la tarde del 15/12 manda como las estaban generando, para contrastar si se saltaba el paso previo al 30. `[01:57]`, `[04:04]`, `[04:09]`, `[06:27]`
* Si al revisar aparece un problema, Carlos se lo describe a Pablo. `[07:29]`

## 3. Contrato, Acepta y representaciones `[08:10 - 11:02]`

* Contrato: Pablo apura a Cristian y a Maria Jesus. Compliance ya lo esta revisando. Quedan dos o tres puntos; con la ultima respuesta de Almahue deberian poder firmar. **Contrato firmado = luz verde a productivo.** `[08:10]`, `[08:32]`
* Maria Jesus sigue con **Acepta**: abrio otro ticket para la solicitud de documentos historicos. Acepta debe responder costo y si es viable. `[08:32]`, `[09:02]`
* Representaciones graficas: Maria Jesus y Carlos hacen mas pruebas de documento y anotan lo que no cuadre (dato que falta, codigo o contacto que no aparece en el PDF). Pablo **no puede modificar** la representacion una vez en productivo, asi que los cambios se juntan en **un pack** antes de salir. `[09:10]`, `[09:21]`, `[09:31]`, `[10:32]`, `[10:55]`
