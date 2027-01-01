# Austin's Recipes

The site at [recipes.simas.io](https://recipes.simas.io). Every recipe is one
Markdown file in `recipes`.

## Adding a recipe

Make a file like `recipes/fruit-dip.md`. Its name becomes the address,
`/fruit-dip`.

```markdown
---
title: Fruit Dip
group: Sauces and dips
tags: [appetizer, no-cook, plan-ahead]
---

## Ingredients

- 8 oz cream cheese
- (1) 7 oz jar marshmallow creme

## Steps

1. Combine ingredients in bowl.
2. Beat on medium speed until smooth.
3. Chill in refrigerator before serving.
```

- `group` is the recipe's place on the home page: Mains, Sides, Sauces and dips,
  Desserts or Drinks. Any other name makes a new group.
- `tags` can be anything, as many as you like or none. There is no list of tags
  to keep up. A new one shows up on the home page as soon as a recipe has it.
- `draft: true` marks a recipe as not finished. One without any ingredients or
  steps yet is listed by name under "To write".
- `scale: true` lets you scale the recipe by 0.5x, 1x, 2x, 3x or 4x. Choose
  others with `scale: [1, 2, 6]`, or with any of
  `scale: { min: 1, max: 6, step: 0.5 }`. Amounts in the steps scale too when
  they have a unit, like "0.5 cups". Times, temperatures, can sizes and amounts
  "each" or "per" something stay the same.

Link to another recipe with its address: `[Tartar Sauce](/tartar-sauce)`.

The commit message is what the site shows next to a past version, so say what
changed: "less sugar, longer marinade". Changing only tags or formatting does
not make a new version.

## Writing style

1. Title, ingredients, steps, and short notes at the end only if needed. No
   intro, story or photos.
2. An ingredient is an amount, a unit, a name, and then any prep after a comma:
   "1 cup celery, finely chopped". List them roughly in the order they are used.
3. Decimals, not fractions. Short units: tsp, tbsp, oz, lb.
4. Cans and packages have the count in parentheses and then the size: "(1) 15 oz
   can black beans, drained".
5. No amount when it is to taste or doesn't matter: "salt".
6. Steps are short commands that start with a verb, about 10 words. Related
   actions share a step. Don't explain why.
7. Prep that is already in an ingredient is not a step: "0.5 cups butter,
   melted" needs no step to melt the butter.
8. Leave out what anyone who uses the appliance knows, such as checking a bread
   machine's blades or keeping its lid closed.
9. Say when something is done by how it looks or feels: "until golden brown".
10. Ingredient names are bold in the steps.
11. A recipe with several parts has the same subheadings (`### Sauce`) under
    Ingredients and Steps.
12. Every step ends with a period.
13. Temperatures look like "350° F".

## Working on the site

It is a [Next.js](https://nextjs.org) site that is built into plain files.

- `npm install`, then `npm run dev` to see it at http://localhost:3000.
- `npm test` runs the tests, and `npm run lint` checks the code.
- Vercel publishes `master`, and makes a preview of every other branch.
- Past versions come from the Git history of each file in `recipes`, so renaming
  a file starts its history over.
