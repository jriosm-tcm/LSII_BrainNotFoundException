import {expect,test} from '@playwright/test';
test('language preference persists across catalog and login',async({page})=>{
  await page.goto('/');
  await page.getByLabel('Language').selectOption('es');
  await expect(page.getByRole('heading',{name:/Explorar vídeos/})).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Language')).toHaveValue('es');
  await page.goto('/login');
  await expect(page.getByRole('heading',{name:'Bienvenido de nuevo'})).toBeVisible();
  await page.getByLabel('Language').selectOption('ca');
  await expect(page.getByRole('heading',{name:'Benvingut de nou'})).toBeVisible();
});
