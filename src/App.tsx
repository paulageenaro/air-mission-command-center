import { useCallback, useState } from 'react';
import { Navigation } from './components/Navigation';
import { Cover } from './story/Cover';
import { Storyboard } from './story/Storyboard';
import { Debrief } from './story/Debrief';
import { Annexes } from './story/Annexes';
import { DossierCard } from './story/DossierCard';
import missionData from './data/mission.json';
import type { MissionData, Selection } from './types';

const data = missionData as MissionData;

function App() {
  const [selection, setSelection] = useState<Selection>(null);
  const select = useCallback((s: Selection) => setSelection(s), []);

  return (
    <div className="relative min-h-screen">
      <Navigation />

      <main>
        <Cover mission={data.mission} />
        <Storyboard data={data} selectedId={selection?.id ?? null} onSelect={select} />
        <Debrief assessment={data.assessment} mission={data.mission} />
        <Annexes assets={data.assets} threats={data.threats} onSelect={select} />
      </main>

      <DossierCard data={data} selection={selection} onSelect={select} />
    </div>
  );
}

export default App;
