import type { ToeflOptionKey, ToeflSegment, ToeflStructureItem } from "../../../src/lib/toefl/types";
import { options, q, type QuestionSeed } from "./helpers";

export type StructureSeed = Omit<ToeflStructureItem, "id">;

function structureA(
  prompt: string,
  opts: [string, string, string, string],
  correctOption: ToeflOptionKey,
  explanation: string,
): StructureSeed {
  return {
    part: "A",
    prompt,
    options: options(...opts),
    correctOption,
    explanation,
  };
}

function seg(text: string, label?: ToeflOptionKey, underlined = false): ToeflSegment {
  return { text, label, underlined };
}

function structureB(
  segments: ToeflSegment[],
  correctOption: ToeflOptionKey,
  correction: string,
  explanation: string,
): StructureSeed {
  return {
    part: "B",
    sentenceSegments: segments,
    options: options(
      `(${segments.find((item) => item.label === "A")?.text ?? "A"})`,
      `(${segments.find((item) => item.label === "B")?.text ?? "B"})`,
      `(${segments.find((item) => item.label === "C")?.text ?? "C"})`,
      `(${segments.find((item) => item.label === "D")?.text ?? "D"})`,
    ),
    correctOption,
    correction,
    explanation,
  };
}

/** Part A: 20 sentence-completion items. */
export const structureCompletion: StructureSeed[] = [
  structureA(
    "___ of the Earth's surface is covered by water.",
    [
      "Approximately seventy percent",
      "There is approximately seventy percent",
      "It is approximately seventy percent",
      "That approximately seventy percent",
    ],
    "A",
    "The sentence already has a main verb ('is covered'), so it needs a noun phrase as the subject, not a clause.",
  ),
  structureA(
    "The professor, along with her research assistants, ___ attending the conference in Vienna.",
    ["is", "are", "were", "have been"],
    "A",
    "The subject is 'the professor' (singular); 'along with her research assistants' is a parenthetical phrase.",
  ),
  structureA(
    "Not until the late nineteenth century ___ widely used in surgery.",
    ["anesthesia was", "was anesthesia", "anesthesia had", "had anesthesia"],
    "B",
    "A negative expression at the beginning ('Not until...') triggers inversion of the auxiliary and subject: was anesthesia.",
  ),
  structureA(
    "The committee recommended that the proposal ___ before the final vote.",
    ["be revised", "is revised", "was revised", "will be revised"],
    "A",
    "The mandative subjunctive after 'recommended that' uses the base form: be revised.",
  ),
  structureA(
    "___ the severe weather, the excavation continued without interruption.",
    ["Despite", "Although", "Because", "However"],
    "A",
    "'Despite' is followed by a noun phrase ('the severe weather'); 'although' would require a clause.",
  ),
  structureA(
    "The more carefully you proofread your essay, ___ mistakes you will make.",
    ["the fewer", "fewer", "the fewest", "less"],
    "A",
    "The double comparative construction requires 'the more..., the fewer...'.",
  ),
  structureA(
    "___ by the ethics committee, the study was allowed to proceed.",
    ["Having approved", "Having been approved", "Approving", "To approve"],
    "B",
    "The study was approved by the committee, so the passive perfect participle 'Having been approved' is required.",
  ),
  structureA(
    "It was the lack of funding ___ delayed the construction of the new library.",
    ["that", "which", "what", "who"],
    "A",
    "This is a cleft sentence: 'It was X that...' emphasizes the cause.",
  ),
  structureA(
    "Neither the department chair nor the instructors ___ available for comment yesterday.",
    ["were", "was", "is", "has been"],
    "A",
    "With 'neither...nor', the verb agrees with the nearer subject ('the instructors', plural): were.",
  ),
  structureA(
    "The economist ___ research transformed the field received the Nobel Prize.",
    ["whose", "who", "which", "that"],
    "A",
    "'Whose research' expresses possession.",
  ),
  structureA(
    "Rarely ___ such a complete collection of medieval manuscripts.",
    ["a museum displays", "does a museum display", "a museum does display", "displays a museum"],
    "B",
    "The negative adverb 'Rarely' at the start triggers auxiliary-subject inversion: does a museum display.",
  ),
  structureA(
    "If the data ___ earlier, the team would have reached a different conclusion.",
    ["had been analyzed", "were analyzed", "have been analyzed", "would be analyzed"],
    "A",
    "The third conditional uses 'if + had been + past participle' in the passive.",
  ),
  structureA(
    "The policy, ___ was introduced last year, has reduced emissions significantly.",
    ["which", "that", "who", "whose"],
    "A",
    "A non-defining relative clause about a thing takes 'which', not 'that', after a comma.",
  ),
  structureA(
    "___ the temperature rises, the chemical reaction accelerates.",
    ["As", "Despite", "However", "Whereas"],
    "A",
    "'As' introduces a clause of proportion or time; the sentence needs a subordinating conjunction.",
  ),
  structureA(
    "She is one of the few researchers who ___ able to replicate the results.",
    ["are", "is", "was", "has been"],
    "A",
    "In 'one of the few researchers who...', the relative pronoun refers to 'researchers' (plural): are.",
  ),
  structureA(
    "The lecture was so detailed ___ many students filled several pages of notes.",
    ["that", "which", "as", "so"],
    "A",
    "The correlative pattern is 'so + adjective + that + clause'.",
  ),
  structureA(
    "___ the experiment, the students recorded their observations in a journal.",
    ["After conducting", "After conducted", "Having conducting", "To conduct"],
    "A",
    "'After conducting' is a reduced adverbial clause meaning 'after they conducted'.",
  ),
  structureA(
    "The new software is expected ___ by the end of the semester.",
    ["to be installed", "to install", "installing", "installed"],
    "A",
    "Passive infinitive after 'is expected': to be installed.",
  ),
  structureA(
    "There ___ several reasons why the project failed.",
    ["are", "is", "was", "has been"],
    "A",
    "'Several reasons' is plural, so 'there are' is required.",
  ),
  structureA(
    "No sooner ___ the announcement than the phones began to ring.",
    ["had the CEO made", "the CEO had made", "did the CEO made", "the CEO made"],
    "A",
    "'No sooner' at the beginning requires inversion with the past perfect: had the CEO made.",
  ),
];

