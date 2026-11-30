import { PageNumber } from "../../../types/binary/PageNumber";
import { PageTableEntry } from "../../../types/binary/PageTableEntry";

export class TranslationLookasideBuffer {

    public static readonly TLB_ENTRIES = 64;

    private tlb = new Uint32Array(TranslationLookasideBuffer.TLB_ENTRIES * 2);

    public constructor() {
        this.clear();
    }

    public insert(pageNumber: PageNumber, entry: PageTableEntry): void {
        const index = (this.hash(pageNumber) & (TranslationLookasideBuffer.TLB_ENTRIES - 1)) * 2;

        this.tlb[index] = pageNumber;
        this.tlb[index + 1] = entry;
    }

    public get(pageNumber: PageNumber): PageTableEntry | undefined {
        const index = (this.hash(pageNumber) & (TranslationLookasideBuffer.TLB_ENTRIES - 1)) * 2;

        return this.tlb[index] === pageNumber
            ? ((this.tlb[index + 1] >>> 0) as PageTableEntry)
            : undefined;
    }

    public has(pageNumber: PageNumber): boolean {
        return this.tlb[(this.hash(pageNumber) & (TranslationLookasideBuffer.TLB_ENTRIES - 1)) * 2] === pageNumber;
    }

    public clear(): void {
        this.tlb.fill(PageNumber.MAX_POSITIVE_NUMBER + 1);
    }

    public hash(pageNumber: PageNumber): number {
        let result = pageNumber as number;
        result = (result * 0x45d9f3b) >>> 0;
        result ^= result >>> 16;
        return result;
    }
}