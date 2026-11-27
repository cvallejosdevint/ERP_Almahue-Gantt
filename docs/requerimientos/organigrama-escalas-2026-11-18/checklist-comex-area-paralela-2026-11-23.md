# Comercio exterior como area paralela (sin subarea en pantalla)

Operador: administrador de negocio (`mjrodriguez@almahuexport.cl`). Empresa: ALMAHUE EXPORT SPA.

Objetivo: misma cadena por **cargos y montos** (jefatura comercio exterior > gerente comercial > ...) **sin** colgar el area bajo compras. Reutiliza pantallas existentes; no agrega interruptores nuevos.

## Cuando usar este procedimiento

- Comercio exterior y compras son funciones distintas en operacion.
- La cadena la define el **organigrama de cargos**, no el “pie” del area compras.
- Alternativa a duplicar desde cero: **ajustar** el area comercio exterior ya creado (pasos B).

## A. Modelo nuevo (duplicar compras)

| Paso | Accion en Admin > Organigrama > Esquema de ramas |
| :---: | :--- |
| 1 | En el area **Compras** (o plantilla similar), menu **Duplicar estructura**. |
| 2 | Nombre: **Comercio exterior**. Codigo unico. |
| 3 | **Area superior:** Direccion general (no compras). **Nivel:** 2 (hermana de compras / abastecimiento). |
| 4 | **Modulo de escala:** Compras (un arbol = compras para ordenes de comercio exterior). |
| 5 | Revisar eslabones: conservar jefatura y gerencia; en rango 4 (digitadores) vaciar y asignar analistas del PDF. |
| 6 | Corregir **padre de cargo** si el clon dejo enlaces al area origen (jerarquia Pia > gerente comercial > ...). |
| 7 | Cargar **Hasta** por eslabon (vacios hasta dato MJ; QA puede usar cifras de prueba). |
| 8 | Guardar area y cada cargo tocado (dispara sync escalas). |
| 9 | Vista previa de cadena: monto bajo tope jefatura (solo Pia); monto alto (Pia > Martin). |

## B. Ajuste rapido (area comercio exterior ya existe)

| Paso | Accion |
| :---: | :--- |
| 1 | Editar area **Comercio exterior**: **Area superior** = Direccion general; no compras. |
| 2 | Confirmar modulo = Compras. |
| 3 | Cargos: jefe comercio exterior con padre = gerente comercial. |
| 4 | Sync (guardar o POST sync-escalas si el operador tiene herramienta API). |
| 5 | Repetir pruebas P-ORG-20 / P-ORG-27. |

## C. Digitadores y permisos

| Paso | Accion |
| :---: | :--- |
| 1 | Usuarios rango 4: asignar en el cargo correspondiente del area (no en jefatura). |
| 2 | Rol: al menos lectura (y escritura si crean orden) en modulo **Compras**. |
| 3 | Contabilidad emisora cruzada (Fran): permiso compras + preview con `ramaDocumentoId` comercio exterior (P-ORG-21). |

## D. Pruebas minimo tras cambio

| ID | Criterio |
| :--- | :--- |
| P-ORG-20 | Vista previa orden compras area comercio exterior por monto |
| P-ORG-27 | Sobre tope jefatura aparece gerente comercial |
| P-ORG-23 | Grupo escala nombre coherente con area documento |

## E. No hacer

- No inventar topes definitivos sin MJ.
- No commitear credenciales.
- No usar `admin@` para acreditar paquete organigrama (salvo bootstrap usuarios bloqueado).