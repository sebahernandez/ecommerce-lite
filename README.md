# DreamBed - E-commerce de Almohadas y Ropa de Cama Premium

E-commerce profesional para la venta de almohadas y ropa de cama con sistema de cotización por WhatsApp. Diseño moderno, limpio y orientado a la venta de productos físicos.

## Características

- **Diseño de E-commerce Profesional**: UI moderna orientada a la venta de productos, no a reservas
- **Responsive Design**: Optimizado para dispositivos móviles, tablets y desktop
- **Sistema de Carrito Inteligente**: Carrito de compras con persistencia en localStorage
- **Integración WhatsApp**: Envío directo de cotizaciones por WhatsApp
- **Animaciones Suaves**: Transiciones y efectos visuales profesionales
- **Notificaciones en Tiempo Real**: Feedback visual al agregar productos
- **Filtros de Categorías**: Navegación rápida por tipos de productos
- **Cards de Productos Atractivas**: Diseño optimizado para conversión

## Tecnologías

- **Astro 5.16.6**: Framework web moderno y rápido
- **Tailwind CSS v4**: Utility-first CSS framework
- **TypeScript**: Tipado estático para mayor seguridad
- **Vanilla JavaScript**: Lógica del carrito sin dependencias
- **Sistema de Componentes Reutilizables**: Arquitectura modular

## Instalación y Uso

1. Instalar dependencias:
```bash
npm install
```

2. Iniciar servidor de desarrollo:
```bash
npm run dev
```

3. Compilar para producción:
```bash
npm run build
```

4. Vista previa de producción:
```bash
npm run preview
```

## Personalización

### Cambiar el número de WhatsApp

Edita el archivo `src/scripts/cart.js` en la línea 118:

```javascript
const phoneNumber = '1234567890'; // Cambiar por tu número de WhatsApp
```

El formato debe ser el código de país seguido del número sin espacios ni caracteres especiales.
Ejemplo: Para México `+52 1 55 1234 5678` sería `5215512345678`

### Modificar los productos

Los productos están en `src/data/Products.json`. Modifica o agrega productos:

```json
[
  {
    "id": 1,
    "name": "Nombre del producto",
    "description": "Descripción detallada del producto",
    "price": 49.99,
    "image": "https://example.com/image.jpg",
    "category": "Almohadas"
  }
]
```

### Cambiar colores del tema

Los colores están definidos en `tailwind.config.mjs` y como clases de Tailwind:

- **Primario**: `indigo-600` / `purple-600` (gradientes)
- **Secundario**: `gray-900`
- **Acentos**: `green-500` (WhatsApp), `red-500` (alertas)

Para cambiar los colores del gradiente principal, busca y reemplaza:
- `from-indigo-600 to-purple-600`
- `bg-indigo-600` / `hover:bg-indigo-700`

### Personalizar textos

- **Nombre de la empresa**: `src/components/Header.astro` y `src/components/Footer.astro`
- **Título del Hero**: `src/components/Hero.astro`
- **Información de contacto**: `src/components/Footer.astro`

### Cambiar imágenes de productos

Las imágenes actuales son de Unsplash. Puedes:

1. Usar tus propias imágenes guardándolas en `public/images/`
2. Actualizar las URLs en `src/data/Products.json`:
```json
"image": "/images/mi-producto.jpg"
```

## Estructura del Proyecto

```
/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Header.astro         # Header de e-commerce con carrito
│   │   ├── Footer.astro         # Footer moderno oscuro
│   │   ├── Hero.astro           # Hero con showcase de productos
│   │   ├── Products.astro       # Sección de productos con filtros
│   │   ├── ProductCard.astro    # Card de producto optimizada
│   │   ├── CartModal.astro      # Modal del carrito mejorado
│   │   └── PaymentMethods.astro # Métodos de pago
│   ├── data/
│   │   └── Products.json        # Base de datos de productos
│   ├── layouts/
│   │   └── Layout.astro         # Layout principal
│   ├── pages/
│   │   └── index.astro          # Página principal
│   ├── scripts/
│   │   └── cart.js              # Lógica del carrito
│   └── styles/
│       └── globals.css          # Estilos globales y animaciones
├── tailwind.config.mjs          # Configuración de Tailwind
├── package.json
└── README.md
```

## Características del Carrito

El sistema de carrito incluye:

- Agregar productos con un clic
- Ver resumen de productos seleccionados
- Eliminar productos del carrito
- Cálculo automático del total
- Persistencia entre sesiones (localStorage)
- Notificaciones al agregar productos
- Contador de productos en el header

## Funcionalidad de WhatsApp

Al hacer clic en "Solicitar Cotización por WhatsApp", se abrirá WhatsApp con un mensaje pre-formateado que incluye:

- Lista de productos seleccionados
- Cantidad de cada producto
- Precio unitario y subtotales
- Total estimado
- Mensaje personalizable

## Componentes Principales

### Header
- Logo con icono
- Navegación responsive
- Búsqueda (placeholder)
- Botón de WhatsApp
- Carrito con contador
- Menú móvil

### Hero
- Diseño de showcase de productos
- CTAs prominentes
- Indicadores de confianza
- Badges de categorías
- Animaciones fluidas

### ProductCard
- Imagen con hover zoom
- Badge de categoría
- Rating de estrellas
- Precio destacado
- Botón de agregar al carrito
- Vista rápida (placeholder)

### CartModal
- Lista de productos
- Control de cantidad
- Cálculo de totales
- Botón de WhatsApp
- Estado vacío atractivo
- Persistencia en localStorage

## Próximas Mejoras Sugeridas

- [ ] Panel de administración para gestionar productos
- [ ] Sistema de búsqueda funcional
- [ ] Filtros de categorías activos
- [ ] Galería de imágenes por producto
- [ ] Sistema de reseñas y ratings reales
- [ ] Sistema de favoritos/wishlist
- [ ] Integración con pasarela de pago
- [ ] Blog/Sección de consejos de descanso
- [ ] Sistema de cupones de descuento
- [ ] Comparador de productos

## Soporte

Para cualquier duda sobre Astro, consulta la [documentación oficial](https://docs.astro.build).

## Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.
