interface StatisticsProps {
  readonly generation: number
  readonly aliveCells: number
}

// Muestra la generación actual y la cantidad de células vivas.
export default function Statistics({ generation, aliveCells }: StatisticsProps) {
  return (
    <dl className="statistics">
      <div><dt>Generación</dt><dd>{generation}</dd></div>
      <div><dt>Células vivas</dt><dd>{aliveCells}</dd></div>
    </dl>
  )
}
