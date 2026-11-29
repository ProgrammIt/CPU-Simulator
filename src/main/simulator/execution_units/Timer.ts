import { InterruptNumbers } from "../../../types/enumerations/InterruptNumbers";
import { CPUCore } from "./CPUCore";


/**
 * This class represents a Timer. This specialized unit is responsible
 * for Timed interrupts 
 */
export class Timer {

    public readonly core: CPUCore;
    
    private readonly timers: Map<number, number>;

    private instructionCount: number = 0;
    private readyID: number = 0;

    public constructor(core: CPUCore) {
        this.core = core;
        this.timers = new Map<number, number>();
    }

    public addTimer(id: number, time: number) {
        this.timers.set(id, (this.instructionCount + time) >>> 0);
    }

    public countDown() {
        this.instructionCount = (this.instructionCount + 1) >>> 0;

        for (const [k, v] of this.timers) {
            if (((this.instructionCount - v) | 0) >= 0) {
                this.readyID = k;
                this.timers.delete(k);
                this.core.triggertExternalInterrupt(InterruptNumbers.TIMER);
            }
        }
    }

    public getReadyID():number {
        return this.readyID;
    }
}