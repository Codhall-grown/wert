# PoloCraft — CHECKLIST_PRUEBAS

Pruebas funcionales del flujo completo (Fases 0 → 5A). Ejecutar en el entorno desplegado
(o en local con `npm run dev`). Marca cada paso.

## 1. Autenticación (Fase 1)
- [ ] **Registro**: crear cuenta nueva; si Supabase pide confirmación por correo, se avisa.
- [ ] **Login**: iniciar sesión con la cuenta creada.
- [ ] **Rutas protegidas**: sin sesión, `/dashboard` redirige a `/login`.
- [ ] **Rol admin**: `/admin` redirige a `/dashboard` si el usuario no es admin; entra si lo es.
- [ ] **Logout**: cerrar sesión vuelve al inicio.

## 2. Catálogo y producto (Fase 2)
- [ ] **Catálogo** (`/catalog`): se cargan productos reales desde Supabase.
- [ ] **Filtros**: por categoría y por material funcionan.
- [ ] **Búsqueda**: filtra por nombre/material.
- [ ] **Producto** (`/product/<slug>`): carga variantes, colores, tallas y precio por volumen.
- [ ] **Estado de carga**: se ve el spinner mientras carga.
- [ ] **Estado vacío / error**: si no hay datos o falla, se muestra mensaje controlado.

## 3. Configurador y diseños (Fase 3)
- [ ] **Configurador**: abrir desde un producto (precarga tipo/material/color).
- [ ] **Subir logo**: el logo aparece sobre el polo.
- [ ] **Mover / escalar / rotar** logo con arrastre y deslizadores.
- [ ] **Texto**: agregar, cambiar color, mover/escalar/rotar; eliminar.
- [ ] **Guardar diseño**: requiere sesión; sube logo + genera **preview PNG** a Storage.
- [ ] **Recuperar/Editar**: `/dashboard → Diseños` muestra el preview; **Editar** reabre el diseño.

## 4. Carrito (Fase 0/3)
- [ ] **Agregar al carrito** desde configurador o producto.
- [ ] **Preview del diseño** visible en el carrito.
- [ ] **Persistencia**: recargar la página mantiene el carrito.
- [ ] **Cantidades** y **eliminar** funcionan; precios por volumen aplican.

## 5. Checkout y pedido (Fase 4)
- [ ] **Auth en checkout**: sin sesión, al confirmar redirige a `/login`.
- [ ] **Envío**: nombre, teléfono, distrito, dirección, referencia y **notas**.
- [ ] **Crear pedido**: se genera con número real `PC-#####`.
- [ ] **order_items**: cada producto del carrito queda guardado.
- [ ] **designId y previewUrl** se conservan en los ítems con diseño.
- [ ] **Carrito se vacía** tras crear el pedido.

## 6. Pagos (Fase 5A)
- [ ] **Visa**: método *Tarjeta* → modal Culqi → tarjeta de prueba `4111 1111 1111 1111`,
      fecha futura, CVV `123` → estado **Pagado**.
- [ ] **Mastercard**: tarjeta de prueba de Culqi → **Pagado**.
- [ ] **Yape (vía Culqi)**: flujo Yape en modo test.
- [ ] **Transferencia**: pedido queda **pendiente** (método alternativo).
- [ ] **Contra entrega**: pedido **pendiente** + recargo S/5.
- [ ] **Estado de pago** se guarda (`payment_status`, `transaction_id`, referencia).
- [ ] **Pago rechazado**: el pedido permanece registrado como **pendiente** y se ve el error.

## 7. Dashboard cliente (Fase 4/5A)
- [ ] **Mis pedidos**: lista real con estado y **badge de pago**.
- [ ] **Detalle**: productos, línea de tiempo del estado y dirección.

## 8. Panel admin (Fase 4/5A)
- [ ] **Pedidos**: tabla con todos los pedidos reales y filtros por estado.
- [ ] **Detalle**: cliente, entrega, pago (con referencia de Culqi), productos e **historial**.
- [ ] **Cambiar estado**: recibido → en producción → listo → en reparto → entregado (o cancelado).
- [ ] **Historial**: cada cambio queda registrado automáticamente.

## 9. Robustez (transversal)
- [ ] **Errores visibles**: mensajes claros ante fallos (no pantallas en blanco).
- [ ] **Estados de carga**: spinners en catálogo, diseños y pedidos.
- [ ] **Estados vacíos**: mensajes cuando no hay diseños/pedidos.
- [ ] **Diseño visual** intacto en todas las pantallas.
