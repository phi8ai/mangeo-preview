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

test('signature workflow screens open and render',async({page})=>{
 await page.goto('/app.html#chatorder');
 const views=[['chatorder','Chat-to-Order.'],['profit','Profit Tracker.'],['predictor','Stock Predictor.'],['repeat','Repeat Buyer Radar.'],['tracking','Customer Tracking.'],['brief',"Today's Business Brief."]];
 for(const [id,title] of views){
  await page.locator('[data-view="'+id+'"]').click();
  await expect(page.locator('#'+id)).toBeVisible();
  await expect(page.locator('#'+id+' h1')).toHaveText(title);
 }
});
test('voice capture gives a clear fallback when browser speech is unavailable',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(window,'SpeechRecognition',{configurable:true,value:undefined});Object.defineProperty(window,'webkitSpeechRecognition',{configurable:true,value:undefined})});
 await page.goto('/app.html#chatorder');
 await page.locator('[data-plus="voice-start"]').click();
 await expect(page.locator('#voiceStatus')).toContainText('not supported');
});
test('sample workspace loads only into an empty account',async({page})=>{
 await page.goto('/app.html');
 page.on('dialog',async dialog=>{await dialog.accept()});
 await page.locator('[data-seed="1"]').click();
 await expect(page.locator('#sOrders')).toHaveText('3');
 await page.locator('[data-view="customers"]').click();
 await expect(page.locator('#customersTable')).toContainText('Aarav Demo');
});
test('sample workspace never overwrites existing records',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('mangeo-v1',JSON.stringify({customers:[{id:'keep-c',name:'Keep Me'}],products:[],orders:[]})));
 await page.goto('/app.html');
 page.on('dialog',async dialog=>{await dialog.accept()});
 await page.locator('[data-seed="1"]').click();
 await expect(page.locator('#sOrders')).toHaveText('0');
 await page.locator('[data-view="customers"]').click();
 await expect(page.locator('#customersTable')).toContainText('Keep Me');
});

test('Chat-to-Order drafts sync back into the main Orders dashboard',async({page})=>{
 await page.goto('/app.html');
 page.on('dialog',async dialog=>{await dialog.accept()});
 await page.locator('[data-seed="1"]').click();
 await page.locator('[data-view="chatorder"]').click();
 await page.locator('#chatInput').fill('2 Everyday Tote for Aarav Demo');
 await page.locator('[data-plus="parse-chat"]').click();
 await expect(page.locator('#chatProduct')).toHaveValue('demo-p1');
 await expect(page.locator('#chatCustomer')).toHaveValue('demo-c1');
 await page.locator('[data-plus="create-chat-order"]').click();
 await page.locator('[data-view="orders"]').click();
 await expect(page.locator('#sOrders')).toHaveText('4');
 await expect(page.locator('#ordersTable')).toContainText('Aarav Demo');
});
