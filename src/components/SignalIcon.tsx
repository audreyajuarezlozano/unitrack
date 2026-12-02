import { isSignalId } from '../calendar/signals'

/** Símbolo del calendario: usa el archivo exportado de la señalética (public/images/signals/<tipo>.svg). */
export default function SignalIcon({ signal, size = 18 }: { signal?: string; size?: number }) {
  const id = isSignalId(signal) ? signal : 'course-adjustment'
  return <img className="signal-icon" src={`${import.meta.env.BASE_URL}images/signals/${id}.svg`} width={size} height={size} alt="" aria-hidden="true" draggable={false} />
}
