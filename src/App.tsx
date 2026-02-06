import { useState } from 'react';
import { TaskProvider } from './context/TaskContext';
import { useTaskContext } from './context/TaskContext';
import { Layout } from './components/Layout';
import { FilterBar } from './components/FilterBar';
import { TaskListView } from './components/TaskListView';
import { KanbanView } from './components/KanbanView';
import { CalendarView } from './components/CalendarView';
import { TaskDetailModal } from './components/TaskDetailModal';
import { CreateTaskModal } from './components/CreateTaskModal';
import { SettingsModal } from './components/SettingsModal';

function AppContent() {
  const { state } = useTaskContext();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  return (
    <>
      <Layout
        onCreateTask={() => setShowCreateModal(true)}
        onOpenSettings={() => setShowSettings(true)}
      >
        <FilterBar />

        {state.viewMode === 'list' && <TaskListView />}
        {state.viewMode === 'kanban' && <KanbanView />}
        {state.viewMode === 'calendar' && <CalendarView />}
      </Layout>

      {/* Modals */}
      <TaskDetailModal />
      {showCreateModal && <CreateTaskModal onClose={() => setShowCreateModal(false)} />}
      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
    </>
  );
}

function App() {
  return (
    <TaskProvider>
      <AppContent />
    </TaskProvider>
  );
}

export default App;
