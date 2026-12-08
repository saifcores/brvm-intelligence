import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "../../components/ui";
import { useAcademy } from "../../lib/academy/AcademyContext";
import { getLesson, getLevel } from "../../mocks/academy";
import styles from "./academy.module.css";

type Phase = "question" | "feedback" | "result";

export function QuizPage() {
  const { lessonId = "" } = useParams();
  const navigate = useNavigate();
  const { submitQuiz } = useAcademy();
  const lesson = getLesson(lessonId);
  const level = lesson ? getLevel(lesson.levelId) : undefined;
  const questions = lesson?.quiz ?? [];

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("question");
  const [correctCount, setCorrectCount] = useState(0);
  const [passed, setPassed] = useState(false);

  if (!lesson || !level || questions.length === 0) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>Quiz indisponible</h1>
        <Button variant="secondary" onClick={() => navigate("/academy")}>
          Retour à l&apos;académie
        </Button>
      </div>
    );
  }

  const activeLesson = lesson;
  const activeLevel = level;
  const question = questions[index]!;
  const letters = ["A", "B", "C", "D"];

  function optionClass(optionId: string) {
    const classes = [styles.option];
    if (phase === "question" && selected === optionId) {
      classes.push(styles.optionSelected);
    }
    if (phase === "feedback") {
      if (optionId === question.correctOptionId) {
        classes.push(styles.optionCorrect);
      } else if (optionId === selected) {
        classes.push(styles.optionWrong);
      }
    }
    return classes.join(" ");
  }

  function validate() {
    if (!selected) {
      return;
    }
    const isCorrect = selected === question.correctOptionId;
    setCorrectCount((value) => value + (isCorrect ? 1 : 0));
    setPhase("feedback");
  }

  function next() {
    const isLast = index >= questions.length - 1;
    if (!isLast) {
      setIndex((value) => value + 1);
      setSelected(null);
      setPhase("question");
      return;
    }
    const score = Math.round((correctCount / questions.length) * 100);
    const didPass = correctCount === questions.length;
    submitQuiz(activeLesson.id, score, didPass);
    setPassed(didPass);
    setPhase("result");
  }

  function restart() {
    setIndex(0);
    setSelected(null);
    setPhase("question");
    setCorrectCount(0);
    setPassed(false);
  }

  if (phase === "result") {
    const nextLesson = activeLesson.nextLessonId
      ? getLesson(activeLesson.nextLessonId)
      : undefined;

    return (
      <div className={styles.page}>
        <p className={styles.crumb}>
          <Link to={`/academy/lessons/${activeLesson.id}`}>
            Retour à la leçon
          </Link>
          <span>·</span>
          <span>Quiz · {activeLesson.title}</span>
        </p>

        {passed ? (
          <article className={styles.card}>
            <h1 className={styles.title}>Leçon terminée</h1>
            <p className={styles.subtitle}>
              Tu as compris l&apos;essentiel du dividende.
            </p>
            <p className={styles.cardMeta}>
              {correctCount} réponses justes sur {questions.length}.
            </p>
            <p className={styles.cardMeta}>
              Niveau {activeLevel.code} · {activeLevel.title}
            </p>
            {nextLesson ? (
              <div className={styles.card} style={{ marginTop: 8 }}>
                <p className={styles.cardMeta}>Leçon suivante</p>
                <h2 className={styles.cardTitle}>{nextLesson.title}</h2>
                <p className={styles.cardMeta}>
                  {nextLesson.durationMin} min · relie le dividende au prix payé
                </p>
                <div className={styles.actions}>
                  <Button
                    onClick={() =>
                      navigate(`/academy/lessons/${nextLesson.id}`)
                    }
                  >
                    Commencer
                  </Button>
                  {activeLesson.exerciseId ? (
                    <Button
                      variant="secondary"
                      onClick={() =>
                        navigate(
                          `/academy/exercises/${activeLesson.exerciseId}`,
                        )
                      }
                    >
                      Faire l&apos;exercice pratique
                    </Button>
                  ) : null}
                </div>
              </div>
            ) : null}
          </article>
        ) : (
          <article className={styles.card}>
            <h1 className={styles.title}>Encore un petit effort</h1>
            <p className={styles.subtitle}>
              {correctCount} réponse
              {correctCount > 1 ? "s" : ""} juste
              {correctCount > 1 ? "s" : ""} sur {questions.length}. Aucune
              pénalité : la leçon reste ouverte et tu peux refaire le quiz quand
              tu veux.
            </p>
            <div>
              <p className={styles.levelTitle}>Les points à revoir</p>
              <ul className={styles.takeaways}>
                <li>
                  Il faut détenir l&apos;action la veille de la date de
                  détachement.
                </li>
                <li>Le paiement arrive plus tard, à la date de paiement.</li>
              </ul>
            </div>
            <div className={styles.actions}>
              <Button
                variant="secondary"
                onClick={() => navigate(`/academy/lessons/${activeLesson.id}`)}
              >
                Revoir les points clés
              </Button>
              <Button onClick={restart}>Refaire le quiz</Button>
            </div>
          </article>
        )}

        <p className={styles.disclaimer}>
          Outil éducatif. Ne constitue pas un conseil en investissement.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <p className={styles.crumb}>
        <Link to={`/academy/lessons/${activeLesson.id}`}>
          Retour à la leçon
        </Link>
        <span>·</span>
        <span>Quiz · {activeLesson.title}</span>
      </p>

      <p className={styles.quizMeta}>
        Question {index + 1} sur {questions.length}
      </p>
      <h1 className={styles.title} style={{ fontSize: 28 }}>
        {question.prompt}
      </h1>

      <div className={styles.optionList} role="listbox" aria-label="Réponses">
        {question.options.map((option, optionIndex) => (
          <button
            key={option.id}
            type="button"
            role="option"
            aria-selected={selected === option.id}
            className={optionClass(option.id)}
            disabled={phase === "feedback"}
            onClick={() => setSelected(option.id)}
          >
            <span className={styles.optionLetter}>{letters[optionIndex]}</span>
            <span>
              {option.label}
              {phase === "feedback" && option.id === selected ? (
                <span className={styles.cardMeta}>
                  {" "}
                  · Ta réponse
                  {selected === question.correctOptionId ? " · juste" : ""}
                </span>
              ) : null}
              {phase === "feedback" &&
              option.id === question.correctOptionId &&
              selected !== question.correctOptionId ? (
                <span className={styles.cardMeta}> · Bonne réponse</span>
              ) : null}
            </span>
          </button>
        ))}
      </div>

      {phase === "question" ? (
        <>
          <p className={styles.cardMeta}>Une seule réponse juste.</p>
          <div className={styles.actions}>
            <Button onClick={validate} disabled={!selected}>
              Valider ma réponse
            </Button>
          </div>
        </>
      ) : (
        <div
          className={`${styles.feedback} ${
            selected === question.correctOptionId
              ? styles.feedbackOk
              : styles.feedbackBad
          }`}
        >
          <p className={styles.feedbackTitle}>
            {selected === question.correctOptionId
              ? "C’est juste."
              : "Pas tout à fait."}
          </p>
          <p className={styles.body}>{question.explanation}</p>
          <div className={styles.actions} style={{ marginTop: 12 }}>
            {question.reviewAnchor ? (
              <Button
                variant="ghost"
                onClick={() =>
                  navigate(
                    `/academy/lessons/${activeLesson.id}#${question.reviewAnchor}`,
                  )
                }
              >
                {question.reviewLabel ?? "Revoir ce passage"}
              </Button>
            ) : null}
            <Button onClick={next}>
              {index >= questions.length - 1
                ? "Voir le résultat"
                : "Question suivante"}
            </Button>
          </div>
        </div>
      )}

      <p className={styles.disclaimer}>
        Outil éducatif. Ne constitue pas un conseil en investissement.
      </p>
    </div>
  );
}
