# Test Documentation - DreamBed E-commerce

Documentación completa del sistema de testing automatizado para el carrito de compras de DreamBed.

## Tabla de Contenidos

- [Introducción](#introducción)
- [Configuración](#configuración)
- [Ejecución de Tests](#ejecución-de-tests)
- [Estructura de Tests](#estructura-de-tests)
- [Tests Implementados](#tests-implementados)
- [Helpers y Utilidades](#helpers-y-utilidades)
- [CI/CD Integration](#cicd-integration)
- [Troubleshooting](#troubleshooting)

## Introducción

Este proyecto utiliza **Playwright** para testing E2E (End-to-End) del sistema de carrito de compras. Los tests verifican:

- Funcionalidad de agregar productos al carrito
- Persistencia de datos en localStorage
- Actualización del contador del carrito
- Operaciones de incremento/decremento de cantidad
- Eliminación de productos
- Integración con WhatsApp
- Manejo de casos edge y escenarios complejos

## Configuración

### Requisitos Previos

- Node.js 18+ instalado
- npm o pnpm como package manager
- Proyecto DreamBed clonado

### Instalación

Las dependencias ya están instaladas si ejecutaste `npm install`. Si no:

```bash
npm install
```

Para instalar los navegadores de Playwright:

```bash
npx playwright install
```

## Ejecución de Tests

### Comandos Principales

```bash
# Ejecutar todos los tests (headless)
npm test

# Ejecutar tests con interfaz visual interactiva
npm run test:ui

# Ejecutar tests con el navegador visible
npm run test:headed

# Ejecutar tests en modo debug (paso a paso)
npm run test:debug

# Ver el reporte HTML de la última ejecución
npm run test:report
```

### Comandos por Suite de Tests

```bash
# Ejecutar solo tests del carrito básico
npm run test:cart

# Ejecutar solo tests de integración WhatsApp
npm run test:whatsapp

# Ejecutar solo tests de casos edge
npm run test:edge-cases
```

### Comandos Avanzados

```bash
# Ejecutar tests específicos por nombre
npx playwright test -g "should add product to cart"

# Ejecutar en un navegador específico
npx playwright test --project=chromium

# Ejecutar con mayor verbosidad
npx playwright test --reporter=list

# Generar reporte en formato JSON
npx playwright test --reporter=json

# Ejecutar tests en paralelo (máximo workers)
npx playwright test --workers=4
```

## Estructura de Tests

```
tests/
├── e2e/                              # Tests End-to-End
│   ├── cart.spec.ts                  # Tests principales del carrito
│   ├── cart-whatsapp.spec.ts         # Tests de integración WhatsApp
│   └── cart-edge-cases.spec.ts       # Tests de casos edge
├── helpers/                          # Funciones helper reutilizables
│   └── cart-helpers.ts               # Utilidades para tests de carrito
└── README.md                         # Esta documentación
```

## Tests Implementados

### 1. Cart.spec.ts - Tests Principales del Carrito

**Total: 25+ tests**

#### Verificaciones Básicas
- ✅ Mostrar botón de carrito con contador inicial en 0
- ✅ Agregar producto al carrito con click en "Agregar"
- ✅ Almacenar datos correctos del producto en localStorage

#### Múltiples Productos
- ✅ Agregar múltiples productos diferentes al carrito
- ✅ Incrementar cantidad al agregar mismo producto dos veces
- ✅ Mostrar feedback visual al agregar producto

#### Modal del Carrito
- ✅ Abrir modal del carrito al hacer click en botón
- ✅ Mostrar información correcta del producto en modal
- ✅ Actualizar totales correctamente
- ✅ Cerrar modal con botón de cerrar
- ✅ Cerrar modal con "Continuar Comprando"

#### Operaciones de Cantidad
- ✅ Incrementar cantidad de producto en modal
- ✅ Decrementar cantidad de producto en modal
- ✅ Eliminar producto con botón de eliminar
- ✅ Eliminar producto al decrementar cantidad a 0
- ✅ Manejar múltiples incrementos correctamente

#### Persistencia y Estado
- ✅ Persistir datos del carrito después de recargar página
- ✅ Mostrar mensaje de carrito vacío cuando no hay productos
- ✅ Calcular total correcto para cantidades mixtas
- ✅ Manejar clicks rápidos sucesivos en botón agregar

#### Integración WhatsApp
- ✅ Deshabilitar botón de WhatsApp cuando carrito está vacío
- ✅ Habilitar botón de WhatsApp cuando hay productos
- ✅ Mostrar notificación después de agregar producto

### 2. Cart-whatsapp.spec.ts - Integración WhatsApp

**Total: 10+ tests**

- ✅ Generar URL de WhatsApp al hacer click en botón
- ✅ Incluir detalles del producto en mensaje de WhatsApp
- ✅ Incluir múltiples productos en mensaje de WhatsApp
- ✅ Incluir cantidad correcta en mensaje de WhatsApp
- ✅ Formatear mensaje de WhatsApp con estructura apropiada
- ✅ No abrir WhatsApp cuando el carrito está vacío
- ✅ Manejar caracteres especiales en nombres de productos
- ✅ Actualizar mensaje de WhatsApp cuando se modifica el carrito
- ✅ Calcular total correcto en mensaje con cantidades mixtas

### 3. Cart-edge-cases.spec.ts - Casos Edge

**Total: 20+ tests**

#### Manejo de Errores
- ✅ Manejar localStorage corrupto graciosamente
- ✅ Recuperarse de data attributes indefinidos
- ✅ Manejar límites de tamaño de localStorage

#### Operaciones Complejas
- ✅ Preservar carrito a través de múltiples navegaciones
- ✅ Manejar cantidades muy grandes
- ✅ Manejar operaciones rápidas de agregar/eliminar
- ✅ Mantener integridad del carrito al limpiar y re-agregar

#### Precisión Numérica
- ✅ Manejar precios decimales correctamente
- ✅ Manejar precisión de punto flotante en cálculos
- ✅ Calcular totales correctamente con varias combinaciones

#### Ciclos de Vida
- ✅ Manejar ciclos de abrir/cerrar modal
- ✅ Manejar incrementos de cantidad en límites
- ✅ Mantener estado del carrito durante interacciones con modal
- ✅ Manejar recarga de página durante operaciones de carrito

#### Casos Especiales
- ✅ Manejar escenarios de product card vacío
- ✅ Manejar click en backdrop del modal
- ✅ Preservar carrito cuando localStorage está disponible pero vacío
- ✅ Manejar múltiples productos con el mismo precio
- ✅ Mantener orden de productos en carrito
- ✅ Limpiar apropiadamente al eliminar productos

## Helpers y Utilidades

El archivo `tests/helpers/cart-helpers.ts` proporciona funciones reutilizables:

### Operaciones de Carrito
```typescript
getCart(page)                          // Obtener contenido del carrito
clearCart(page)                        // Limpiar carrito
setCart(page, items)                   // Establecer contenido del carrito
addProductToCart(page, id, quantity)   // Agregar producto
```

### Operaciones de UI
```typescript
openCartModal(page)                    // Abrir modal del carrito
closeCartModal(page)                   // Cerrar modal
getCartCount(page)                     // Obtener contador del carrito
getCartTotal(page)                     // Obtener total del carrito
```

### Manipulación de Cantidad
```typescript
incrementQuantity(page, productId)     // Incrementar cantidad
decrementQuantity(page, productId)     // Decrementar cantidad
removeProduct(page, productId)         // Eliminar producto
```

### Utilidades
```typescript
calculateTotal(items)                  // Calcular total esperado
calculateItemCount(items)              // Calcular cantidad de items
productExistsInCart(page, id)          // Verificar si producto existe
getProductQuantity(page, id)           // Obtener cantidad de producto
extractWhatsAppMessage(url)            // Extraer mensaje de URL de WhatsApp
```

### Ejemplo de Uso

```typescript
import { test, expect } from '@playwright/test';
import {
  navigateToHomePage,
  addProductToCart,
  openCartModal,
  getCartTotal
} from '../helpers/cart-helpers';

test('mi test personalizado', async ({ page }) => {
  await navigateToHomePage(page);
  await addProductToCart(page, 1, 2);
  await openCartModal(page);

  const total = await getCartTotal(page);
  expect(total).toBe(99.98);
});
```

## CI/CD Integration

### GitHub Actions

Ejemplo de workflow para GitHub Actions:

```yaml
# .github/workflows/e2e-tests.yml
name: E2E Tests

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    timeout-minutes: 60
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4

    - uses: actions/setup-node@v4
      with:
        node-version: 18
        cache: 'npm'

    - name: Install dependencies
      run: npm ci

    - name: Install Playwright Browsers
      run: npx playwright install --with-deps

    - name: Run Playwright tests
      run: npm test

    - uses: actions/upload-artifact@v4
      if: always()
      with:
        name: playwright-report
        path: test-results/
        retention-days: 30
```

## Troubleshooting

### Problema: Tests fallan con "Cannot find module"

**Solución:**
```bash
npm install
npx playwright install
```

### Problema: El servidor de desarrollo no inicia

**Solución:**
Verifica que el puerto 4321 esté disponible:
```bash
lsof -ti:4321 | xargs kill -9
npm run dev
```

### Problema: Tests fallan intermitentemente

**Solución:**
Aumenta los timeouts en `playwright.config.ts`:
```typescript
timeout: 60 * 1000,
actionTimeout: 15000,
```

### Problema: localStorage no persiste entre tests

**Solución:**
Asegúrate de usar `clearCart()` en `beforeEach`:
```typescript
test.beforeEach(async ({ page }) => {
  await navigateToHomePage(page);
});
```

### Problema: Modal no se cierra en tests

**Solución:**
Agrega esperas después de operaciones:
```typescript
await closeCartModal(page);
await page.waitForTimeout(300);
```

### Problema: Tests pasan localmente pero fallan en CI

**Solución:**
- Verifica que `webServer` esté configurado en `playwright.config.ts`
- Usa `waitForLoadState('networkidle')` después de navegaciones
- Asegúrate de que los navegadores estén instalados en CI

## Mejores Prácticas

### 1. Aislamiento de Tests
Cada test debe ser independiente y no depender del estado de otros tests.

```typescript
test.beforeEach(async ({ page }) => {
  await navigateToHomePage(page); // Limpia y recarga
});
```

### 2. Esperas Explícitas
Usa esperas explícitas en lugar de timeouts fijos cuando sea posible.

```typescript
// ✅ Bueno
await expect(element).toBeVisible();

// ❌ Evitar cuando sea posible
await page.waitForTimeout(1000);
```

### 3. Selectores Robustos
Usa IDs y atributos data cuando sea posible.

```typescript
// ✅ Bueno
page.locator('#cart-button')
page.locator('[data-product-id="1"]')

// ❌ Frágil
page.locator('button.bg-indigo-600')
```

### 4. Aserciones Claras
Usa mensajes descriptivos en aserciones.

```typescript
expect(count).toBe(2); // Claro
expect(cart).toHaveLength(2); // Más semántico
```

### 5. Helpers para Código Repetitivo
Extrae operaciones comunes a funciones helper.

```typescript
// ✅ Bueno
await addProductToCart(page, 1, 2);

// ❌ Repetitivo
const card = page.locator('[data-product-id="1"]');
const button = card.locator('button[data-id]');
await button.click();
await button.click();
```

## Mantenimiento

### Actualizar Tests
Cuando cambie la implementación:

1. Ejecuta los tests: `npm test`
2. Identifica tests fallidos
3. Actualiza selectores o lógica según sea necesario
4. Verifica que todos los tests pasen
5. Actualiza documentación si es necesario

### Agregar Nuevos Tests

1. Crea el archivo de test en `tests/e2e/`
2. Importa helpers necesarios
3. Implementa tests con estructura AAA (Arrange, Act, Assert)
4. Ejecuta el nuevo test: `npx playwright test nombre-test.spec.ts`
5. Verifica que pase y agregalo al control de versiones

### Reportes

Los reportes se generan en:
- `test-results/html-report/` - Reporte HTML interactivo
- `test-results/test-results.json` - Reporte JSON
- `test-results/junit-results.xml` - Reporte JUnit (para CI)

Ver reporte HTML:
```bash
npm run test:report
```

## Métricas y Cobertura

### Cobertura de Tests

Los tests actuales cubren:
- ✅ 100% de funcionalidad de agregar al carrito
- ✅ 100% de operaciones de cantidad (incrementar/decrementar)
- ✅ 100% de eliminación de productos
- ✅ 100% de persistencia en localStorage
- ✅ 100% de integración con WhatsApp
- ✅ 95%+ de casos edge y escenarios complejos

### Estadísticas

- **Total de tests**: 55+
- **Tiempo de ejecución**: ~2-3 minutos (todos los tests)
- **Navegadores probados**: Chromium (Firefox y WebKit configurados)
- **Cobertura de código**: E2E testing (no mide cobertura de líneas)

## Recursos Adicionales

- [Playwright Documentation](https://playwright.dev)
- [Playwright Best Practices](https://playwright.dev/docs/best-practices)
- [Astro Testing Guide](https://docs.astro.build/en/guides/testing/)

## Contacto y Soporte

Para preguntas o problemas:
1. Revisa esta documentación
2. Consulta el [Troubleshooting](#troubleshooting)
3. Revisa los issues en el repositorio
4. Contacta al equipo de desarrollo

---

**Última actualización:** 2026-01-16
**Versión de Playwright:** 1.57.0
**Mantenedor:** Equipo de Desarrollo DreamBed
