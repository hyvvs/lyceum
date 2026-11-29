import {
  Button,
  ChatBubble,
  Chip,
  GlassCard,
  GlassPanel,
  Icon,
  Input,
  SegmentedControl,
} from "@lyceum/ui";
import { Link, useSearch } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useDocumentTitle } from "./use-document-title";

type Stage = "understand" | "apply" | "reflect";

const stages = [
  {
    id: "understand",
    title: "Understand",
    subtitle: "See the two layers",
    heading: "Find the inner function.",
    expression: "f(x) = (3x² + 1)⁴",
    explanation:
      "A composition hides one function inside another. Here, the inner expression is 3x² + 1; the fourth power is the outer layer.",
    question: "Which two derivatives do you multiply to find f′(x)?",
    placeholder: "Describe both derivatives and how they combine…",
    hint: "Differentiate the fourth power first, keeping the inside intact. Then multiply by the derivative of 3x² + 1.",
    guidance: "Outer derivative: 4(3x² + 1)³. Inner derivative: 6x. Multiply them.",
    inner: "3x² + 1",
    outer: "(·)⁴",
    insideRate: "6x",
    test: (answer: string) =>
      /4\s*\(\s*3\s*x(?:²|\^2)\s*\+\s*1\s*\)(?:³|\^3)/i.test(answer) && /6\s*\*?\s*x/i.test(answer),
  },
  {
    id: "apply",
    title: "Apply",
    subtitle: "Work a fresh example",
    heading: "Try the same move again.",
    expression: "g(x) = (2x + 5)³",
    explanation:
      "This time the inner function is linear. Name the outer and inner derivatives before multiplying; the same chain-rule structure still applies.",
    question: "What is g′(x)? Write the outside derivative times the inside derivative.",
    placeholder: "Write the outer derivative, then the inner rate…",
    hint: "The outer power gives 3(2x + 5)². The inside derivative of 2x + 5 is 2.",
    guidance: "g′(x) = 3(2x + 5)² × 2 = 6(2x + 5)².",
    inner: "2x + 5",
    outer: "(·)³",
    insideRate: "2",
    test: (answer: string) =>
      /6\s*\(\s*2\s*x\s*\+\s*5\s*\)(?:²|\^2)/i.test(answer) ||
      /3\s*\(\s*2\s*x\s*\+\s*5\s*\)(?:²|\^2)\s*(?:×|\*|times)\s*2/i.test(answer),
  },
  {
    id: "reflect",
    title: "Reflect",
    subtitle: "Make the idea stick",
    heading: "Explain what makes it work.",
    expression: "outer′(inner) × inner′",
    explanation:
      "A useful explanation should name both layers and tell why the inner derivative cannot be skipped. The goal is to reason, not memorize a pattern.",
    question: "In your own words, why does the chain rule multiply by the inner derivative?",
    placeholder: "The outer rate depends on how the inner function changes…",
    hint: "Ask what happens if the inside changes twice as quickly while the outside formula stays the same.",
    guidance:
      "The output changes through the inner function: the outer derivative measures sensitivity to its input, and the inner derivative measures how quickly that input changes.",
    inner: "the input function",
    outer: "the wrapping function",
    insideRate: "the inner derivative",
    test: (answer: string) =>
      /inner|inside/i.test(answer) &&
      /outer|outside/i.test(answer) &&
      /change|rate|multiply|times|depends|scal/i.test(answer) &&
      !/unrelated|independent of|does not affect/i.test(answer),
  },
] as const;

const stageOptions = stages.map((stage) => ({ value: stage.id, label: stage.title }));

type CheckResult = { kind: "guided" | "review" | "empty"; message: string };

