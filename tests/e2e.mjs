import { check } from '../demo/check.mjs'
const box = (p) => p.getByRole('link', { name: 'Chicken biryani' })

check(async ({ open, look, ok, base }) => {
  const res = await fetch(`${base}/api/chef`, { method: 'POST', body: '{"question":"hi"}' })
  ok('AI route refuses signed-out visitors', res.status === 401, res.status)
  for (const p of ['/api/reset-list', '/api/shopping-list/cleanup']) ok(`${p} is gone`, (await fetch(base + p)).status === 404)

  await Promise.all([desktop(), phone()])

  async function desktop() {
    const p = await open(false)
    await p.goto('/dashboard'); ok('signed-out visitor goes to login', p.url().endsWith('/login'), p.url())
    await look(p, 'login'); await p.getByRole('button', { name: /google/i }).click(); await box(p).waitFor()
    ok("hides other people's recipes", !(await p.getByText("Someone else's").count())); await look(p, 'recipes')
    await p.getByRole('searchbox').fill('rice'); await p.waitForURL(/query=rice/); await p.getByRole('link', { name: 'Banana pancakes' }).waitFor({ state: 'detached' })
    ok('search looks in ingredients', (await p.locator('article').count()) === 2, await p.locator('article').count())
    await p.goto('/dashboard'); await box(p).click(); await p.getByRole('heading', { name: 'Method' }).waitFor()
    for (let i = 0; i < 3; i++) await p.getByRole('button', { name: 'More servings' }).click()
    ok('servings scale the amounts', await p.getByText('3 cups basmati rice').isVisible()); await look(p, 'recipe')
    await p.getByRole('button', { name: 'Start cooking' }).click(); await p.getByRole('button', { name: 'Start a 30:00 timer' }).click(); await p.getByRole('timer').waitFor(); await look(p, 'cook', false)
    await p.keyboard.press('ArrowRight'); ok('arrow keys move steps', await p.getByText('Step 2 of 5').isVisible()); await p.keyboard.press('Escape')

    await p.goto('/dashboard/add-recipe'); await p.getByLabel('Name', { exact: true }).fill('Test soup'); await p.getByText('Paste a whole list').click()
    await p.getByLabel('Ingredients, one per line').fill('1 1/2 cups stock\n2 carrots'); await p.getByRole('button', { name: 'Add these' }).click(); await p.getByLabel(/Method/).fill('1. Boil for 5 minutes')
    await p.locator('input[type=file]').setInputFiles({ name: 'সুপ photo.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64') })
    await look(p, 'form'); await p.getByRole('button', { name: 'Save recipe' }).click(); await p.getByRole('heading', { name: 'Test soup' }).waitFor()
    ok('saves a pasted recipe', await p.getByText('1 1/2 cups stock').isVisible()); ok('saves the photo', await p.locator('article img').evaluate((i) => i.complete && i.naturalWidth > 0))
    await p.getByRole('link', { name: 'Edit' }).click(); await p.getByLabel('Name', { exact: true }).fill('Carrot soup'); await p.getByRole('button', { name: 'Save changes' }).click(); await p.getByRole('heading', { name: 'Carrot soup' }).waitFor()
    ok('editing keeps the photo', (await p.locator('article img').count()) === 1)
    await p.getByRole('link', { name: 'Edit' }).click(); await p.getByRole('button', { name: 'Delete recipe' }).click(); await box(p).waitFor(); ok('deletes a recipe', !(await p.getByRole('link', { name: 'Carrot soup' }).count()))

    await p.goto('/dashboard/meal-planner'); await p.locator('section').getByRole('link', { name: 'Lemon rice' }).waitFor(); await look(p, 'planner')
    const from = await p.locator('aside li', { hasText: 'Mishti doi' }).boundingBox(), to = await p.locator('section').nth(2).boundingBox()
    await p.mouse.move(from.x + 40, from.y + 15); await p.mouse.down(); await p.mouse.move(to.x + 60, to.y + 90, { steps: 12 }); await p.mouse.up()
    ok('drag and drop plans a meal', await p.locator('section').nth(2).getByRole('link', { name: 'Mishti doi' }).waitFor().then(() => true, () => false))
    await p.getByRole('button', { name: 'Remove Mishti doi from Wednesday' }).click(); await p.getByRole('button', { name: 'Undo' }).click()
    ok('undo brings a meal back', await p.locator('section').nth(2).getByRole('link', { name: 'Mishti doi' }).waitFor().then(() => true, () => false))
    await p.getByRole('button', { name: 'Clear week' }).click(); await p.getByText('Week cleared').waitFor(); await p.getByRole('button', { name: 'Previous week' }).click()
    ok('clearing one week keeps the others', await p.locator('section').getByRole('link', { name: 'Masoor dal' }).waitFor().then(() => true, () => false))
    await p.getByRole('button', { name: 'Next week' }).click(); await p.getByRole('button', { name: 'Copy last week' }).click(); ok('copies last week', await p.getByText('1 meal copied').waitFor().then(() => true, () => false))
    await p.goto('/dashboard/AI-Chef'); await p.getByLabel('Your cooking question').fill('eggs and rice'); await p.getByRole('button', { name: 'Ask' }).click(); await p.getByRole('button', { name: 'Save to my box' }).waitFor(); await look(p, 'chef')
    await p.getByRole('button', { name: 'Save to my box' }).click(); await p.getByRole('heading', { name: 'Add a recipe' }).waitFor(); ok('AI recipe fills the form', (await p.getByLabel('Name', { exact: true }).inputValue()) === 'Spinach egg fried rice')
    await p.goto('/dashboard/recipe/nope'); ok('missing recipe explains itself', await p.getByText('in your box').isVisible().catch(() => false))
    await p.goto('/dashboard'); await p.getByRole('button', { name: 'Log out' }).click(); await p.waitForURL(/login/); ok('logs out', true)
  }
  async function phone() {
    const p = await open(true)
    await p.goto('/login'); await look(p, 'phone-login'); await p.getByRole('button', { name: /google/i }).click(); await box(p).waitFor(); await look(p, 'phone-recipes', false)
    await p.goto('/dashboard/shopping-list'); await p.getByText('coffee beans').waitFor(); await p.getByRole('button', { name: 'Fill from meal plan' }).click()
    ok('adds up amounts across meals', await p.getByText('3 cups basmati rice').waitFor().then(() => true, () => false)); await p.getByLabel('3 cups basmati rice', { exact: true }).check(); await look(p, 'phone-shopping')
    await p.reload(); ok('ticks are saved', await p.getByLabel('3 cups basmati rice', { exact: true }).isChecked()); await p.getByRole('button', { name: 'Empty the list' }).click(); await p.getByText('Nothing to buy').waitFor()
    await p.getByRole('navigation').getByRole('link', { name: 'Planner' }).click(); await p.locator('section').getByRole('link', { name: 'Chicken biryani' }).waitFor(); ok('emptying the list keeps the meal plan', true)
    await p.getByRole('button', { name: 'Add to Friday dinner' }).click(); await look(p, 'phone-picker', false); await p.getByRole('dialog').getByRole('button', { name: /Garlic spinach/ }).click()
    ok('tap to add works on a phone', await p.locator('section').nth(4).getByRole('link', { name: 'Garlic spinach' }).waitFor().then(() => true, () => false)); await look(p, 'phone-planner')
    await p.goto('/dashboard/recipe/aaaaaaaa-0000-4000-8000-000000000001'); await look(p, 'phone-recipe')
  }
}, { ignore: [/status of 404/] })
