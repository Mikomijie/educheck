import { createContext, useContext, useState, type ReactNode } from 'react'

interface ViewState {
  detailed: boolean
  setDetailed: (v: boolean) => void
}

const ViewContext = createContext<ViewState>({ detailed: false, setDetailed: () => {} })

export function ViewProvider({ children }: { children: ReactNode }) {
  const [detailed, setDetailed] = useState(false)
  return <ViewContext.Provider value={{ detailed, setDetailed }}>{children}</ViewContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useView(): ViewState {
  return useContext(ViewContext)
}
