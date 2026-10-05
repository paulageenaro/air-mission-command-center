# ⚔️ OPERACIÓN TRIDENT STORM — Panel Táctico de Misión Aérea

> **Aplicación web interactiva tipo scrollytelling** que presenta una misión militar aérea ficticia: activos desplegados, amenazas identificadas, relaciones entre ellos y evaluación de riesgo. Estilo centro de mando / HUD táctico.

![Hero](screenshots/01_hero.png)

---

## ✨ Características

- 🎯 **Hero animado** con radar en tiempo real, reloj UTC en vivo y clasificación de la misión
- 📊 **Resumen de misión** con línea temporal de fases, KPIs animados y mapa táctico SVG
- 🛡️ **Inventario de activos** con filtros por categoría/estado, buscador y panel de detalle lateral
- ⚠️ **Amenazas** con tarjetas de severidad, matriz de riesgo interactiva (probabilidad × impacto) y gráfico de distribución
- 🔗 **Grafo de relaciones** interactivo (React Flow) entre activos y amenazas con resaltado al hover, filtros y tabla de mitigación
- 📋 **Evaluación final** con conclusiones y nivel de riesgo global
- 📱 **Responsive** — funcional en escritorio, tablet y móvil
- 🧭 **Navegación lateral fija** con indicador de sección activa y barra de progreso de scroll

---

## 📸 Capturas de Pantalla

### Resumen de la Misión
Objetivo, fases, KPIs con contadores animados y mapa táctico estilizado.

![Resumen](screenshots/02_summary.png)

### Activos Desplegados
Grid filtrable con buscador. Click en una tarjeta abre un panel lateral con detalle completo.

![Activos](screenshots/03_assets.png)

### Amenazas Identificadas
Tarjetas con severidad, probabilidad e impacto. Matriz de riesgo y gráfico de distribución.

![Amenazas](screenshots/04_threats.png)

### Relaciones Activos — Amenazas
Grafo interactivo con React Flow. Aristas verdes = "contrarresta", rojas = "amenazado por". Filtrado por tipo de relación.

![Relaciones](screenshots/05_relations.png)

### Evaluación Final
Nivel de riesgo global y 4 conclusiones operativas.

![Cierre](screenshots/06_closing.png)

### Vista Móvil
Diseño responsive adaptado a pantallas pequeñas.

![Móvil](screenshots/07_mobile.png)

---

## 🚀 Arrancar el proyecto

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Build de producción
npm run build
```

La app se abrirá en `http://localhost:5173/`.

---

## 📝 Editar los datos de la misión

Todos los datos son ficticios y están centralizados en un solo archivo:

```
src/data/mission.json
```

Puedes editar libremente:

| Sección | Qué contiene |
|---|---|
| `mission` | Nombre en clave, estado, fases, KPIs |
| `assets` | Lista de activos (cazas, drones, AWACS, etc.) con nombre, tipo, estado, disponibilidad y posición en el mapa |
| `threats` | Lista de amenazas con tipo, severidad, probabilidad, impacto y zona |
| `relations` | Conexiones entre activos y amenazas: qué contrarresta qué, y qué amenaza a qué |
| `assessment` | Nivel de riesgo global y conclusiones finales |

Los cambios se reflejan inmediatamente con HMR (Hot Module Replacement).

---

## 🏗️ Stack Técnico

| Tecnología | Uso |
|---|---|
| **React 19** + **TypeScript** | Framework y tipado estricto |
| **Vite 8** | Bundler y dev server |
| **Tailwind CSS v4** | Sistema de estilos |
| **Framer Motion** | Animaciones de scroll y transiciones |
| **React Flow** | Grafo interactivo de relaciones |
| **Recharts** | Gráficos de distribución de amenazas |
| **Lucide React** | Iconografía |

---

## 📁 Estructura del Proyecto

```
src/
├── components/          # Componentes reutilizables
│   ├── AnimatedSection.tsx   # Wrapper con animación al scroll
│   ├── HudCard.tsx           # Tarjeta glassmorphism con marcas HUD
│   ├── KpiCard.tsx           # Tarjeta KPI con contador animado
│   ├── Navigation.tsx        # Barra lateral + progreso de scroll
│   └── StatusBadge.tsx       # Badges de estado y barra de disponibilidad
├── data/
│   └── mission.json     # ⬅️ TODOS los datos de la misión aquí
├── hooks/
│   └── useUtils.ts      # Hooks personalizados (scroll, counters, clock...)
├── sections/            # Secciones de la página
│   ├── HeroSection.tsx       # Portada con radar y reloj
│   ├── SummarySection.tsx    # Resumen, fases, KPIs, mapa
│   ├── AssetsSection.tsx     # Grid de activos con filtros y detalle
│   ├── ThreatsSection.tsx    # Amenazas, matriz de riesgo, gráficos
│   ├── RelationsSection.tsx  # Grafo React Flow + tabla resumen
│   └── ClosingSection.tsx    # Evaluación final y footer
├── types/
│   └── index.ts         # Tipos TypeScript (Asset, Threat, Relation...)
├── App.tsx              # Componente raíz
├── main.tsx             # Punto de entrada
└── index.css            # Estilos globales, tema HUD, animaciones
```

---

## 🎨 Paleta de Colores

| Color | Hex | Uso |
|---|---|---|
| Navy 950 | `#0A1628` | Fondo principal |
| Navy 800 | `#102542` | Superficies |
| Navy 700 | `#13294B` | Tarjetas |
| Navy 600 | `#1E3A5F` | Bordes |
| Cian Acento | `#38BDF8` | Elementos destacados |
| Verde | `#22C55E` | Operativo / Bajo |
| Ámbar | `#F59E0B` | Medio / Limitado |
| Rojo | `#EF4444` | Crítico / Alto |

---

## ⚠️ Disclaimer

> Todos los datos, nombres, ubicaciones, unidades y sistemas que aparecen en esta aplicación son **completamente ficticios**. Cualquier parecido con operaciones, equipos o situaciones reales es pura coincidencia. Esta aplicación es una demostración de diseño de interfaz de usuario.

---

## 📄 Licencia

MIT