/** Part B: 20 error-identification items. */
export const structureErrors: StructureSeed[] = [
  structureB(
    [
      seg("The museum's latest exhibition "),
      seg("features", "A", true),
      seg(" rare manuscripts that "),
      seg("was", "B", true),
      seg(" carefully "),
      seg("preserved", "C", true),
      seg(" for "),
      seg("centuries", "D", true),
      seg("."),
    ],
    "B",
    "were",
    "The antecedent of 'that' is 'rare manuscripts' (plural), so the verb must be 'were', not 'was'.",
  ),
  structureB(
    [
      seg("Each of the students ", "A", true),
      seg("have submitted", "B", true),
      seg(" their assignments ", "C", true),
      seg("before the deadline", "D", true),
      seg("."),
    ],
    "B",
    "has submitted",
    "'Each' is singular and takes a singular verb: has submitted.",
  ),
  structureB(
    [
      seg("The report ", "A", true),
      seg("which was published last week", "B", true),
      seg(" describe ", "C", true),
      seg("a significant change in policy", "D", true),
      seg("."),
    ],
    "C",
    "describes",
    "The subject 'The report' is singular, so the present-tense verb must be 'describes'.",
  ),
  structureB(
    [
      seg("Despite ", "A", true),
      seg("the weather was cold", "B", true),
      seg(", the team continued ", "C", true),
      seg("the excavation", "D", true),
      seg("."),
    ],
    "B",
    "the cold weather",
    "'Despite' must be followed by a noun phrase, not a clause. Use 'the cold weather' or change to 'Although the weather was cold'.",
  ),
  structureB(
    [
      seg("The professor suggested ", "A", true),
      seg("that the student ", "B", true),
      seg("rewrites the introduction", "C", true),
      seg("and submits it by Friday", "D", true),
      seg("."),
    ],
    "C",
    "rewrite the introduction",
    "The mandative subjunctive after 'suggested that' uses the base form 'rewrite'.",
  ),
  structureB(
    [
      seg("Neither the manager ", "A", true),
      seg("nor the employees ", "B", true),
      seg("was informed ", "C", true),
      seg("about the new policy", "D", true),
      seg("."),
    ],
    "C",
    "were informed",
    "With 'neither...nor', the verb agrees with the nearer subject 'the employees' (plural): were.",
  ),
  structureB(
    [
      seg("The company has invested heavily ", "A", true),
      seg("in renewable energy ", "B", true),
      seg("that has reduced ", "C", true),
      seg("its carbon emissions", "D", true),
      seg("."),
    ],
    "C",
    "which has reduced",
    "A non-defining relative clause after a comma requires 'which', not 'that'.",
  ),
  structureB(
    [
      seg("Not only the students ", "A", true),
      seg("but also the teacher ", "B", true),
      seg("were surprised ", "C", true),
      seg("by the results", "D", true),
      seg("."),
    ],
    "C",
    "was surprised",
    "With 'not only...but also', the verb agrees with the nearer subject 'the teacher' (singular): was.",
  ),
  structureB(
    [
      seg("The data collected during the study ", "A", true),
      seg("suggests ", "B", true),
      seg("that the hypothesis ", "C", true),
      seg("is correct", "D", true),
      seg("."),
    ],
    "B",
    "suggest",
    "'Data' is plural in academic English, so the verb should be 'suggest'.",
  ),
  structureB(
    [
      seg("Having finished the experiment ", "A", true),
      seg("the results were analyzed ", "B", true),
      seg("by the research team ", "C", true),
      seg("before the deadline", "D", true),
      seg("."),
    ],
    "B",
    "the research team analyzed the results",
    "The participle 'Having finished' must describe the subject. The research team finished the experiment and analyzed the results.",
  ),
  structureB(
    [
      seg("The library ", "A", true),
      seg("which was renovated last year ", "B", true),
      seg("offer ", "C", true),
      seg("longer opening hours", "D", true),
      seg("."),
    ],
    "C",
    "offers",
    "The subject 'The library' is singular, so the verb must be 'offers'.",
  ),
  structureB(
    [
      seg("She is one of the few scientists ", "A", true),
      seg("who has received ", "B", true),
      seg("the award twice ", "C", true),
      seg("in the past decade", "D", true),
      seg("."),
    ],
    "B",
    "who have received",
    "'Who' refers to 'scientists' (plural), so the verb should be 'have received'.",
  ),
  structureB(
    [
      seg("The new policy requires employees ", "A", true),
      seg("to complete the training ", "B", true),
      seg("before they will be allowed ", "C", true),
      seg("to access the system", "D", true),
      seg("."),
    ],
    "C",
    "before they are allowed",
    "A time clause uses the present tense, not 'will': before they are allowed.",
  ),
  structureB(
    [
      seg("Although ", "A", true),
      seg("the high cost ", "B", true),
      seg("the university decided ", "C", true),
      seg("to build the new laboratory", "D", true),
      seg("."),
    ],
    "B",
    "the cost was high",
    "'Although' must be followed by a clause. Use 'Although the cost was high' or 'Despite the high cost'.",
  ),
  structureB(
    [
      seg("The committee recommended ", "A", true),
      seg("that the proposal ", "B", true),
      seg("is revised ", "C", true),
      seg("before the final vote", "D", true),
      seg("."),
    ],
    "C",
    "be revised",
    "The mandative subjunctive after 'recommended that' requires 'be revised'.",
  ),
  structureB(
    [
      seg("The article provides ", "A", true),
      seg("a detailed analysis ", "B", true),
      seg("of the causes and consequences of climate change ", "C", true),
      seg("that are useful for policymakers", "D", true),
      seg("."),
    ],
    "D",
    "which is useful for policymakers",
    "The antecedent is 'analysis' (singular), and the clause is non-defining: which is useful.",
  ),
  structureB(
    [
      seg("By the time the guests arrived ", "A", true),
      seg("the food ", "B", true),
      seg("has already been served ", "C", true),
      seg("and the table was cleared", "D", true),
      seg("."),
    ],
    "C",
    "had already been served",
    "The past perfect is needed for the earlier event: had already been served.",
  ),
  structureB(
    [
      seg("The two theories are similar in their assumptions ", "A", true),
      seg("but ", "B", true),
      seg("they differ significantly ", "C", true),
      seg("in how do they explain the data", "D", true),
      seg("."),
    ],
    "D",
    "in how they explain the data",
    "An embedded question uses statement word order, without 'do': how they explain the data.",
  ),
  structureB(
    [
      seg("The manager was pleased ", "A", true),
      seg("to learn that ", "B", true),
      seg("the team have completed ", "C", true),
      seg("the project ahead of schedule", "D", true),
      seg("."),
    ],
    "C",
    "the team had completed",
    "The completion happened before the manager learned about it, so the past perfect is required.",
  ),
  structureB(
    [
      seg("Rarely ", "A", true),
      seg("a company recovers ", "B", true),
      seg("so quickly from such a significant loss ", "C", true),
      seg("without changing its strategy", "D", true),
      seg("."),
    ],
    "B",
    "does a company recover",
    "'Rarely' at the beginning triggers inversion: Rarely does a company recover...",
  ),
  structureB(
    [
      seg("The professor, ", "A", true),
      seg("together with her students, ", "B", true),
      seg("were invited ", "C", true),
      seg("to the conference", "D", true),
      seg("."),
    ],
    "C",
    "was invited",
    "The subject is 'The professor' (singular); 'together with her students' does not change the verb.",
  ),
  structureB(
    [
      seg("The new policy requires ", "A", true),
      seg("that every employee ", "B", true),
      seg("submits their identification badge ", "C", true),
      seg("before entering the building", "D", true),
      seg("."),
    ],
    "C",
    "submit their identification badge",
    "The mandative subjunctive after 'requires that' uses the base form 'submit'.",
  ),
  structureB(
    [
      seg("Neither of the two proposals ", "A", true),
      seg("were accepted ", "B", true),
      seg("by the committee ", "C", true),
      seg("last week", "D", true),
      seg("."),
    ],
    "B",
    "was accepted",
    "'Neither of' is singular and takes a singular verb: was accepted.",
  ),
  structureB(
    [
      seg("The article, ", "A", true),
      seg("that was published ", "B", true),
      seg("in a leading journal, ", "C", true),
      seg("has influenced several fields", "D", true),
      seg("."),
    ],
    "B",
    "which was published",
    "A non-defining relative clause after a comma requires 'which', not 'that'.",
  ),
  structureB(
    [
      seg("Although the storm was approaching, ", "A", true),
      seg("but the team continued ", "B", true),
      seg("the expedition ", "C", true),
      seg("despite the warnings", "D", true),
      seg("."),
    ],
    "B",
    "the team continued",
    "'Although' already marks the contrast, so 'but' is redundant and must be removed.",
  ),
];

export type { QuestionSeed };
