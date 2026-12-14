const {test,expect}=require('@playwright/test');
test('expanded workspace modules open and render',async({page})=>{
 await page.goto('/app.html#payments');
 const views=[['payments','Payments.'],['invoices','Invoices.'],['delivery','Delivery.'],['inventory','Inventory.'],['storefront','Storefront.'],['expenses','Expenses.'],['suppliers','Suppliers.'],['marketing','Marketing.'],['team','Team.']];
 for(const [id,title] of views){
  await page.locator('[data-view="'+id+'"]').click();
  await expect(page.locator('#'+id)).toBeVisible();
  await expect(page.locator('#'+id+' h1')).toHaveText(title);
 }
});
test('expenses can be added in the local workspace',async({page})=>{
 await page.goto('/app.html#expenses');
 page.on('dialog',async dialog=>{await dialog.accept(dialog.message().includes('Amount')?'250':'Packaging')});
 await page.locator('[data-plus="add-expense"]').click();
 await expect(page.locator('#plusExpenses')).toContainText('Packaging');
 await expect(page.locator('#plusExpenses')).toContainText('₹250');
});
