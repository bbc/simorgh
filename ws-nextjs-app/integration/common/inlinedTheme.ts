export default (getCss: () => string) => {
  it("should only inline the page's own service theme", () => {
    const inlinedThemes = Array.from(
      getCss().matchAll(/\[data-theme=["']?([\w-]+)["']?\]/g),
      ([, theme]) => theme,
    );

    expect(document.documentElement).toHaveAttribute('data-theme', service);
    expect([...new Set(inlinedThemes)]).toEqual([service]);
  });
};
