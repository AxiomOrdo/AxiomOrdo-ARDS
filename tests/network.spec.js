const {test,expect}=require('@playwright/test');
test('network footer and contextual links wrap on mobile',async({page})=>{
 for(const width of [390,1440]) {
  await page.setViewportSize({width,height:900});
  await page.goto('/specification.html');
  const nav=page.locator('[data-site-network="true"]');
  await expect(nav).toHaveCount(1);
  await expect(nav.locator('a')).toHaveCount(6);
  await expect(nav).toContainText('Document Assurance — unavailable');
  await expect(page.locator('[data-related-resources="true"]')).toContainText('not certification');
  for(const link of await nav.locator('a').all()) {
   const box=await link.boundingBox();
   expect(box.x).toBeGreaterThanOrEqual(0); expect(box.x+box.width).toBeLessThanOrEqual(width);
  }
 }
});
