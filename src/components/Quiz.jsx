import { useState } from 'react';
import SourceLinks from './SourceLinks.jsx';
import { CheckIcon, CrossIcon } from './Icons.jsx';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

export default function Quiz({ items }) {
  const [answers, setAnswers] = useState({});   // question index -> chosen option
  const [checked, setChecked] = useState({});   // question index -> true once checked
  const [missing, setMissing] = useState({});

  if (!items.length) return <p>No quiz questions were made for these notes.</p>;

  const checkedCount = Object.keys(checked).length;
  const correctCount = Object.keys(checked).filter((i) => answers[i] === items[i].answerIndex).length;

  function check(i) {
    if (answers[i] === undefined) {
      setMissing((m) => ({ ...m, [i]: true }));
      return;
    }
    setMissing((m) => ({ ...m, [i]: false }));
    setChecked((c) => ({ ...c, [i]: true }));
  }

  function reset() {
    setAnswers({});
    setChecked({});
    setMissing({});
  }

  return (
    <>
      <h3 className="panel-heading">Practice quiz</h3>
      <p className="quiz-score" role="status">
        Score: {correctCount} correct out of {checkedCount} checked ({items.length} {items.length === 1 ? 'question' : 'questions'} in all)
      </p>

      <ol className="quiz-list">
        {items.map((q, i) => {
          const isChecked = checked[i];
          const isRight = answers[i] === q.answerIndex;
          return (
            <li key={i} className="quiz-item">
              <fieldset aria-describedby={missing[i] ? `q${i}-missing` : undefined}>
                <legend>
                  <span className="q-num">Question {i + 1}.</span> {q.question}
                </legend>
                <div className="options">
                  {q.options.map((opt, j) => {
                    let state = '';
                    if (isChecked && j === q.answerIndex) state = ' correct';
                    else if (isChecked && j === answers[i]) state = ' wrong';
                    return (
                      <label key={j} className={`option${answers[i] === j ? ' chosen' : ''}${state}`}>
                        <input
                          type="radio"
                          name={`q${i}`}
                          checked={answers[i] === j}
                          onChange={() => {
                            setAnswers((a) => ({ ...a, [i]: j }));
                            setChecked((c) => {
                              const n = { ...c };
                              delete n[i];
                              return n;
                            });
                          }}
                        />
                        <span className="opt-letter" aria-hidden="true">{LETTERS[j]}</span>
                        <span className="opt-text">{opt}</span>
                        {isChecked && j === q.answerIndex && <span className="opt-tag">(correct answer)</span>}
                        {isChecked && j === answers[i] && j !== q.answerIndex && <span className="opt-tag">(your answer)</span>}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              {missing[i] && (
                <p id={`q${i}-missing`} className="field-error">
                  Choose an answer first.
                </p>
              )}
              <button type="button" className="btn btn-secondary" onClick={() => check(i)}>
                Check answer {i + 1}
              </button>
              <div aria-live="polite">
                {isChecked && (
                  <div className={`feedback ${isRight ? 'right' : 'wrong'}`}>
                    <p className="feedback-title">
                      {isRight ? <CheckIcon /> : <CrossIcon />} {isRight ? 'Correct!' : `Not quite. The answer is ${LETTERS[q.answerIndex]}: ${q.options[q.answerIndex]}`}
                    </p>
                    {q.explanation && <p>{q.explanation}</p>}
                    <SourceLinks sources={q.sources} context={`question ${i + 1}`} />
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <button type="button" className="btn btn-secondary" onClick={reset}>
        Start the quiz again
      </button>
    </>
  );
}
