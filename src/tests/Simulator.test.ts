
import { TranslationLookasideBuffer } from "../main/simulator/functional_units/TranslationLookasideBuffer";
import { SimulationController } from "../main/simulator/SimulationController";
import { ProgramExecutionStepping } from "../types/enumerations/ProgramExecutionStepping";

describe('Test Simulator', () => {
  test('loop program', () => {
    console.time("Total");

    console.time("Initializing Simulator");
    const simulator: SimulationController =
      SimulationController.getInstanceOrCreate(
        "./settings/language_definition.json",
        "./os_filesystem"
      );
    console.timeEnd("Initializing Simulator");

    console.time("Loading Program");
    simulator.createProcess(simulator.pathToOSFilesystem + "/testing/loop.asm");
    console.timeEnd("Loading Program");

    simulator.core.MAX_INSTRUCTIONS_PER_CYCLE = Infinity;
    simulator.core.debugKernel = true;
    simulator.core.executionStepping = ProgramExecutionStepping.IRET;

    let startTime = performance.now();

    simulator.core.cycle();

    let endTime = performance.now();

    const osExecutedInstructions = simulator.core.executedInstructions;
    const osTime = ((endTime - startTime) / 1000);

    console.log("Initializing OS: " +  Math.floor(osTime * 1000) + "ms");
    console.log("Initializing OS | Executed Instructions = " + osExecutedInstructions.toLocaleString("en-US").replace(/,/g, "_") + " | IPS = " + Math.floor(osExecutedInstructions / osTime).toLocaleString("en-US").replace(/,/g, "_"));

    simulator.core.executionStepping = ProgramExecutionStepping.PROCESS_EXIT;

    startTime = performance.now();

    simulator.core.cycle();

    endTime = performance.now();

    const programExecutedInstructions = simulator.core.executedInstructions;
    const programTime = ((endTime - startTime) / 1000);

    console.log("Execution: " +  Math.floor(programTime*1000) + "ms");
    console.log("Execution | Executed Instructions = " + programExecutedInstructions.toLocaleString("en-US").replace(/,/g, "_") + " | IPS = " + Math.floor(programExecutedInstructions / programTime).toLocaleString("en-US").replace(/,/g, "_"));

    console.timeEnd("Total");

    console.log("Total | Executed Instructions = " + (osExecutedInstructions + programExecutedInstructions).toLocaleString("en-US").replace(/,/g, "_") + " | IPS = " + Math.floor((osExecutedInstructions + programExecutedInstructions) / (osTime + programTime)).toLocaleString("en-US").replace(/,/g, "_"));

    simulator.dispose();
  });
});