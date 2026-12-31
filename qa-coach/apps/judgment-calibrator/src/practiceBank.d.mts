import type {Question,Record} from './calibrationSummary.mjs';
export const BANK:Question[];
export function builtInRound(count?:number, random?:()=>number):Question[];
export function numericalRound(count?:number, random?:()=>number):Question[];
export function validAIQuestions(value:unknown):value is {text:string;isTrue:boolean;aiReasoning:string;difficulty?:string}[];
export function examplePracticeRound():{question:Question;probability:number}[];
export function exampleRound():Record[];
