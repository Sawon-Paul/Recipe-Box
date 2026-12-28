// Sample data for "npm run demo". Signing in with Google opens this demo account.
const me = '11111111-1111-4111-8111-111111111111', other = '22222222-2222-4222-8222-222222222222'
const day = (n) => { const d = new Date(); d.setHours(12); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
const id = (n) => `aaaaaaaa-0000-4000-8000-${String(n).padStart(12, '0')}`
const recipe = (n, title, category, cooking_time, servings, list, steps, is_favorite = false, user_id = me) => ({ id: id(n), title, category, cooking_time, servings, instructions: steps.join('\n'), is_favorite, user_id, image_url: '', created_at: new Date(Date.UTC(2026, 10, 30 - n)).toISOString(), ingredients: list.map((l, i) => { const [qty, unit, name] = l.split('|'); return { id: String(i), qty, unit, name } }) })
const plan = (n, r, d, meal_type, day_) => ({ id: id(100 + n), user_id: me, recipe_id: id(r), day: day_, date: day(d), meal_type, order: n, created_at: new Date().toISOString() })

export default {
  hint: 'Press "Log in with Google" to enter the demo account.',
  env: { OPENROUTER_API_KEY: 'demo', OPENROUTER_URL: 'http://127.0.0.1:54399/demo/chat' },
  users: [{ id: me, email: 'demo@example.com', password: 'demo' }],
  fks: { meal_plans: { recipe_id: 'recipes' }, shopping_list_items: { meal_plan_id: 'meal_plans' } },
  defaults: { shopping_list_items: { is_checked: false, category: 'Other', meal_plan_id: null }, meal_plans: { order: 0 } },
  unique: { shopping_list_items: [['meal_plan_id', 'name']] },
  rls: (table, row, user) => row.user_id === user?.id,
  routes: {
    '/demo/chat': (body) => ({ choices: [{ message: { content: JSON.stringify(/instead|how/i.test(body.messages[1].content) ? { text: 'Stir a tablespoon of lemon juice into a cup of milk and leave it for five minutes.' } : { text: 'This is a sample answer from the demo.', recipe: { title: 'Spinach egg fried rice', cooking_time: '15 min', servings: '2', category: 'Dinner', ingredients: ['2 cups cooked rice', '3 eggs', '2 handfuls spinach', '1 tbsp soy sauce'], steps: ['Scramble the eggs and set them aside.', 'Fry the rice for 5 minutes.', 'Stir in the spinach, eggs and soy sauce.'] } }) } }] }),
  },
  tables: {
    recipes: [
      recipe(1, 'Chicken biryani', 'Dinner', '1 h 30 min', '6', ['2|cups|basmati rice', '500|g|chicken', '1|cup|yoghurt', '3||onions', '4|cloves|garlic', '1/2|tsp|turmeric'], ['Soak the rice for 30 minutes.', 'Fry the onions until deep golden.', 'Marinate the chicken in yoghurt, garlic and turmeric.', 'Layer the chicken and rice, cover, and steam for 25 minutes.', 'Rest for 10 minutes, then lift through gently.'], true),
      recipe(2, 'Masoor dal', 'Lunch', '35 min', '4', ['1|cup|red lentils', '2||tomatoes', '1||onions', '1|tsp|cumin seeds', '3|cups|water'], ['Simmer the lentils in the water for 20 minutes.', 'Fry the cumin, onion and tomatoes.', 'Stir together and season.']),
      recipe(3, 'Banana pancakes', 'Breakfast', '20 min', '2', ['2||ripe bananas', '2||eggs', '1/2|cup|oats', '1|tsp|butter'], ['Mash the bananas and beat in the eggs and oats.', 'Fry small spoonfuls for 2 minutes on each side.'], true),
      recipe(4, 'Garlic spinach', 'Lunch', '10 min', '2', ['1|bunch|spinach', '3|cloves|garlic', '1|tbsp|olive oil'], ['Warm the garlic in the oil.', 'Add the spinach and stir until it wilts.']),
      recipe(5, 'Mishti doi', 'Dessert', '8 hours', '6', ['1|litre|whole milk', '3/4|cup|sugar', '2|tbsp|yoghurt'], ['Reduce the milk by half.', 'Caramelise the sugar and stir it in.', 'Cool until warm, whisk in the yoghurt and leave overnight.']),
      recipe(6, 'Lemon rice', 'Lunch', '25 min', '4', ['1|cup|basmati rice', '1||lemon', '1/2|tsp|turmeric', '1|handful|coriander'], ['Cook and cool the rice.', 'Toss with lemon, turmeric and coriander.']),
      recipe(7, "Someone else's recipe", 'Dinner', '1 h', '2', ['1||secret'], ['This must never be visible.'], false, other),
    ],
    meal_plans: [plan(1, 1, 0, 'Dinner', 'Monday'), plan(2, 6, 1, 'Lunch', 'Tuesday'), plan(3, 3, 5, 'Breakfast', 'Saturday'), plan(4, 2, -7, 'Lunch', 'Monday')],
    shopping_list_items: [{ id: id(201), user_id: me, name: '1 bag coffee beans', category: 'Other', is_checked: false, meal_plan_id: null, created_at: '2026-11-01T00:00:00Z' }],
  },
}
