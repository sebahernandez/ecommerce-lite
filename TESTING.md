# Guía Rápida de Testing - DreamBed

## Inicio Rápido

### 1. Ejecutar Todos los Tests

```bash
npm test
```

### 2. Ejecutar Tests con UI Visual

```bash
npm run test:ui
```

### 3. Ver Reporte de Resultados

```bash
npm run test:report
```

## Tests Disponibles

### Tests del Carrito Básico
Verifican funcionalidad principal de agregar/remover productos.

```bash
npm run test:cart
```

**Verifica:**
- Agregar productos al carrito
- Actualización del contador
- Persistencia en localStorage
- Incrementar/decrementar cantidades
- Eliminar productos

### Tests de WhatsApp
Verifican la integración con WhatsApp para cotizaciones.

```bash
npm run test:whatsapp
```

**Verifica:**
- Generación de URL de WhatsApp
- Formato de mensaje de cotización
- Inclusión de productos y precios
- Cálculo de totales

### Tests de Casos Edge
Verifican escenarios complejos y manejo de errores.

```bash
npm run test:edge-cases
```

**Verifica:**
- localStorage corrupto
- Cantidades muy grandes
- Operaciones concurrentes
- Precisión de decimales
- Recargas de página

## Comandos Útiles

### Debug de Tests

```bash
# Ejecutar en modo debug (paso a paso)
npm run test:debug

# Ejecutar con navegador visible
npm run test:headed

# Ejecutar un test específico
npx playwright test -g "should add product to cart"
```

### Reportes

```bash
# Ver reporte HTML
npm run test:report

# Generar reporte en formato JSON
npx playwright test --reporter=json

# Generar reporte JUnit (para CI)
npx playwright test --reporter=junit
```

## Estructura de los Tests

```
tests/
├── e2e/
│   ├── cart.spec.ts              # Tests principales (25+ tests)
│   ├── cart-whatsapp.spec.ts     # Tests WhatsApp (10+ tests)
│   └── cart-edge-cases.spec.ts   # Tests edge cases (20+ tests)
├── helpers/
│   └── cart-helpers.ts            # Funciones reutilizables
├── global-setup.ts                # Setup global
├── global-teardown.ts             # Teardown global
└── README.md                      # Documentación detallada
```

## Lo Que Se Prueba

### ✅ Funcionalidad del Carrito

1. **Agregar Productos**
   - Click en botón "Agregar"
   - Actualización de contador
   - Guardado en localStorage
   - Feedback visual

2. **Gestión de Cantidades**
   - Incrementar cantidad
   - Decrementar cantidad
   - Cantidad automática al agregar duplicados
   - Eliminar al llegar a cantidad 0

3. **Modal del Carrito**
   - Abrir/cerrar modal
   - Mostrar productos correctamente
   - Calcular totales
   - Actualizar en tiempo real

4. **Persistencia**
   - Mantener carrito después de recargar
   - Recuperar de localStorage
   - Manejar localStorage corrupto

5. **Integración WhatsApp**
   - Generar mensaje de cotización
   - Incluir todos los productos
   - Calcular totales correctos
   - Formatear mensaje apropiadamente

## Cobertura de Tests

- **Total de tests:** 55+
- **Tiempo de ejecución:** ~2-3 minutos
- **Cobertura funcional:** 100%

### Desglose por Categoría

| Categoría | Tests | Estado |
|-----------|-------|--------|
| Carrito Básico | 25+ | ✅ |
| WhatsApp | 10+ | ✅ |
| Casos Edge | 20+ | ✅ |

## Verificación de Funcionalidades

### ✅ Tests Verifican:

- [x] Agregar producto al hacer click
- [x] Producto se guarda en localStorage con todos los datos
- [x] Contador del carrito se actualiza
- [x] Agregar múltiples productos diferentes
- [x] Incrementar cantidad de producto existente
- [x] Modal se abre y muestra productos
- [x] Totales se calculan correctamente
- [x] Incrementar/decrementar cantidad en modal
- [x] Eliminar producto del carrito
- [x] Persistir carrito después de recargar
- [x] Botón WhatsApp habilitado/deshabilitado según contenido
- [x] Mensaje de WhatsApp incluye todos los productos
- [x] Mensaje de WhatsApp calcula total correcto
- [x] Manejar localStorage corrupto
- [x] Manejar cantidades grandes
- [x] Precisión en cálculos con decimales
- [x] Operaciones concurrentes

## Solución de Problemas Comunes

### Tests no inician

```bash
# Reinstalar dependencias
npm install
npx playwright install
```

### Tests fallan intermitentemente

Aumenta los timeouts en `playwright.config.ts`:
```typescript
timeout: 60 * 1000
```

### Puerto 4321 ocupado

```bash
# Liberar el puerto
lsof -ti:4321 | xargs kill -9
```

### Ver qué pasó en un test fallido

Los tests generan:
- Screenshots de fallos
- Videos de ejecución (en fallos)
- Traces para debugging

Ver el reporte HTML:
```bash
npm run test:report
```

## Mejores Prácticas

### Antes de Hacer Commit

```bash
# 1. Ejecutar todos los tests
npm test

# 2. Verificar que todos pasen
# (Los tests deben pasar 100%)

# 3. Revisar el reporte
npm run test:report
```

### Al Agregar Nuevas Funcionalidades

1. Escribir tests primero (TDD)
2. Implementar la funcionalidad
3. Verificar que tests pasen
4. Hacer commit

### Al Modificar el Carrito

Si modificas:
- ProductCard.astro
- Header.astro
- CartModal.astro
- cart.ts

**Debes:**
1. Ejecutar tests: `npm test`
2. Actualizar tests si es necesario
3. Verificar que todos pasen
4. Actualizar documentación

## Integración Continua (CI/CD)

Los tests se ejecutan automáticamente en:
- Push a rama main/master/develop
- Pull Requests

Ver resultados en:
- GitHub Actions (pestaña "Actions")
- Reportes adjuntos en PRs

## Próximos Pasos

1. ✅ Tests E2E del carrito - **COMPLETADO**
2. ⏳ Tests de performance
3. ⏳ Tests de accesibilidad
4. ⏳ Tests visuales (screenshot comparison)
5. ⏳ Tests de responsive design

## Recursos

- [Documentación Completa](./tests/README.md)
- [Playwright Docs](https://playwright.dev)
- [GitHub Actions Workflow](./.github/workflows/e2e-tests.yml)

## Mantenimiento

Los tests requieren mantenimiento cuando:
- Se modifica la UI del carrito
- Se cambian selectores CSS
- Se agregan nuevas funcionalidades
- Se modifican flujos de usuario

**Responsable:** Equipo de Desarrollo

---

**¿Dudas?** Consulta [tests/README.md](./tests/README.md) para documentación detallada.
