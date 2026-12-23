export type BiasId = string;

export interface BiasInfo {
  id: BiasId;
  name: string;
  symbol: string;
  category: string;
  shortDesc: string;
}

export interface ChoiceOption {
  id: string;
  label: string;
}

export interface GenericChoiceConfig {
  source?: 'ai-illustration';
  reference?: { label: string; url: string };
  setupTitle: string;
  setupText: string;
  options: ChoiceOption[];
  resultTitle: string;
  resultText: (choiceId: string) => string;
  mechanismTitle: string;
  mechanismText: string;
  countermeasureTitle: string;
  countermeasureText: string;
}

