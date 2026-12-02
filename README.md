# Operación Trident Storm — Expediente

> **Aplicación web de scrollytelling** que cuenta una misión aérea ficticia sobre una mesa de planificación: una carta de papel donde, al desplazarse, despegan las formaciones, aparecen las amenazas y se trazan a lápiz los enlaces entre ellas.

![Portada](screenshots/01_cover.png)

---

## ✨ Características

- 🗂️ **Portada de expediente** en carpeta de papel manila con sello de clasificación
- 🗺️ **Carta táctica fija** que avanza con el scroll: el desplazamiento mueve el **reloj de la misión** fase a fase
- ✈️ **Despegue y tránsito animados**: cada formación sale de la base y traza su ruta hasta su estación
- ◆ **Amenazas reveladas por severidad**, con círculos de impacto, frente meteorológico y un recuadro «fuera de carta» para las que no tienen posición
- 🔗 **Enlaces a lápiz**: azul continuo = contrarresta, rojo discontinuo = amenaza a; grosor = intensidad. Al pasar el cursor sobre una unidad se aíslan sus enlaces
- ✍️ **Anotaciones a lápiz rojo** generadas a partir de los datos (prioridad 1, unidad más expuesta, disponibilidad limitada)
- 📇 **Fichas** con el detalle completo de cada unidad o amenaza, navegables entre sí
- 📋 **Informe de riesgo** y **anexos** con inventario, registro de amenazas y matriz de riesgo en papel milimetrado
- 📱 **Responsive** — en móvil la carta queda fija arriba y el texto pasa por debajo
- ♿ Marcadores navegables con teclado, forma + trazo además del color, y `prefers-reduced-motion` respetado

---

## 📸 Capturas de Pantalla

### Despegue
El reloj avanza con el scroll; el contador superior refleja cuántas aeronaves están en vuelo.

![Despegue](screenshots/02_takeoff.png)

### Amenazas
Las amenazas aparecen de la más a la menos severa; el radio del círculo es su impacto.

![Amenazas](screenshots/03_threats.png)

### Enlaces
Quién responde a quién: los 22 enlaces trazados sobre la carta.

![Enlaces](screenshots/04_links.png)

### Ficha
Clic en cualquier unidad o amenaza abre su ficha.

![Ficha](screenshots/05_card.png)

### Informe de riesgo

![Informe](screenshots/06_debrief.png)

### Vista Móvil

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

# Regenerar las capturas (con el servidor de desarrollo en marcha)
node scripts/screenshots.mjs
```

La app se abrirá en `http://localhost:5173/`.

---

## 📝 Editar los datos de la misión

Todos los datos son ficticios y están centralizados en un solo archivo:

```
src/data/mission.json
```

| Sección | Qué contiene |
|---|---|
| `mission` | Nombre en clave, estado, fases (con horas), KPIs |
| `assets` | Unidades aliadas con tipo, estado, disponibilidad y `position` (en % de la carta) |
| `threats` | Amenazas con severidad, probabilidad, impacto, zona y `position` opcional. Sin `position` se anotan «fuera de carta»; el tipo `weather` se dibuja como frente |
| `relations` | Enlaces entre unidades y amenazas: qué contrarresta qué, y qué amenaza a qué |
| `assessment` | Nivel de riesgo global y conclusiones finales |

Los textos de cada capítulo y las anotaciones a lápiz se calculan a partir de estos datos.

---

## 🏗️ Stack Técnico

| Tecnología | Uso |
|---|---|
| **React 19** + **TypeScript** | Framework y tipado estricto |
| **Vite 8** | Bundler y dev server |
| **Tailwind CSS v4** | Sistema de estilos |
| **Framer Motion** | Entrada de portada y fichas |
| **SVG a mano** | Carta, enlaces y matriz de riesgo, sin librerías de gráficos |

---

## 📁 Estructura del Proyecto

```
src/
├── components/
│   └── Navigation.tsx    # Pestañas de archivador + barra de progreso
├── data/
│   └── mission.json      # ⬅️ TODOS los datos de la misión aquí
├── hooks/
│   └── useUtils.ts       # Sección activa, progreso de lectura, progreso de la historia
├── story/
│   ├── timeline.ts       # Capítulos, coreografía (todo es función del scroll), reloj, geometría
│   ├── Cover.tsx         # Portada del expediente
│   ├── Storyboard.tsx    # Capítulos + carta fija con reloj y contadores
│   ├── ChartTable.tsx    # La carta SVG: unidades, amenazas, enlaces, notas a lápiz
│   ├── DossierCard.tsx   # Ficha de detalle
│   ├── Debrief.tsx       # Informe de riesgo
│   └── Annexes.tsx       # Inventario, registro de amenazas, matriz de riesgo
├── types/
│   └── index.ts          # Tipos TypeScript
├── App.tsx
├── main.tsx
└── index.css             # Papel, tinta, sellos, tipografías
```

---

## 🎨 Paleta

| Color | Hex | Uso |
|---|---|---|
| Papel | `#F1EBDD` | Fondo |
| Papel claro | `#F8F4EA` | Hojas y carta |
| Manila | `#E6D3A3` | Carpeta y pestañas |
| Tinta | `#22252B` | Texto y trazos |
| Azul aliado | `#2A5DA8` | Unidades propias, «contrarresta» |
| Rojo hostil | `#B3261E` | Amenazas, «amenaza a», sellos y notas |

Azul y rojo están validados para daltonismo sobre el papel; además, aliado = rectángulo y trazo continuo, hostil = rombo y trazo discontinuo, de modo que el color nunca es la única pista.

Tipografías: Special Elite (máquina de escribir), IBM Plex Mono (datos), Source Serif 4 (texto), Caveat (lápiz).

---

## ⚠️ Disclaimer

> Todos los datos, nombres, ubicaciones, unidades y sistemas que aparecen en esta aplicación son **completamente ficticios**. Cualquier parecido con operaciones, equipos o situaciones reales es pura coincidencia. Esta aplicación es una demostración de diseño de interfaz de usuario.

---

## 📄 Licencia

MIT
