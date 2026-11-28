import GameBoard from './components/GameBoard'
import Controls from './components/Controls'
import Statistics from './components/Statistics'
import './App.css'

function App() {
  return (
    <main className="app">
      <header>
        <p className="eyebrow">CONWAY’S GAME OF LIFE</p>
        <h1>Juego de la Vida</h1>
        <p>Un universo de células, generación tras generación.</p>
      </header>
      <section className="workspace" aria-label="Simulación">
        <Controls />
        <GameBoard />
        <Statistics />
      </section>
      <p className="notice">
        Proyecto inicializado. Los controles estarán disponibles al integrar el
        núcleo de la simulación.
      </p>
    </main>
  )
}

export default App
