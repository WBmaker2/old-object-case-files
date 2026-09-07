"use client";

import { type RefObject, useState } from "react";
import { getRevealedClues } from "../lib/domain";
import type { CaseFile, HypothesisVersion, RevisionAction } from "../content/types";
import { EvidenceLabel } from "./EvidenceLabel";
import { ArtifactPhotoDisclosure } from "./ArtifactPhotoDisclosure";

const actions: { id: RevisionAction; label: string; hint: string }[] = [
  { id: "keep", label: "그대로 두기", hint: "새 자료가 내 생각과 이어져요." },
  { id: "refine", label: "조금 고치기", hint: "같은 생각을 두고, 확실하지 않은 점을 덧붙여요." },
  { id: "replace", label: "바꾸기", hint: "새 단서에 맞춰 다른 가설로 바꿀래요." },
  { id: "defer", label: "아직 결정하지 않기", hint: "아직 정하기 어렵다면 이 생각을 골라요." },
];

interface RevisionFormProps {
  caseFile: CaseFile;
  previous: HypothesisVersion;
  stage: 2 | 3;
  heading: string;
  studentHeading: string;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onSave: (action: RevisionAction, hypothesisId: string, evidenceIds: string[]) => string | null;
}

export function RevisionForm({ caseFile, previous, stage, heading, studentHeading, headingRef, onSave }: RevisionFormProps) {
  const [action, setAction] = useState<RevisionAction>(previous.hypothesisId === "defer" ? "defer" : "keep");
  const [hypothesisId, setHypothesisId] = useState(previous.hypothesisId);
  const [evidenceIds, setEvidenceIds] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const clues = getRevealedClues(caseFile, stage);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const error = onSave(action, hypothesisId, evidenceIds);
    setMessage(error ?? "");
  }

  function toggleEvidence(id: string) {
    setEvidenceIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  function chooseAction(nextAction: RevisionAction) {
    setAction(nextAction);
    if (nextAction === "defer") {
      setHypothesisId("defer");
    } else if (nextAction === "keep" || nextAction === "refine") {
      setHypothesisId(previous.hypothesisId);
    } else if (hypothesisId === previous.hypothesisId || hypothesisId === "defer") {
      setHypothesisId("");
    }
    setMessage("");
  }

  const actionGuide = action === "keep"
    ? "이전 생각을 그대로 두었어요. 영향을 준 자료를 골라 주세요."
    : action === "refine"
      ? "같은 생각을 조금 더 조심스럽게 고쳤어요. 영향을 준 자료를 골라 주세요."
      : action === "replace"
        ? "바꿀 때는 이전과 다른 생각을 골라 주세요."
        : "아직 결정하지 않는 생각을 골랐어요. 영향을 준 자료를 골라 주세요.";

  return (
    <form className="case-step" onSubmit={submit}>
      <h2 ref={headingRef} tabIndex={-1}>{studentHeading}</h2>
      <p className="technical-note">{heading}</p>
      <ArtifactPhotoDisclosure caseFile={caseFile} />
      <p className="previous-thought"><strong>이전 생각:</strong> {previous.statement}</p>
      <fieldset>
        <legend>새 자료를 보고 내 생각을 어떻게 할까요?</legend>
        {previous.hypothesisId === "defer" && <p className="selection-guide">아직 정하기 어려웠다면 ‘아직 결정하지 않기’를 그대로 두거나, ‘바꾸기’를 골라 새 생각을 선택하세요.</p>}
        <div className="choice-grid">
          {actions.map((item) => (
            <label className="choice-card" key={item.id}>
              <input checked={action === item.id} disabled={previous.hypothesisId === "defer" && (item.id === "keep" || item.id === "refine")} name={`action-${stage}`} onChange={() => {
                chooseAction(item.id);
              }} type="radio" value={item.id} />
              <span><strong>{item.label}</strong><small>{item.hint}</small></span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>지금 가장 잘 맞는 생각을 고르세요</legend>
        <p className="selection-guide">{actionGuide}</p>
        <div className="option-list">
          {caseFile.hypotheses.map((hypothesis) => (
            <label key={hypothesis.id}>
              <input checked={hypothesisId === hypothesis.id} disabled={action === "defer" ? hypothesis.id !== "defer" : action === "replace" ? hypothesis.id === previous.hypothesisId || hypothesis.id === "defer" : hypothesis.id !== previous.hypothesisId} name={`hypothesis-${stage}`} onChange={() => { setHypothesisId(hypothesis.id); setMessage(""); }} type="radio" value={hypothesis.id} />
              {hypothesis.text}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>내 생각에 영향을 준 자료를 하나 이상 고르세요</legend>
        <div className="evidence-options">
          {clues.map((clue) => (
            <label key={clue.id}>
              <input checked={evidenceIds.includes(clue.id)} onChange={() => toggleEvidence(clue.id)} type="checkbox" value={clue.id} />
              <EvidenceLabel status={clue.status} /> {clue.title}
            </label>
          ))}
        </div>
      </fieldset>
      {evidenceIds.length === 0 && <p className="selection-guide">자료를 하나 이상 고르면 기록할 수 있어요.</p>}
      {!hypothesisId && <p className="selection-guide">생각 하나를 골라 주세요.</p>}
      <p aria-live="polite" className="form-message">{message}</p>
      <button className="button gi-pulse" disabled={evidenceIds.length === 0 || !hypothesisId} type="submit">{stage === 2 ? "생각 2 기록하기" : "마지막 생각 기록하기"}</button>
    </form>
  );
}
