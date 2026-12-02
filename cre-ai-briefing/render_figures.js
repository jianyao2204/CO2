// Renders each figure in the given HTML page to <outDir>/<name>.png at 2x.
const {chromium} = require('playwright');
(async () => {
  const [page, outDir] = process.argv.slice(2);
  const browser = await chromium.launch();
  const p = await browser.newPage({viewport: {width: 800, height: 1000}, deviceScaleFactor: 2});
  await p.goto('file://' + page);
  for (const el of await p.$$('.exp')) {
    const name = await el.getAttribute('data-name');
    await (await el.$('figure')).screenshot({path: `${outDir}/${name}.png`});
  }
  await browser.close();
})();
