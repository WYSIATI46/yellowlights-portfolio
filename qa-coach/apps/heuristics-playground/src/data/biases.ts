import type { BiasInfo } from '../types';

export const biases: BiasInfo[] = [
  { id: 'anchoring', name: 'Anchoring Effect', symbol: 'An', category: 'Information Processing', shortDesc: 'Relying too heavily on the first piece of information offered.' },
  { id: 'framing', name: 'Framing Effect', symbol: 'Fr', category: 'Decision Making', shortDesc: 'Drawing different conclusions from the same information, depending on how it is presented.' },
  { id: 'loss-aversion', name: 'Loss Aversion', symbol: 'La', category: 'Risk & Probability', shortDesc: 'Potentially weighting losses more heavily than equivalent gains.' },
  { id: 'confirmation', name: 'Confirmation Bias', symbol: 'Co', category: 'Information Processing', shortDesc: 'Searching for or interpreting information in a way that confirms one\'s preconceptions.' },
  { id: 'availability', name: 'Availability Heuristic', symbol: 'Av', category: 'Memory', shortDesc: 'Estimating frequency from how easily examples come to mind.' },
  { id: 'sunk-cost', name: 'Sunk Cost Fallacy', symbol: 'Sc', category: 'Decision Making', shortDesc: 'Continuing a behavior or endeavor as a result of previously invested resources.' },
  { id: 'halo', name: 'Halo Effect', symbol: 'Ha', category: 'Social', shortDesc: 'An observer\'s overall impression of a person influences their feelings about that person\'s character.' },
  { id: 'dunning-kruger', name: 'Dunning-Kruger Effect', symbol: 'Dk', category: 'Self-Belief', shortDesc: 'A debated pattern relating measured performance to self-assessment errors.' },
  { id: 'hindsight', name: 'Hindsight Bias', symbol: 'Hi', category: 'Memory', shortDesc: 'Seeing past events as being predictable at the time those events happened.' },
  { id: 'fundamental-attribution', name: 'Fundamental Attribution Error', symbol: 'Fa', category: 'Social', shortDesc: 'Over-emphasizing personality-based explanations for behaviors observed in others.' },
  { id: 'endowment', name: 'Endowment Effect', symbol: 'En', category: 'Decision Making', shortDesc: 'A possible gap between selling and buying valuations associated with ownership.' },
  { id: 'status-quo', name: 'Status Quo Bias', symbol: 'Sq', category: 'Decision Making', shortDesc: 'Favoring an existing option beyond its practical benefits.' },
  { id: 'bandwagon', name: 'Bandwagon Effect', symbol: 'Ba', category: 'Social', shortDesc: 'Doing or believing things because many other people do or believe the same.' },
  { id: 'decoy', name: 'Decoy Effect', symbol: 'De', category: 'Decision Making', shortDesc: 'A preference shift caused by adding an asymmetrically dominated option.' },
  { id: 'survivorship', name: 'Survivorship Bias', symbol: 'Su', category: 'Information Processing', shortDesc: 'Concentrating on the people or things that "survived" some process and inadvertently overlooking those that didn\'t.' },
  { id: 'optimism', name: 'Optimism Bias', symbol: 'Op', category: 'Self-Belief', shortDesc: 'Believing that one is less at risk of experiencing a negative event compared to others.' },
  { id: 'base-rate', name: 'Base Rate Fallacy', symbol: 'Br', category: 'Information Processing', shortDesc: 'Ignoring base rate information and focusing on specific information.' },
  { id: 'recency', name: 'Recency Effect', symbol: 'Re', category: 'Memory', shortDesc: 'Better recall for items at the end of a list than for items in the middle.' },
  { id: 'primacy', name: 'Primacy Effect', symbol: 'Pr', category: 'Memory', shortDesc: 'Better recall for items at the beginning of a list than for items in the middle.' },
  { id: 'frequency-illusion', name: 'Frequency Illusion', symbol: 'Fi', category: 'Memory', shortDesc: 'Noticing something for the first time, then seeing it everywhere.' },
  { id: 'false-consensus', name: 'False Consensus Effect', symbol: 'Fc', category: 'Social', shortDesc: 'Overestimating the extent to which others share our beliefs and behaviors.' },
  { id: 'actor-observer', name: 'Actor-Observer Bias', symbol: 'Ao', category: 'Social', shortDesc: 'A proposed, context-dependent difference in explaining one’s own and others’ behavior.' },
  { id: 'in-group', name: 'In-Group Favoritism', symbol: 'Ig', category: 'Social', shortDesc: 'Giving preferential treatment to others who are perceived to be in the same group.' },
  { id: 'ostrich', name: 'Ostrich Effect', symbol: 'Os', category: 'Information Processing', shortDesc: 'Avoiding potentially unwelcome information.' },
  { id: 'ikea', name: 'IKEA Effect', symbol: 'Ik', category: 'Decision Making', shortDesc: 'Sometimes valuing a product more after personally helping create it.' }
];
