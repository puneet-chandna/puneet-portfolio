import { useState } from 'react'

export default function CopyCommand() {
  const [state, setState] = useState('')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText('ssh puneet.space')
      setState('copied')
      setTimeout(() => setState(''), 2000)
    } catch {
      setState('failed')
    }
  }
  return (
    <span className="command">
      <code>ssh puneet.space</code>
      <button type="button" onClick={copy} aria-label={state === 'copied' ? 'SSH command copied' : 'Copy SSH command'}>
        {state === 'copied' ? 'Copied' : 'Copy'}
      </button>
      <span className={state === 'failed' ? 'command-error' : 'visually-hidden'} role="status">
        {state === 'failed' ? 'Copy failed. Select the command instead.' : state === 'copied' ? 'SSH command copied' : ''}
      </span>
    </span>
  )
}
