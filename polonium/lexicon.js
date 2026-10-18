// Other names for each word of the 2024 line. Each letter is a tile; a strike flips
// it to the next face, which is the letter at the same position in the next name.
// The last letter's face carries the rest of a longer name; a shorter name leaves
// an empty face, and an empty tile is gone.
//
// Written by Claude Code on 2026-10-18 from standard exonyms and transliterations;
// the choice of languages per word is a draft for Xyh to reorder, cut, or replace.
// Checked by web search: Gduńsk (Kashubian for Gdańsk) and Polish press usage
// "Aleksandr Litwinienko" (not "Aleksander"). The rest are standard forms not
// individually looked up. Language codes are for reading this file; the reel does
// not show them.

export default {
  Curie:          [['ru', 'Кюри']],
  Polonia:        [['pl', 'Polska'], ['fr', 'Pologne'], ['ru', 'Польша']],
  Marie:          [['pl', 'Maria'], ['ru', 'Мария']],
  Prussia:        [['pl', 'Prusy'], ['de', 'Preußen'], ['ru', 'Пруссия']],
  USSR:           [['ru', 'СССР'], ['pl', 'ZSRR'], ['fr', 'URSS']],
  Pierre:         [['pl', 'Piotr'], ['ru', 'Пьер']],
  Czechoslovakia: [['pl', 'Czechosłowacja'], ['cs', 'Československo'], ['fr', 'Tchécoslovaquie'], ['ru', 'Чехословакия']],
  Alexander:      [['pl', 'Aleksandr'], ['fr', 'Alexandre'], ['ru', 'Александр']],
  Litvinenko:     [['pl', 'Litwinienko'], ['ru', 'Литвиненко']],
  Danzig:         [['pl', 'Gdańsk'], ['ru', 'Гданьск'], ['csb', 'Gduńsk']]
};
