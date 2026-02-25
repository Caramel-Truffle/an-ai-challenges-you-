const { test, expect } = require('@playwright/test');

test('Reconciliation Ending path', async ({ page }) => {
    await page.goto(`file://${process.cwd()}/index.html`);

    const submit = async (text) => {
        await page.fill('#user-input', text);
        await page.click('#submit-button');
    };

    const clickLink = async (text) => {
        await page.click(`a:has-text("${text}")`);
    };

    // Initialization
    await clickLink('inspect pedestal');
    await clickLink('calibrate chronos');

    // Dino Era
    await clickLink('dino');
    await clickLink('enter tall grass');
    await submit('listen');
    await clickLink('right');
    await clickLink('right');
    await clickLink('take locket');
    await clickLink('leave');

    await clickLink('swamp');
    await clickLink('collect prehistoric sap');
    await clickLink('leave');
    await clickLink('investigate pool');
    await clickLink('take crystal');
    await clickLink('leave');
    await clickLink('leave');

    await clickLink('strange clearing');
    await clickLink('an echo');
    await clickLink('leave');
    await clickLink('return to sphere');

    // Past Era - Gathering rumors
    await clickLink('past');
    await clickLink('tavern');
    await clickLink('talk to singer');
    await clickLink('compliment her');
    await clickLink('talk to innkeeper');
    await clickLink('ask about the hooded figure');
    await clickLink('leave');
    await clickLink('return to sphere');

    // Future Era - Getting components
    await clickLink('future');
    await clickLink('tech lab');
    await clickLink('take ancient cpu');
    await clickLink('leave');
    await clickLink('take sonic resonator');
    await clickLink('leave');
    await clickLink('leave');
    await clickLink('return to sphere');

    // Past Era - Monastery & Library
    await clickLink('past');
    await clickLink('monastery');
    await clickLink('hidden chamber');
    await clickLink('leave');
    await clickLink('visit library');
    await clickLink('a book');
    await clickLink('leave');
    await clickLink('leave');

    await clickLink('alchemist');
    await clickLink('trade for dust');
    await clickLink('leave');

    // Crafting
    await submit('craft stabilizing agent');
    await clickLink('return to sphere');

    // AI Tower
    await clickLink('future');
    await clickLink('ai tower');
    await clickLink('start hack');
    await submit('17');
    await submit('8');
    await submit('1.618');
    await clickLink('leave');
    await clickLink('return to sphere');

    // Climax
    await submit('use key');
    await submit('stabilize rift');
    await submit('stabilize rift');
    await submit('stabilize rift');
    await clickLink('appeal to thorne');

    // Check ending
    await expect(page.locator('#story')).toContainText('You show the locket to Dr. Thorne');
    await expect(page.locator('#story')).toContainText('reunited with his daughter');
});
