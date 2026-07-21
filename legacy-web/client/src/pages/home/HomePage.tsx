import { useState } from 'react';
import { Building2, Bell } from 'lucide-react';
import BuildingSection from './BuildingSection';
import AlarmSection from './AlarmSection';

type HomeTab = 'buildings' | 'alarms';

const TABS: { key: HomeTab; label: string; icon: typeof Building2 }[] = [
  { key: 'buildings', label: 'Buildings', icon: Building2 },
  { key: 'alarms', label: 'Alarms', icon: Bell },
];

const HomePage = () => {
  const [tab, setTab] = useState<HomeTab>('buildings');

  return (
    <div>
      <div
        className="mb-4 flex gap-1 rounded-xl bg-accent p-1"
        role="tablist"
      >
        {TABS.map((t) => {
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.key)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium transition ${
                active
                  ? 'bg-card text-primary shadow-sm'
                  : 'text-muted-foreground'
              }`}
            >
              <t.icon className="size-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'buildings' ? <BuildingSection /> : <AlarmSection />}
    </div>
  );
};

export default HomePage;
