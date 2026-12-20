import {Temporal} from "temporal-polyfill";
import {fetchJson} from "@/fetch/fetchJson";
import {changeModuleLockDate, getModuleWeekNumber, getModulesByWeekNumber} from "@/course/modules";
import {mockModuleData, mockModuleItemData} from "@/course/__mocks__/mockModuleData";

jest.mock('@/fetch/fetchJson', () => ({
    fetchJson: jest.fn(),
}));

describe('changeModuleLockDate', () => {
    const module = {...mockModuleData, id: 7};
    const targetDate = Temporal.PlainDate.from('2024-03-04');

    beforeEach(() => {
        (fetchJson as jest.Mock).mockReset();
    });

    it('PUTs the new unlock date and resolves with the updated module', async () => {
        const updated = {...module, unlock_at: '2024-03-04T00:00:00Z'};
        (fetchJson as jest.Mock).mockResolvedValue(updated);

        await expect(changeModuleLockDate(3, module, targetDate)).resolves.toEqual(updated);
        expect(fetchJson).toHaveBeenCalledWith(
            '/api/v1/courses/3/modules/7',
            expect.objectContaining({fetchInit: expect.objectContaining({method: 'PUT'})}),
        );
        const body = (fetchJson as jest.Mock).mock.calls[0][1].fetchInit.body as FormData;
        expect(body.get('module[unlock_at]')).toEqual('2024-03-04');
    });

    it('rejects when the PUT fails', async () => {
        const error = new Error('401 Unauthorized');
        (fetchJson as jest.Mock).mockRejectedValue(error);

        await expect(changeModuleLockDate(3, module, targetDate)).rejects.toBe(error);
    });
});

describe('module week lookup', () => {
    it('keeps each week even when an item mentions another week', async () => {
        const first = {...mockModuleData, name: 'Week 1', items: [{...mockModuleItemData, title: 'Welcome'}]};
        const second = {
            ...mockModuleData, name: 'Module 2',
            items: [{...mockModuleItemData, title: 'Review Week 1'}],
        };

        expect(await getModulesByWeekNumber([first, second])).toEqual({1: first, 2: second});
    });

    it('returns a number when falling back to an item title', () => {
        expect(getModuleWeekNumber({name: 'Introduction', items: [{title: 'Week 1 Overview'}]})).toBe(1);
    });

    it('can index modules when Canvas does not include items', () => {
        expect(getModuleWeekNumber({name: 'Week 12'})).toBe(12);
        expect(getModuleWeekNumber({name: 'Resources'})).toBeNull();
    });
});
