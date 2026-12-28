import { useState } from 'react'

// The three phosphors most monochrome terminals shipped with.
const phosphors = ['amber', 'green', 'white']

function apply(name) {
  document.documentElement.dataset.phosphor = name
  try { localStorage.setItem('phosphor', name) } catch { /* private mode: the choice lasts for this visit */ }
  window.dispatchEvent(new Event('phosphor'))
}

export default function Phosphor() {
  const [current, setCurrent] = useState(() => (typeof document === 'undefined' ? 'amber' : document.documentElement.dataset.phosphor || 'amber'))
  const choose = name => {
    setCurrent(name)
    apply(name)
  }
  return (
    <fieldset className="phosphor">
      <legend className="visually-hidden">Screen color</legend>
      {phosphors.map(name => (
        <label key={name} className={`phosphor-${name}`}>
          <input type="radio" name="phosphor" value={name} checked={current === name} onChange={() => choose(name)} />
          <span>{name}</span>
        </label>
      ))}
    </fieldset>
  )
}
