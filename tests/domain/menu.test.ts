import { hasMoreToTell, ingredientList } from '../../src/domain/menu';

const dish = (...ingredients: string[]) => ({
  id: 'plato',
  name: 'Plato',
  description: '',
  price: 1,
  ingredients,
});

test.each([
  [['Gallina criolla', 'Yuca fresca', 'Cilantro'], 'Gallina criolla, yuca fresca y cilantro.'],
  [['Panela', 'Agua'], 'Panela y agua.'],
  [['Masa', 'Higos'], 'Masa e higos.'],
  [['Limón', 'Hielo'], 'Limón y hielo.'],
  [['Hielo'], 'Hielo.'],
])('los ingredientes %j se leen como una frase', (ingredients, sentence) => {
  expect(ingredientList(dish(...ingredients))).toBe(sentence);
});

test('solo hay más que contar si falta algún ingrediente por nombrar', () => {
  const water = { ...dish('Panela', 'Agua', 'Limón'), name: 'Agua de Panela' };
  expect(hasMoreToTell({ ...water, description: 'Con limón.' })).toBe(false);
  expect(hasMoreToTell({ ...water, description: 'Bien fría.' })).toBe(true);
});
