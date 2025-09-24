export type Part = {
    id: string;
    name: string;
    localPath?: string;
}

function testListData(num: number) {
    const numbers: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    const testPartList: Part[] = [];

    for (let i = 0; i < num; i++) {
        const randomIndex: number = Math.floor(Math.random() * numbers.length);
        const num = numbers.splice(randomIndex, 1)[0];
        const part: Part = {
            id: `W02-5312-1${num}01-001`,
            name: `W02-5312-1${num}01-001`,
        };
        testPartList.push(part);
    }

    return testPartList;
}

class PartList {
    parts: Part[] = $state([]);

    constructor() {
        // this.parts = [];
        this.parts = testListData(9);
    }

    addPart(part: Part) {
        this.parts.push(part);
    }

    removePart(partId: string) {
        const index = this.parts.findIndex(item => item.id === partId);
        if (index !== -1) {
            this.parts.splice(index, 1);
        }
    }
}

export default PartList;
