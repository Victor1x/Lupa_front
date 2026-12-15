import { useEffect, useState, type ReactNode } from 'react'
import { PreferenciasContexto } from './contexto'

const lerTema = (): boolean => {
  const salvo = localStorage.getItem('lupa.tema')
  return salvo ? salvo === 'escuro' : matchMedia('(prefers-color-scheme: dark)').matches
}

/** Tema e "ocultar valores" ficam salvos no navegador (no Pindaíba o tema voltava ao claro no F5). */
export function PreferenciasProvider({ children }: { children: ReactNode }) {
  const [escuro, setEscuro] = useState(lerTema)
  const [ocultarValores, setOcultar] = useState(() => localStorage.getItem('lupa.ocultar') === '1')

  useEffect(() => {
    if (escuro) document.documentElement.dataset.theme = 'dark'
    else delete document.documentElement.dataset.theme
    localStorage.setItem('lupa.tema', escuro ? 'escuro' : 'claro')
  }, [escuro])

  useEffect(() => {
    localStorage.setItem('lupa.ocultar', ocultarValores ? '1' : '0')
  }, [ocultarValores])

  return (
    <PreferenciasContexto.Provider
      value={{
        escuro,
        alternarTema: () => setEscuro((v) => !v),
        ocultarValores,
        alternarOcultar: () => setOcultar((v) => !v),
      }}
    >
      {children}
    </PreferenciasContexto.Provider>
  )
}
