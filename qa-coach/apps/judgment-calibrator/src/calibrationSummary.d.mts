export type Forecast = {confidence:number;actual:boolean|null};
export type Summary = {count:number;trueCount:number;trueFrequency:number;meanConfidence:number;identicalConfidence:boolean};
export type Question = {id:string;domain:string;text:string;isTrue:boolean;verified:boolean;explanation?:string;aiReasoning?:string;difficulty?:string};
export type Record = Forecast & {id:string;domain:string;text:string;reasoning:string;source:string;explanation:string;origin:'built-in'|'ai';suggested:boolean};
export type Point = {range:string;count:number;confidence:number;frequency:number;trueCount:number};
export function brierScore(probability:number,actual:boolean):number;
export function summarizeCalibration(records:readonly {actual:boolean;confidence:number}[]):Summary|null;
export function analyzeRound(records:readonly Forecast[]):{scored:number;unscored:number;summary:Summary|null;points:Point[];brier:number|null;gap:number|null};
export function resolveRecord(question:Question,confidence:number,reasoning:string,resolution?:boolean|null,evidence?:string):Record;
