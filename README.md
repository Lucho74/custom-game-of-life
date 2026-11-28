# Conway's Game of Life

Trabajo práctico de Lenguajes de Programación. Base con React, TypeScript, Vite y Canvas 2D.

## Desarrollo

Requiere Node.js 22.12+ (o una versión compatible con Vite) y npm.

```sh
npm install
npm run dev
```

```sh
npm run build   # Verificar TypeScript y generar dist/
npm run lint    # Revisar el código con Oxlint
npm run preview # Servir el build localmente
```

## Estructura

```text
src/
├── core/                         # TypeScript puro, independiente de React y Canvas
│   ├── contracts/                # Interfaces compartidas preliminares
│   ├── board/Board.ts
│   ├── rules/GameRules.ts
│   ├── engine/
│   │   ├── SimulationEngine.ts
│   │   └── strategies/
│   │       ├── BasicStrategy.ts
│   │       └── OptimizedStrategy.ts
│   └── controller/
│       ├── SimulationController.ts
│       └── SimulationState.ts
├── components/
│   ├── GameBoard.tsx             # Canvas para visualizar el tablero
│   ├── Controls.tsx
│   └── Statistics.tsx
├── tests/                        # Reservado para las futuras pruebas
├── App.tsx
└── main.tsx
```

## Estado inicial

La interfaz muestra un tablero vacío y controles deshabilitados. Los archivos del
núcleo están reservados para implementar la lógica. Las cinco interfaces de la
planificación están transcritas como propuestas, no como contratos definitivos.
Observer y SimulationState quedan pendientes de diseño. Todavía no hay pruebas
ni un ejecutor de tests configurado.

## Responsabilidades

- Integrante 1: tablero, reglas y condiciones de borde.
- Integrante 2: motor, estrategias de cálculo y optimización (Strategy).
- Integrante 3: controlador, tiempos y notificaciones (Observer).
- Equipo: consensuar contratos, integrar, probar y documentar.

Antes de implementar, acordar coordenadas y bordes, creación del siguiente tablero,
reglas configurables, eventos, significado de reiniciar y acciones permitidas en
ejecución. El cálculo debe preservar el estado original hasta completar la nueva
generación. React comunicará las acciones al controlador y representará su estado;
el núcleo no importará React ni APIs de Canvas.
