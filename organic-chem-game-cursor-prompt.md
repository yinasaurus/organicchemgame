# Cursor Build Prompt — "Synthesis Route" Organic Chemistry Game

Copy everything below into Cursor as your initial prompt (or break it into the phased chunks at the bottom if you want to build incrementally).

---

## PROMPT START

Build a web app called **"Synthesis Route"** — a study game for JC/A-Level (H2 Chemistry) students to practice organic chemistry reaction pathways. Students are given a starting organic compound and a target compound, and must pick the correct sequence of reagents and conditions to convert one into the other, functional group by functional group.

### Tech stack
- React + TypeScript, Vite
- Tailwind CSS for styling
- Framer Motion for animations
- Zustand (or React Context) for game state
- All molecule structures rendered as clean 2D skeletal-formula-style SVGs (not photorealistic 3D) — keep it exam-paper legible
- No backend needed initially — all reaction data lives in a local JSON/TS data file so it's easy to extend

### Core game loop
1. Player is shown a **starting compound** (structure + name) and a **target compound**.
2. Below/beside it is a **reagent shelf**: a set of draggable reagent "bottles" (e.g. `KMnO₄ / H⁺, heat`, `NaBH₄`, `HBr`, `conc. H₂SO₄, heat`, `PCl₅`, `NH₃ (excess), ethanol, heat`, `Na₂Cr₂O₇ / H⁺`, `Br₂ (aq)`, `Br₂ / UV light`, etc.), each labeled with reagent + condition, styled like a lab reagent bottle.
3. Player **drags a reagent onto the compound** (or taps it on mobile — must support touch).
4. The app checks whether that reagent correctly transforms the *current* compound one step forward along a valid path toward the target.
   - If **correct**: play a transformation animation appropriate to the reaction type (see Animation Spec below), update the displayed compound to the new structure/name, and show a one-line mechanism note (e.g. "Nucleophilic substitution: Br⁻ leaving group replaced by OH⁻").
   - If **incorrect**: shake animation + a short explanation of *why* it's wrong (e.g. "This reagent oxidizes primary alcohols, but your compound is a tertiary alcohol — no reaction.") — feedback should teach, not just say "wrong."
5. Player repeats until reaching the target compound. Some puzzles require 1 step, others 3–4 (multi-step synthesis routes), matching real exam-style questions.
6. Track: moves used vs. optimal path, streak, and a per-topic mastery score.

### UI/UX requirements
- Clean, uncluttered, "digital lab bench" aesthetic — light background, one clear focal molecule in the center, reagent shelf along the bottom or side.
- Must be legible and readable on a laptop *and* usable on a phone/tablet (many students will use this to revise on the MRT/bus) — responsive layout, touch-friendly drag targets (min 44px).
- Show functional group highlighting: when hovering a reagent, briefly highlight which part of the molecule it would act on, to build pattern recognition.
- A "Show Hint" button that costs points but reveals the reagent category (e.g. "You need an oxidizing agent").
- A "Mechanism view" toggle for advanced students: shows curly arrows for the step (optional stretch feature).
- Progress bar / level select screen organized by **H2 Chemistry topic**: Alkanes, Alkenes, Halogenoalkanes, Alcohols, Aldehydes & Ketones, Carboxylic Acids & Derivatives, Arenes, Amines, Amino Acids/Proteins, plus a "Mixed Synthesis Route" mode combining multiple topics for the harder A-level-style questions.
- End-of-puzzle summary screen: compound-by-compound recap of the route taken, with reaction type named for each step (good for revision notes / screenshotting).

### Animation spec (Framer Motion) — tie each animation to the actual reaction type, not just decoration
- **Reflux / heating**: show a round-bottom flask with a condenser, animate rising vapor droplets that condense and drip back down, subtle heat-shimmer under the flask, while the transformation completes.
- **Oxidation with acidified KMnO₄ / K₂Cr₂O₇**: animate the reagent liquid color changing (purple→colorless, or orange→green) as it's "added" via a dropper/pipette, synced with the compound updating.
- **Reduction (NaBH₄ / LiAlH₄)**: gentle bubbling animation in a flask.
- **Halogenation with UV light**: flash/strobe icon over the flask plus a small radical "spark" animation on the bond being broken.
- **Substitution/addition of a small reagent (HBr, Br₂(aq), H₂O)**: pipette or syringe animates dripping into the flask, ripple effect on contact.
- **Esterification / hydrolysis**: two reagent icons animate merging with a small "+" then "→", flask gently swirls (stirring animation — rotating subtle swirl lines inside the flask).
- **Titration-style steps** (e.g. amino acid acid-base behavior, or any acid/base neutralization step): animate a burette above the flask dripping liquid, with a color-change indicator flash at the "endpoint."
- Keep every animation **under ~1.5 seconds** so the game stays snappy for repeated drilling — this is a study tool, not a cutscene-heavy game.
- All animations should have a "reduced motion" fallback (respect `prefers-reduced-motion`, and add a settings toggle to turn animations off for players who just want speed-drilling).

