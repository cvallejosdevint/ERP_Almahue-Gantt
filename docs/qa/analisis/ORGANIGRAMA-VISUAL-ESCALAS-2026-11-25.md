# Analisis visual organigrama vs correo MJ (25/11/2026)

Fuentes: `transcripcion-cajas.md` (correo 18/11), transcripcion 18/11, `organigrama-sync.ts`, pruebas `escala-aprobaciones-organigrama-mj.mjs`.

## Resultado pruebas escala (Playwright)

18 casos PASS en Compras, Insumos y Contratistas (preview cadena + API). Ajustes al plan: Comex usa Francisco Villela como primer visor en datos QA; Bruno Lagos emite contratistas sin escalar a el mismo en montos bajos.

## Imagen 1: tramos 3.1 / 3.2 sin Hasta entre R2 y R4

### Por que ocurrio

1. **PDF MJ** coloca a Ivan (Supply) y Miriam (Calidad) como **jefaturas nivel 2 sin montos** (`transcripcion-cajas.md` huecos: no hay topes en el PDF).
2. En seed/local quedaron como `tieneAprobacion: false` (solo emision) pero con `modalidadEscala: ESCALONADO` o mezclados en el estrato de jefaturas.
3. La UI pintaba **cualquier** par en modo ESCALONADO como "Escala secuencial interna" con flechas, aunque el eslabon fuera **Solo Emision (sin visacion)**. Eso es decoracion erronea: no hay Hasta que escalar.

### Como reacciona el motor (runtime)

`syncOrganigramaToEscalas` **solo crea nodos** para cargos con `tieneAprobacion: true` y gente asignada. Los solo emision entran al grupo como emisores, **no** como pasos PIN.

Si Elena (Comex) emite 2 MM, la cadena sube por **visadores** (Francisco > Martin > Nicolas segun topes QA), **sin** pasar por Miriam/Ivan.

### Correccion aplicada (25/11)

- Clasificacion UI: solo emision fuera de bloques OR/AND/ESCALA.
- Escala secuencial solo si `tieneAprobacion` y, al guardar, exige Hasta CLP.
- Bloque aparte "Solo emision" sin flechas de escalamiento.
- Jefaturas R2/R3 sin visacion van a **Jerarquia organizacional** sobre visadores con Hasta; solo R4 al pie como emisores operativos (no debajo de coordinadores).

## Imagen 2: Rango 4 sin tope arriba de subarea Comex con tope

### Por que ocurrio

1. **Orden de pintado:** en la columna Gerencia Comercial se dibujaba primero el estrato Rango 4 (Maximiliano coordinador) y **despues** la subarea Comercio Exterior (Francisco con Hasta).
2. Eso invierte la lectura operativa: el visador Comex esta **abajo** del emisor R4, aunque en el PDF el coordinador es **nivel 3** bajo Supply y Comex es **rama hermana**.

### Motor

No confunde escalas: Francisco esta en **grupo Comercio Exterior - Compras**; Maxi no genera nodo. El problema era **solo visual**.

### Correccion aplicada

Subareas anidadas se renderizan **antes** del bloque "Solo emision" de la rama padre.

## Area/jefatura independiente (control)

Cada **rama jerarquica** (area o subarea) es unidad de control aislada:

- Hasta CLP y emisor mas bajo se calculan solo con `cargoJerarquico` de **esa rama** (`ramaId`), sin mezclar Contabilidad con Capital Humano ni Comercial con Comex.
- Columna del organigrama = una rama; validacion API en create/update filtra por `ramaId`.
- Varios analistas R4 en la misma subarea comparten el mismo techo de rango; hermanas (subareas) muestran emisores **en paralelo** al pie del padre (cada columna repite jefaturas de su rama + R4), no apilados.
- Sync a escalas/grupos sigue `modulos` y nombre de area por rama (`organigrama-sync`).

## Alineacion correo MJ

| Regla MJ / transcripcion | Implementacion |
| --- | --- |
| Hasta en el **eslabon**, no en persona (#29 transcripcion gana) | `CargoJerarquico.topeClp` + sync a `NodoEscalaAprobacion` |
| PDF sin cifras | Topes QA locales; no inventar en produccion |
| Jefaturas Comercial (Supply, Calidad, Comex) son **referencia organizacional** | Pueden estar sin visacion y sin modulo hasta que MJ defina topes |
| Cadena por **jefatura del emisor** y monto (#31) | `approval-engine` + preview wizard |
| Subarea Comex enlaza pie padre si comparte modulo Compras | `subareaEnlazaVisacionPiePadre` en sync |

## Preguntas objetivas para QA visual del organigrama

Usar como checklist en Admin > Organigrama (Modo real, EMP-EXPORT):

1. ¿Hay algun bloque "Escala secuencial" donde **todos** los eslabones digan Solo Emite?
2. ¿Hay visador con `tieneAprobacion` y **sin** Hasta CLP en modulo Compras/Insumos/Contratistas?
3. ¿Subarea con modulo Compras muestra al menos un visador con Hasta antes que emisores R4 del padre?
4. ¿Jefaturas paralelas del PDF (Pia, JT, Supply) aparecen en **paralelo**, no en cadena vertical ficticia?
5. ¿Martin (R2 Comercial) concentra escalamiento cuando el monto supera topes de jefaturas hijas?
6. ¿Gerencias multi-modulo (GAF/Comercial) muestran trio Compras+Insumos+Contratistas donde corresponde?
7. ¿Cargo vacante oculto o marcado sin romper la cadena del simulador?
8. ¿Misma persona no aparece en dos eslabones visibles?
9. ¿Simulador con monto 150k / 2M / 15M coincide con preview OC del emisor del PDF?
10. ¿Comex sin Pia como visador cuando el dato QA usa Export Manager (validar con MJ)?