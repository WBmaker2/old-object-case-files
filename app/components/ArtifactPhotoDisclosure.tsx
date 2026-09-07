"use client";
/* eslint-disable @next/next/no-img-element -- generated learning images are bundled local static files. */

import { findAsset } from "../content/caseBank";
import type { CaseFile } from "../content/types";

export function ArtifactPhotoDisclosure({ caseFile }: { caseFile: CaseFile }) {
  const asset = findAsset(caseFile.assetId);
  if (!asset) return null;

  return (
    <details className="photo-revisit">
      <summary>사진 다시 보기</summary>
      <figure className="artifact-figure">
        <img alt={caseFile.imageAlt} src={asset.localPath.replace(/^\/+/, "")} />
        <figcaption>사진에서 보이는 모양만 다시 살펴보세요. 이 이미지는 학습용 재구성이며, 실제 소장품 사진이 아니에요.</figcaption>
      </figure>
    </details>
  );
}
