describe("TreeMap registerSubChannelsLayout", () => {
    afterEach(() => {
        jest.resetModules();
    });

    it("should register the sub-channels layout when called, not on import", async () => {
        const prototype: Record<string, unknown> = {};
        jest.doMock("highcharts", () => ({ seriesTypes: { treemap: { prototype } } }));
        const { registerSubChannelsLayout } = await import("./helpers");

        expect(prototype.geneUISubChannels).toBeUndefined();
        registerSubChannelsLayout();
        expect(prototype.geneUISubChannels).toEqual(expect.any(Function));
    });

    it("should throw a clear error when the treemap series is not registered (highcharts < 12)", async () => {
        jest.doMock("highcharts", () => ({ version: "11.4.9", seriesTypes: {} }));
        const { registerSubChannelsLayout } = await import("./helpers");

        expect(() => registerSubChannelsLayout()).toThrow(
            "[@geneui/components] TreeMap requires highcharts >= 12 (found 11.4.9)."
        );
    });
});
