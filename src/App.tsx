import { Navigation } from './components/Navigation';
import { HeroSection } from './sections/HeroSection';
import { SummarySection } from './sections/SummarySection';
import { AssetsSection } from './sections/AssetsSection';
import { ThreatsSection } from './sections/ThreatsSection';
import { RelationsSection } from './sections/RelationsSection';
import { ClosingSection } from './sections/ClosingSection';
import missionData from './data/mission.json';
import type { MissionData } from './types';

const data = missionData as MissionData;

function App() {
  return (
    <div className="relative hud-grid min-h-screen">
      <Navigation />

      <main className="lg:pl-12">
        <HeroSection mission={data.mission} />
        <SummarySection mission={data.mission} assets={data.assets} threats={data.threats} />
        <AssetsSection assets={data.assets} threats={data.threats} relations={data.relations} />
        <ThreatsSection threats={data.threats} />
        <RelationsSection assets={data.assets} threats={data.threats} relations={data.relations} />
        <ClosingSection assessment={data.assessment} />
      </main>
    </div>
  );
}

export default App;
