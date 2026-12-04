import { APP } from '../../config/app'

export function DemoPas() {
  return (
    <div className="border-b border-warn/25 bg-warn-soft px-4 py-1.5 text-center text-[13px] font-medium text-warn-ink netlacit">
      {APP.demoText}
    </div>
  )
}
