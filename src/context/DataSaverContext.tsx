import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

interface DataSaverContextValue {
  dataSaver: boolean;
  toggleDataSaver: () => void;
}

const DataSaverContext = createContext<DataSaverContextValue>({
  dataSaver: false,
  toggleDataSaver: () => undefined,
});

export function DataSaverProvider({ children }: { children: ReactNode }) {
  const [dataSaver, setDataSaver] = useState<boolean>(() => {
    try {
      return localStorage.getItem('echpro-data-saver') === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('echpro-data-saver', dataSaver ? '1' : '0');
    } catch {
      // Ignorar se storage estiver indisponível
    }
  }, [dataSaver]);

  return (
    <DataSaverContext.Provider
      value={{
        dataSaver,
        toggleDataSaver: () => setDataSaver((prev) => !prev),
      }}
    >
      {children}
    </DataSaverContext.Provider>
  );
}

export function useDataSaver() {
  return useContext(DataSaverContext);
}
