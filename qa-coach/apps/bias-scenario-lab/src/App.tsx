import { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import { scenarios, Scenario } from './data/scenarios';
import { biases } from './data/biases';
import { Home } from './components/Home';
import { ScenarioPlayer } from './components/ScenarioPlayer';
import { Reveal } from './components/Reveal';
import { CustomScenarioBuilder } from './components/CustomScenarioBuilder';

import { Intro } from './components/Intro';

type AppState = 'intro' | 'home' | 'scenario' | 'reveal' | 'custom-builder';

export default function App() {
  const [appState, setAppState] = useState<AppState>('intro');
  const [selectedScenarioId, setSelectedScenarioId] = useState<string | null>(null);
  const [generatedScenario, setGeneratedScenario] = useState<Scenario | null>(null);
  const [isReplayMode, setIsReplayMode] = useState(false);
  const [encounteredBiases, setEncounteredBiases] = useState<Set<string>>(new Set());
  const [userChoices, setUserChoices] = useState<Record<string, string>>({});

  // Load encountered biases from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('encounteredBiases');
    if (saved) {
      setEncounteredBiases(new Set(JSON.parse(saved)));
    }
  }, []);

  const saveEncounteredBiases = (newBiases: string[]) => {
    const updated = new Set([...encounteredBiases, ...newBiases]);
    setEncounteredBiases(updated);
    localStorage.setItem('encounteredBiases', JSON.stringify(Array.from(updated)));
  };

  const handleStartScenario = (id: string, replay: boolean = false) => {
    setSelectedScenarioId(id);
    setIsReplayMode(replay);
    if (id === 'custom-scenario' && !replay) {
      setAppState('custom-builder');
    } else {
      setAppState('scenario');
    }
  };

  const handleCustomScenarioGenerated = (scenario: Scenario) => {
    setGeneratedScenario(scenario);
    setAppState('scenario');
  };

  const selectedScenario = selectedScenarioId === 'custom-scenario' && generatedScenario 
    ? generatedScenario 
    : scenarios.find(s => s.id === selectedScenarioId);

  const handleScenarioComplete = (choices: Record<string, string>) => {
    setUserChoices(choices);
    if (selectedScenario) {
      const triggeredBiases = selectedScenario.steps.map(step => {
        const choiceId = choices[step.id];
        const option = step.options.find(o => o.id === choiceId);
        return option?.biasTriggered;
      }).filter(Boolean) as string[];
      
      if (triggeredBiases.length > 0) {
        saveEncounteredBiases(triggeredBiases);
      }
    }
    setAppState('reveal');
  };

  const handleBackToHome = () => {
    setAppState('home');
    setSelectedScenarioId(null);
    setGeneratedScenario(null);
    setIsReplayMode(false);
  };

  const handleReset = () => {
    setEncounteredBiases(new Set());
    localStorage.removeItem('encounteredBiases');
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center">      <AnimatePresence mode="wait">
        {appState === 'intro' && (
          <Intro 
            key="intro" 
            onBegin={() => setAppState('home')} 
          />
        )}
        {appState === 'home' && (
          <Home 
            key="home" 
            onStart={handleStartScenario} 
            encounteredCount={encounteredBiases.size}
            totalBiases={Object.keys(biases).length}
            onReset={handleReset}
          />
        )}
        {appState === 'custom-builder' && (
          <CustomScenarioBuilder 
            key="custom-builder"
            onGenerated={handleCustomScenarioGenerated}
            onCancel={handleBackToHome}
          />
        )}
        {appState === 'scenario' && selectedScenario && (
          <ScenarioPlayer 
            key="scenario" 
            scenario={selectedScenario} 
            isReplay={isReplayMode} 
            onComplete={handleScenarioComplete} 
            onExit={handleBackToHome}
          />
        )}
        {appState === 'reveal' && selectedScenario && (
          <Reveal 
            key="reveal" 
            scenario={selectedScenario} 
            userChoices={userChoices}
            onReplay={() => handleStartScenario(selectedScenario.id, true)}
            onHome={handleBackToHome}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
