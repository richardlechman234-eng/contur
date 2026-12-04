import { Prazdne } from '../../components/ui/Stavy'
import { TlacidloOdkaz } from '../../components/ui/Button'

export default function Nenajdene() {
  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <h1 className="sr-only">Stránka sa nenašla</h1>
      <Prazdne nadpis="Stránka sa nenašla" text="Odkaz je neplatný alebo záznam medzitým zmizol." akcia={<TlacidloOdkaz to="/">Na úvod</TlacidloOdkaz>} />
    </div>
  )
}