/** Local, scripted educational interaction. No learner model, provider, or persistence. */
export function StudySessionScreen() {
  useDocumentTitle("Study session");
  const { checkpoint } = useSearch({ from: "/study" });
  const initialStage = checkpoint as Stage;
  const [stageId, setStageId] = useState<Stage>(initialStage);
  const [answers, setAnswers] = useState<Record<Stage, string>>({
    understand: "",
    apply: "",
    reflect: "",
  });
  const [checks, setChecks] = useState<Partial<Record<Stage, CheckResult>>>({});
  const [shownHints, setShownHints] = useState<Stage[]>([]);
  const [completed, setCompleted] = useState<Stage[]>([]);
  const [visited, setVisited] = useState<Stage[]>([initialStage]);
  const transcriptRef = useRef<HTMLDivElement>(null);
  const stage = stages.find((item) => item.id === stageId) ?? stages[0];
  const currentIndex = stages.findIndex((item) => item.id === stageId);
  const answer = answers[stageId];
  const result = checks[stageId];
  const hintOpen = shownHints.includes(stageId);

  useEffect(() => {
    const transcript = transcriptRef.current;
    if (transcript) transcript.scrollTop = result ? transcript.scrollHeight : 0;
  }, [result]);

  function chooseStage(next: Stage) {
    setStageId(next);
    if (transcriptRef.current) transcriptRef.current.scrollTop = 0;
    setVisited((old) => (old.includes(next) ? old : [...old, next]));
  }

  function checkReasoning() {
    const submitted = answer.trim();
    if (!submitted) {
      setChecks((old) => ({
        ...old,
        [stageId]: { kind: "empty", message: "Write a thought first, then check the guidepost." },
      }));
      return;
    }
    const matchesPattern = stage.test(submitted);
    setChecks((old) => ({
      ...old,
      [stageId]: {
        kind: matchesPattern ? "guided" : "review",
        message: matchesPattern
          ? "The scripted guide recognized the expected structure. Compare with the worked note; this is not a full mathematical grade."
          : "The expected structure may be missing. Compare the guidepost and revise your answer.",
      },
    }));
    if (matchesPattern) {
      setCompleted((old) => (old.includes(stageId) ? old : [...old, stageId]));
    }
  }

  function updateAnswer(value: string) {
    setAnswers((old) => ({ ...old, [stageId]: value }));
    setCompleted((old) => old.filter((item) => item !== stageId));
    setChecks((old) => {
      const next = { ...old };
      delete next[stageId];
      return next;
    });
  }

  function reset() {
    setStageId("understand");
    setAnswers({ understand: "", apply: "", reflect: "" });
    setChecks({});
    setShownHints([]);
    setCompleted([]);
    setVisited(["understand"]);
  }

  return (
    <div
      className="lyceum-app lyceum-study lyceum-luminous-stage"
      data-testid="lyceum-study-session"
      data-screen="study"
    >
      <div className="rp-environment" aria-hidden="true" />
      <a href="#main-content" className="rp-skip">
        Skip to study content
      </a>
      <div className="rp-frame">
        <header className="study-topbar">
          <Link className="study-brand" to="/" aria-label="Lyceum Today">
            lyceum<span aria-hidden="true">.</span>
          </Link>
          <nav className="study-navigation" aria-label="Workspace">
            <Link to="/">Today</Link>
            <span aria-current="page">Study session</span>
          </nav>
          <div className="study-topbar-right">
            <Chip>Demo data</Chip>
            <Button variant="secondary" asChild>
              <Link to="/">
                Leave session <Icon name="arrow" />
              </Link>
            </Button>
          </div>
        </header>

        <main id="main-content" className="study-main" tabIndex={-1}>
          <section className="study-intro" aria-labelledby="study-title">
            <div>
              <p className="study-eyebrow">MATHEMATICS / GUIDED STUDY</p>
              <h1 id="study-title">Chain rule, one layer at a time.</h1>
              <p className="study-intro-copy">
                A focused session to move from recognition to explanation.
              </p>
            </div>
            <section className="study-session-meta" aria-label="Session structure">
              <span className="study-meta-number">
                0{currentIndex + 1} <small>/ 03</small>
              </span>
              <span>CHECKPOINT {currentIndex + 1} OF 3</span>
            </section>
          </section>

          <div className="study-grid">
            <GlassPanel
              className="study-path"
              level="standard"
              aria-labelledby="study-path-heading"
            >
              <div className="study-panel-head">
                <div>
                  <p className="study-eyebrow">SESSION PLAN</p>
                  <h2 id="study-path-heading">Three deliberate moves.</h2>
                </div>
                <span className="study-step-badge">
                  0{completed.length}
                  <small> / 03</small>
                </span>
              </div>
              <p className="study-path-intro">
                Understand the pattern, practise it, then explain why it works.
              </p>
              <div className="study-segmented">
                <SegmentedControl
                  groupLabel="Choose checkpoint"
                  name="study-checkpoint"
                  value={stageId}
                  options={stageOptions}
                  onValueChange={chooseStage}
                />
              </div>
              <ol className="study-steps">
                {stages.map((item, index) => (
                  <li
                    key={item.id}
                    data-current={item.id === stageId}
                    data-complete={completed.includes(item.id)}
                  >
                    <span className="study-step-index" aria-hidden="true">
                      0{index + 1}
                    </span>
                    <span className="study-step-copy">
                      <strong>{item.title}</strong>
                      <small>{item.subtitle}</small>
                    </span>
                    <span className="study-step-status">
                      {completed.includes(item.id)
                        ? "Checked"
                        : item.id === stageId
                          ? "Current"
                          : visited.includes(item.id)
                            ? "Explored"
                            : "Next"}
                    </span>
                  </li>
                ))}
              </ol>
              <div className="study-path-bottom">
                <div className="study-progress" aria-hidden="true">
                  <span style={{ width: `${(completed.length / 3) * 100}%` }} />
                </div>
                <p className="study-progress-caption">
                  {completed.length} of 3 guided checks matched
                </p>
                <p className="study-path-disclaimer">
                  Your progress is temporary and stays on this page.
                </p>
              </div>
            </GlassPanel>

            <GlassPanel
              className="study-lesson"
              level="raised"
              aria-labelledby="study-stage-heading"
            >
              <div className="study-panel-head">
                <div>
                  <p className="study-eyebrow">GUIDED CONVERSATION</p>
                  <h2 id="study-stage-heading">{stage.heading}</h2>
                </div>
                <Chip>{stage.title}</Chip>
              </div>
              <section
                className="study-transcript"
                aria-label="Session conversation"
                ref={transcriptRef}
                // biome-ignore lint/a11y/noNoninteractiveTabindex: The transcript is a scrollable region with keyboard scrolling.
                tabIndex={0}
              >
                <ChatBubble speaker="tutor" speakerLabel="Lyceum guide">
                  <p>{stage.explanation}</p>
                  <figure className="study-expression">
                    <span>{stage.expression}</span>
                    <figcaption className="study-expression-caption">TODAY'S EXPRESSION</figcaption>
                  </figure>
                  <p className="study-question">{stage.question}</p>
                </ChatBubble>
                {result && answer.trim().length > 0 && (
                  <ChatBubble speaker="learner" speakerLabel="Alex">
                    <p>{answer}</p>
                  </ChatBubble>
                )}
                {result && (
                  <ChatBubble speaker="tutor" speakerLabel="Lyceum guide">
                    <output className="study-feedback" data-kind={result.kind} aria-live="polite">
                      <strong>
                        {result.kind === "guided"
                          ? "Pattern recognized"
                          : result.kind === "empty"
                            ? "Start with a thought"
                            : "Keep working"}
                      </strong>
                      <p>{result.message}</p>
                      {result.kind === "guided" && (
                        <p className="study-worked-note">{stage.guidance}</p>
                      )}
                    </output>
                  </ChatBubble>
                )}
              </section>
              <div className="study-composer">
                <Input
                  label="Your reasoning"
                  placeholder={stage.placeholder}
                  value={answer}
                  maxLength={280}
                  autoComplete="off"
                  onChange={(event) => updateAnswer(event.target.value)}
                  description="A local guided check looks for key ideas; it does not grade all valid answers."
                />
                <div className="study-actions">
                  <Button onClick={checkReasoning}>
                    Check reasoning <Icon name="arrow" />
                  </Button>
                  <Button
                    variant="secondary"
                    aria-expanded={hintOpen}
                    aria-controls={hintOpen ? "study-hint" : undefined}
                    onClick={() =>
                      setShownHints((old) =>
                        hintOpen ? old.filter((value) => value !== stageId) : [...old, stageId],
                      )
                    }
                  >
                    {hintOpen ? "Hide hint" : "Reveal hint"}
                  </Button>
                  {answer.length > 0 && (
                    <Button variant="ghost" onClick={() => updateAnswer("")}>
                      Clear answer
                    </Button>
                  )}
                </div>
                {hintOpen && (
                  <GlassCard className="study-hint" id="study-hint" aria-label="Learning hint">
                    <span className="study-hint-label">A useful nudge</span>
                    <p>{stage.hint}</p>
                  </GlassCard>
                )}
              </div>
            </GlassPanel>

            <GlassPanel
              className="study-note"
              level="standard"
              aria-labelledby="study-note-heading"
            >
              <p className="study-eyebrow">CONCEPT LENS</p>
              <h2 id="study-note-heading">A chain has two links.</h2>
              <p>
                One function sits inside another. To find the total rate of change, follow both
                links.
              </p>
              <GlassCard className="study-concept-card" aria-label="Chain rule reference">
                <span className="study-hint-label">THE IDEA</span>
                <div className="study-note-formula">outer′ × inner′</div>
                <p>
                  Differentiate the outside, keep the inside, then multiply by the rate at which the
                  inside changes.
                </p>
              </GlassCard>
              <div className="study-concept-example">
                <span className="study-hint-label">IN THIS LESSON</span>
                <p>
                  <strong>Inner</strong> {stage.inner}
                </p>
                <p>
                  <strong>Outer</strong> {stage.outer}
                </p>
                <p>
                  <strong>Inside rate</strong> {stage.insideRate}
                </p>
              </div>
              <div className="study-next">
                {currentIndex < stages.length - 1 ? (
                  <Button
                    variant="secondary"
                    onClick={() => chooseStage(stages[currentIndex + 1]?.id ?? "reflect")}
                  >
                    Next checkpoint <Icon name="arrow" />
                  </Button>
                ) : (
                  <Button variant="secondary" onClick={reset}>
                    Restart checkpoints <Icon name="arrow" />
                  </Button>
                )}
              </div>
            </GlassPanel>
          </div>
        </main>
      </div>
    </div>
  );
}
