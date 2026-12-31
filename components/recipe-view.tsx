import { splitAmount } from "@/lib/amounts";
import { isSteps, type Block, type Recipe } from "@/lib/parse";
import { KeepAwake } from "./keep-awake";
import { Ingredient, ScalePicker, ScaleProvider, Step } from "./scale";

/** A recipe from its title down to its last note. */
export function RecipeView({ recipe }: { recipe: Recipe }) {
  const { title, draft, scales, intro, ingredients, sections } = recipe;
  return (
    <ScaleProvider>
      <KeepAwake />
      <h1>
        {title}
        {draft && <span className="draft"> (draft)</span>}
      </h1>
      {intro.length > 0 && (
        <div className="notes">
          <Blocks blocks={intro} />
        </div>
      )}
      <div className="columns">
        {ingredients && (
          <section className="ingredients">
            <h2>{ingredients.title}</h2>
            {scales.length > 1 && <ScalePicker scales={scales} />}
            <Blocks blocks={ingredients.blocks} ingredients />
          </section>
        )}
        {sections.length > 0 && (
          <div className="method">
            {sections.map(({ title, blocks }, index) => (
              <section
                key={index}
                className={isSteps(title) ? "steps" : "notes"}
              >
                <h2>{title}</h2>
                <Blocks blocks={blocks} />
              </section>
            ))}
          </div>
        )}
      </div>
    </ScaleProvider>
  );
}

/**
 * The lists are checkboxes, so that a tap crosses an ingredient or a step off.
 * How that looks is all in the CSS.
 */
function Blocks({
  blocks,
  ingredients = false,
}: {
  blocks: Block[];
  ingredients?: boolean;
}) {
  const List = ingredients ? "ul" : "ol";
  const hasAmounts = blocks.some(
    (block) =>
      block.type === "list" && block.items.some((item) => splitAmount(item)[0]),
  );
  return blocks.map((block, index) =>
    block.type === "html" ? (
      <div key={index} dangerouslySetInnerHTML={{ __html: block.html }} />
    ) : (
      <List key={index} role="list">
        {block.items.map((item, position) => (
          <li key={position}>
            <label>
              <input type="checkbox" />
              {ingredients ? (
                <Ingredient html={item} column={hasAmounts} />
              ) : (
                <>
                  <span className="number">{block.start + position}.</span>
                  <Step html={item} />
                </>
              )}
            </label>
          </li>
        ))}
      </List>
    ),
  );
}
