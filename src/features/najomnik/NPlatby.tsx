import { useMemo, useState } from 'react'
import { useNajomnik } from './useNajomnik'
import { predpisySoStavom, udajeQr } from '../../data/selektory'
import { dnes } from '../../domain/datumy'
import { eur, mesiac, datum } from '../../domain/format'
import { Hlavicka, Karta } from '../../components/ui/Karta'
import { Prazdne } from '../../components/ui/Stavy'
import { Dialog } from '../../components/ui/Dialog'
import { QrPlatba } from '../../components/QrPlatba'
import { StitokPredpisu } from '../../components/StitokPredpisu'

export default function NPlatby() {
  const { db, najomnik } = useNajomnik()
  const den = useMemo(() => dnes(), [])
  const [otvoreny, setOtvoreny] = useState<string | null>(null)
  const zoznam = useMemo(() => (najomnik ? predpisySoStavom(db, den, (p) => p.najomnikId === najomnik.id).sort((a, b) => b.predpis.mesiac.localeCompare(a.predpis.mesiac)) : []), [db, den, najomnik])
  const vybrany = zoznam.find((x) => x.predpis.id === otvoreny)
  const qr = useMemo(() => (vybrany ? udajeQr(db, vybrany.predpis) : null), [db, vybrany])
  return (
    <div>
      <Hlavicka nadpis="Platby" popis="Platíte priamo na účet prenajímateľa." />
      {zoznam.length === 0 ? <Prazdne nadpis="Zatiaľ žiadne predpisy" /> : (
        <ul className="space-y-3">
          {zoznam.map((x) => (
            <li key={x.predpis.id}>
              <button type="button" className="block w-full text-left" onClick={() => setOtvoreny(x.predpis.id)}>
                <Karta className="flex items-center justify-between gap-3 p-4 hover:border-line-strong hover:bg-surface-2">
                  <span><span className="block font-semibold capitalize">{mesiac(x.predpis.mesiac)}</span><span className="num text-sm text-muted">{eur(x.predpis.suma)} · splatné {datum(x.predpis.splatnost)}</span></span>
                  <StitokPredpisu stav={x.stav} />
                </Karta>
              </button>
            </li>
          ))}
        </ul>
      )}
      {vybrany && qr && (
        <Dialog otvoreny zatvor={() => setOtvoreny(null)} nadpis={`Platba za ${mesiac(vybrany.predpis.mesiac)}`}>
          {vybrany.stav.typ === 'zaplatene' ? (
            <p>Zaplatené. Ďakujeme.</p>
          ) : (
            <QrPlatba udaje={qr} ukazkovy={db.prenajimatel.ibanUkazkovy} kompaktne />
          )}
          <ul className="mt-4 space-y-1 border-t border-line pt-3 text-base">
            {vybrany.predpis.polozky.map((p) => <li key={p.nazov} className="flex justify-between"><span>{p.nazov}</span><span className="num">{eur(p.suma)}</span></li>)}
          </ul>
        </Dialog>
      )}
    </div>
  )
}
