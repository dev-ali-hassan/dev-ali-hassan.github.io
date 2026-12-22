export const AURA_DURATION=2.3;
export const AURA_TIMING={awakening:0,awakened:.5,counter:.65,counterDuration:.85,settle:1.8} as const;
export const QUALITY_DURATIONS={2:AURA_DURATION,3:2.2,4:2.4} as const;
export const formatAuraCounter=(value:number)=>String(Math.round(Math.max(0,Math.min(50,value)))).padStart(2,'0');
