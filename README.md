# Conway's Game of Life

Trabajo práctico de Lenguajes de Programación. React, TypeScript, Vite y Canvas 2D.

## Desarrollo

Requiere Node.js 22.12+ y npm.

```sh
npm install
npm run dev
```

```sh
npm test
npm run build
npm run lint
npm run preview
```

Las pruebas usan el ejecutor nativo de Node y no requieren dependencias adicionales.
El build verifica también los tipos de las pruebas mediante tsconfig.tests.json.

## Estructura

```text
src/
├── core/
│   ├── contracts/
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
│   ├── GameBoard.tsx
│   ├── Controls.tsx
│   └── Statistics.tsx
├── tests/
├── App.tsx
└── main.tsx
```

## Tablero y reglas — integrante 1

Board implementa IBoard y almacena las células en un Uint8Array privado.
Las dimensiones son enteros positivos, fijos durante la vida del tablero.
Las coordenadas son (x, y), con origen (0, 0) y rangos hasta width - 1 y height - 1.

```ts
const board = new Board(40, 20)
board.setCell(10, 5, true)
board.isAlive(10, 5)
board.clear()

const connectedBoard = new Board(40, 20, 'toroidal')
const conway = new GameRules()
const highLife = new GameRules({ birth: [3, 6], survival: [2, 3] })
highLife.nextState(false, 6)
```

- El tablero comienza vacío. setCell activa o desactiva una célula; clear limpia todas.
- El modo finite es el predeterminado: isAlive devuelve false fuera del tablero.
- El modo toroidal conecta extremos opuestos en ambos ejes, incluso para coordenadas a varias vueltas de distancia.
- setCell exige coordenadas internas en ambos modos; nunca envuelve las escrituras.
- Consultas y escrituras rechazan coordenadas fraccionarias, infinitas o que no sean enteros seguros con RangeError.
- Las dimensiones inválidas, el producto inseguro de dimensiones y los modos desconocidos producen RangeError. La memoria disponible limita el tamaño máximo.
- GameRules aplica B3/S23 por defecto. birth y survival aceptan listas independientes de vecinos entre 0 y 8, incluyendo listas vacías.
- La configuración se copia al construir las reglas. Cambiar los arrays originales no modifica el comportamiento.
- Los valores de vecinos inválidos producen RangeError tanto al configurar como al evaluar.

IBoard incorpora boundaryMode de solo lectura. El motor debe conservarlo al crear
el tablero siguiente. Puede consultar los ocho vecinos a través de isAlive sin
reimplementar el tratamiento de los bordes. En tableros toroidales pequeños,
varias posiciones vecinas pueden corresponder a la misma célula; se cuentan las
ocho posiciones relativas.

Board no calcula generaciones. GameRules solo evalúa el estado de una célula a
partir de su estado actual y cantidad de vecinos vivos.

## Pendiente de integración

La interfaz muestra un tablero vacío y controles deshabilitados. El motor, las
estrategias y el controlador están pendientes de implementación. Observer y
SimulationState están pendientes de diseño.

- Integrante 2: motor y estrategias de cálculo (Strategy).
- Integrante 3: controlador, tiempos y notificaciones (Observer).
- Equipo: acordar eventos y reinicio, integrar, probar y documentar.

La siguiente generación debe calcularse sin modificar el tablero original.
React comunicará las acciones al controlador; el núcleo permanece independiente
de React y Canvas.
