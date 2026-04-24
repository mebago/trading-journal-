import { useEffect } from 'react';
import { DataProvider } from './context/DataContext';
import { Dashboard } from './components/Dashboard';
import { useData } from './context/DataContext';

function AppInner() {
  const { state } = useData();

  useEffect(() => {
    if (state.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state.darkMode]);

  return <Dashboard />;
}

function App() {
  return (
    <DataProvider>
      <AppInner />
    </DataProvider>
  );
}

export default App;