### Reaction/content database (build as a typed data file, e.g. `reactions.ts`)
Model each compound as a node and each valid reagent as an edge, e.g.:

```ts
type FunctionalGroup = "alkane" | "alkene" | "haloalkane" | "alcohol" | "aldehyde" | "ketone" | "carboxylicAcid" | "acylChloride" | "ester" | "amine" | "nitrile" | "arene" | "amide";

interface Compound {
  id: string;
  name: string;          // IUPAC name
  smiles: string;        // for rendering structure
  functionalGroup: FunctionalGroup;
}

interface Reaction {
  from: string;           // Compound id
  to: string;             // Compound id
  reagent: string;        // display label, e.g. "KMnO4 / H+, heat"
  conditions: string;     // e.g. "reflux"
  reactionType: string;   // e.g. "oxidation", "nucleophilic substitution"
  animation: "reflux" | "oxidationColorChange" | "reduction" | "uvHalogenation" | "pipetteAdd" | "esterify" | "titrate";
  mechanismNote: string;  // 1-line teaching explanation
}
```

Seed this file with the standard H2 Chemistry organic reaction map — include the well-known JC pathways such as:
- Alkane → haloalkane (UV/Cl₂ or Br₂)
- Alkene → haloalkane (HX addition), → diol (cold dilute KMnO₄), → alcohol (steam/H₂O, H⁺ catalyst), → alkane (H₂/Ni)
- Haloalkane → alcohol (NaOH(aq), reflux), → nitrile (KCN/ethanol), → amine (NH₃ excess, ethanol, heat), → alkene (KOH/ethanol, elimination)
- Primary alcohol → aldehyde (mild oxidation, Cr₂O₇²⁻/H⁺, distill) → carboxylic acid (excess oxidation, reflux)
- Secondary alcohol → ketone (oxidation)
- Tertiary alcohol → no reaction with oxidizing agents (important "trap" case for the game!)
- Carboxylic acid ↔ acyl chloride (PCl₅ or SOCl₂) ↔ ester (alcohol, H⁺ catalyst / acyl chloride + alcohol) ↔ amide (NH₃)
- Nitrile → carboxylic acid (acid hydrolysis) or → amine (reduction, LiAlH₄)
- Arenes: nitration (conc. HNO₃/H₂SO₄), Friedel-Crafts, side-chain oxidation
- Amino acids: zwitterion behavior, esterification, peptide bond formation

Make sure "wrong answer" feedback specifically teaches **common JC misconceptions** — e.g. trying to oxidize a tertiary alcohol, using the wrong solvent (aqueous vs. ethanolic KOH → substitution vs. elimination), or confusing acyl chloride vs. carboxylic acid reactivity.

### Difficulty / study modes
- **Practice mode**: no timer, unlimited hints, full mechanism notes shown.
- **Exam mode**: timed, no hints, mimics A-level "outline a synthesis route" question format — end screen shows a mark-scheme-style step list.
- **Spaced revision mode**: surface topics/reactions the player has gotten wrong most often (track per-reaction accuracy in local storage).

### Accessibility / correctness for a study tool
- All compound names must be correct IUPAC names.
- Include a toggle for structural formula vs. skeletal formula vs. displayed formula, since JC students need to recognize all three.
- Cite reaction conditions exactly as expected in Singapore A-level answers (e.g. "NaOH(aq), heat under reflux" not just "NaOH").

### Deliverable structure
- `/src/components/` — MoleculeCanvas, ReagentShelf, ReagentBottle, FeedbackToast, TopicSelect, RouteSummary
- `/src/data/reactions.ts` — the reaction graph described above
- `/src/lib/pathValidation.ts` — logic to check if a dragged reagent is a valid next step toward the target
- `/src/state/gameStore.ts` — Zustand store for current compound, target, score, streak, mistakes log
- Start by scaffolding the project, then implement the Alcohols + Halogenoalkanes topics fully (smallest complete vertical slice), get that playable end-to-end with one working animation type, before expanding to the rest of the reaction database.

## PROMPT END

---

### If you'd rather build it in phases (recommended for Cursor)
Paste these one at a time instead of the whole thing at once — Cursor tends to do better with a scoped first pass:

1. **Phase 1**: "Scaffold the project + build the Alcohols topic only (primary/secondary/tertiary alcohol reactions) with static structures, no animation yet, just correct/incorrect logic and drag-and-drop."
2. **Phase 2**: "Add Framer Motion animations for reflux, oxidation color-change, and pipette-add, wired to the Phase 1 logic."
3. **Phase 3**: "Add the remaining topics (Halogenoalkanes, Alkenes, Carbonyls, Carboxylic Acids, Arenes, Amines) using the same reaction-graph pattern."
4. **Phase 4**: "Add Practice/Exam/Spaced-revision modes, local-storage progress tracking, and the route summary screen."

This way you get a testable game after Phase 1 instead of one giant untested feature dump.
