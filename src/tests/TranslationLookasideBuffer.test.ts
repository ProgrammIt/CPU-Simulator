import { TranslationLookasideBuffer } from "../main/simulator/functional_units/TranslationLookasideBuffer";
import { PageNumber } from "../types/binary/PageNumber";
import { PageTableEntryFlags } from "../types/binary/PageTableEntryFlags";
import { FrameNumber } from "../types/binary/FrameNumber";
import { PageTableEntry } from "../types/binary/PageTableEntry";

describe("Test TLB", () => {
    const translationLookasideBuffer: TranslationLookasideBuffer = new TranslationLookasideBuffer();

    const pageNbr1: PageNumber = PageNumber.fromNumber(10);
    const frameNbr1: FrameNumber = FrameNumber.fromNumber(1);
    const flagBits1: PageTableEntryFlags= PageTableEntryFlags.fromNumber(0b110010000000);
    const pageTableEntry1: PageTableEntry = PageTableEntry.fromFlagAndFrameNumber(flagBits1, frameNbr1);

    const pageNbr2: PageNumber = PageNumber.fromNumber(20);
    const frameNbr2: FrameNumber = FrameNumber.fromNumber(2);
    const flagBits2: PageTableEntryFlags= PageTableEntryFlags.fromNumber(0b101010000000);
    const pageTableEntry2: PageTableEntry = PageTableEntry.fromFlagAndFrameNumber(flagBits2, frameNbr2);

    const pageNbr3: PageNumber = PageNumber.fromNumber(30);
    const frameNbr3: FrameNumber = FrameNumber.fromNumber(3);
    const flagBits3: PageTableEntryFlags = PageTableEntryFlags.fromNumber(0b101010000000);
    const pageTableEntry3: PageTableEntry = PageTableEntry.fromFlagAndFrameNumber(flagBits3, frameNbr3);
    
    test("Insert first entry", () => {
        translationLookasideBuffer.insert(pageNbr1, pageTableEntry1);
        expect(translationLookasideBuffer.get(pageNbr1)).toEqual(pageTableEntry1);
    });

    test("Get entry", () => {
        expect(translationLookasideBuffer.get(pageNbr1)).toEqual(pageTableEntry1);
    });

    test("Insert second entry", () => {
        translationLookasideBuffer.insert(pageNbr2, pageTableEntry2);
        expect(translationLookasideBuffer.get(pageNbr1)).toEqual(pageTableEntry1);
        expect(translationLookasideBuffer.get(pageNbr2)).toEqual(pageTableEntry2);
    });

    test("Get entry", () => {
        expect(translationLookasideBuffer.get(pageNbr1)).toEqual(pageTableEntry1);
        expect(translationLookasideBuffer.get(pageNbr2)).toEqual(pageTableEntry2);
    });

    test("Insert third entry", () => {
        translationLookasideBuffer.insert(pageNbr3, pageTableEntry3);
        expect(translationLookasideBuffer.get(pageNbr1)).toEqual(pageTableEntry1);
        expect(translationLookasideBuffer.get(pageNbr2)).toEqual(pageTableEntry2);
        expect(translationLookasideBuffer.get(pageNbr3)).toEqual(pageTableEntry3);
    });

    test("Get entry", () => {
        expect(translationLookasideBuffer.get(pageNbr1)).toEqual(pageTableEntry1);
        expect(translationLookasideBuffer.get(pageNbr2)).toEqual(pageTableEntry2);
        expect(translationLookasideBuffer.get(pageNbr3)).toEqual(pageTableEntry3);
    });

    test("Test Distribution", () => {
        const distribution = new Uint32Array(TranslationLookasideBuffer.TLB_ENTRIES);

        let min = Infinity;
        let max = 0;

        for (let page = 0; page < (PageNumber.MAX_POSITIVE_NUMBER + 1); page++) {
            const index = translationLookasideBuffer.hash(page as PageNumber) & (TranslationLookasideBuffer.TLB_ENTRIES - 1);
            distribution[index]++;
        }

        const average = (PageNumber.MAX_POSITIVE_NUMBER + 1) / TranslationLookasideBuffer.TLB_ENTRIES;

        for (const count of distribution) {
            min = Math.min(min, count);
            max = Math.max(max, count);
        }

        console.log(`
            TLB Hash Distribution Results:
            ------------------------------
            Total pages tested:       ${(PageNumber.MAX_POSITIVE_NUMBER + 1).toLocaleString("en-US").replace(/,/g, "_")}
            Number of TLB entries:    ${TranslationLookasideBuffer.TLB_ENTRIES}
            Ideal entries per slot:   ${average}
            Minimum entries per slot: ${min}
            Maximum entries per slot: ${max}
            Distribution difference:  ${max - min}
            Maximum deviation:         ${(Math.max(Math.abs(max - average), Math.abs(min - average)) / average * 100).toFixed(4)}%
            `);

    });
});