interface StatisticsProps {
  readonly generation: number
  readonly aliveCells: number
}

export default function Statistics({ generation, aliveCells }: StatisticsProps) {
  return (
    <dl className="statistics">
      <div><dt>Generación</dt><dd>{generation}</dd></div>
      <div><dt>Células vivas</dt><dd>{aliveCells}</dd></div>
    </dl>
  )
}
